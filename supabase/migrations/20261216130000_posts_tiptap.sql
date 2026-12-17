begin;
lock table public.posts in access exclusive mode;
create schema if not exists private;
create table private.posts_before_tiptap_20261216 as table public.posts;
revoke all on private.posts_before_tiptap_20261216 from public,anon,authenticated,service_role;

do $$
begin
  if exists (select 1 from public.posts, jsonb_array_elements(content) as b
             where coalesce(b->>'type','') not in ('paragraph','heading','list')) then
    raise exception 'Unknown post block. Check before migrating.';
  end if;
end $$;

drop policy "Visitors can read published blog posts" on public.posts;
drop index if exists public.posts_published_at_slug_idx;
alter table public.posts drop constraint if exists blog_posts_content_check;
alter table public.posts drop constraint if exists posts_content_check;

create function pg_temp.post_text_block(kind text, body text) returns jsonb
language sql immutable as $$
  select jsonb_build_object('type',kind,'content',jsonb_build_array(jsonb_build_object('type','text','text',body)))
$$;

update public.posts as p set
  is_published = is_published and published_at<=now(),
  content = jsonb_build_object('type','doc','content',
    jsonb_build_array(pg_temp.post_text_block('paragraph',p.excerpt)) ||
    (select jsonb_agg(case b->>'type'
        when 'heading' then pg_temp.post_text_block('heading',b->>'text') || '{"attrs":{"level":2}}'::jsonb
        when 'paragraph' then pg_temp.post_text_block('paragraph',b->>'text')
        when 'list' then jsonb_build_object('type','bulletList','content',
          (select jsonb_agg(jsonb_build_object('type','listItem','content',jsonb_build_array(pg_temp.post_text_block('paragraph',item))) order by n)
            from jsonb_array_elements_text(b->'items') with ordinality as items(item,n)))
      end order by ord) from jsonb_array_elements(p.content) with ordinality as blocks(b,ord))
  );

alter table public.posts rename column cover_image to thumbnail;
alter table public.posts rename column is_published to is_active;
alter table public.posts
  drop column excerpt,drop column cover_image_alt,drop column published_at,
  alter column thumbnail drop not null,
  alter column content drop default,
  add constraint posts_content_check check (coalesce(content->>'type'='doc' and jsonb_typeof(content->'content')='array' and jsonb_array_length(content->'content')>0,false));
create index posts_active_created_idx on public.posts(created_at desc,slug) where is_active;
grant select (slug,title,content,created_at,is_active,category,thumbnail) on public.posts to anon,authenticated;
grant select,insert,update,delete on public.posts to service_role;
create policy "Visitors can read active posts" on public.posts for select to anon,authenticated using (is_active);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('posts','posts',true,2097152,array['image/webp'])
on conflict (id) do nothing;
notify pgrst,'reload schema';
commit;
