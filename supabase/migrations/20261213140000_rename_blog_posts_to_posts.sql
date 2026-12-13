do $$
begin
  if to_regclass('public.blog_posts') is not null then
    if to_regclass('public.posts') is not null then
      raise exception 'Both public.blog_posts and public.posts exist; refusing to rename';
    end if;

    alter table public.blog_posts rename to posts;
  elsif to_regclass('public.posts') is null then
    raise exception 'Neither public.blog_posts nor public.posts exists';
  end if;
end
$$;

do $$
begin
  if to_regclass('public.blog_posts_published_at_slug_idx') is not null
    and to_regclass('public.posts_published_at_slug_idx') is null then
    alter index public.blog_posts_published_at_slug_idx
      rename to posts_published_at_slug_idx;
  end if;
end
$$;
