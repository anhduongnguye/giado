-- Run the entire file together after the catalog migration. Requires a product category.
begin isolation level repeatable read;
set local role service_role;
do $$
declare
 a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); rid uuid:=gen_random_uuid();pid uuid; payload jsonb;req jsonb;res record;
begin
 payload:=jsonb_build_object('name','Test','slug','test-'||a,'category',(select slug from public.product_categories limit 1),
 'summary','','description','','brand','','imageAlt','','features','[]'::jsonb,'specifications','[]'::jsonb,'isActive',true,'priority',0,'is_featured',false,'warranty',0,
 'options','[{"name":"Màu","values":[{"name":"Đỏ"},{"name":"Đen"}]}]'::jsonb,'gallery','[]'::jsonb,
 'variants',jsonb_build_array(jsonb_build_object('id',a,'sku',a,'price',100,'cost_price',65,'stock',4,'is_active',true,'options','{"Màu":"Đỏ"}'::jsonb),
 jsonb_build_object('id',b,'sku',b,'price',120,'stock',2,'is_active',true,'options','{"Màu":"Đen"}'::jsonb)));
 pid:=public.save_product_catalog(payload);
 payload:=payload||jsonb_build_object('id',pid,'updated_at',(select updated_at from public.products where id=pid));
 perform public.save_product_catalog(payload);
 req:=jsonb_build_array(jsonb_build_object('slug','test-'||a,'variant_id',a,'quantity',2,'expected_unit_price',100),
 jsonb_build_object('slug','test-'||a,'variant_id',b,'quantity',2,'expected_unit_price',120));
 begin
  perform public.place_order(gen_random_uuid(),jsonb_set(req,'{0,expected_unit_price}','1'),'Test','0900000000','Test','');
  raise exception 'stale price accepted';
 exception when sqlstate 'PT412' then null;end;
 select * into res from public.place_order(rid,req,'Test','0900000000','Test','');
 perform public.place_order(rid,req,'Test','0900000000','Test','');
 if not exists(select from public.order_items where order_id=rid and variant_id=a and cost_price=65 and options->>'Màu'='Đỏ' and sku=a::text)
 or exists(select from jsonb_array_elements(res.items) t where t ? 'cost_price') then raise exception 'snapshot';end if;
 if res.total<>440 or jsonb_array_length(res.items)<>2 or (select stock from public.product_variants where id=a)<>2 then raise exception 'total or replay';end if;
 begin
  perform public.place_order(gen_random_uuid(),req,'Test','0900000000','Test','');
  raise exception 'oversold';
 exception when sqlstate 'PT422' then null;end;
 update public.orders set status='cancelled' where id=rid;
 update public.orders set status='cancelled' where id=rid;
 if (select stock from public.product_variants where id=b)<>2 then raise exception 'restore';end if;
 declare
  baseline jsonb:=public.catalog_sales();
  after_sale jsonb;
  sale_id uuid:=gen_random_uuid();
 begin
  perform public.place_order(sale_id,req,'Test','0900000000','Test','');
  update public.orders set status='completed' where id=sale_id;
  after_sale:=public.catalog_sales();
  if (after_sale->>'revenue')::numeric-(baseline->>'revenue')::numeric<>440
   or (after_sale->>'margin')::numeric-(baseline->>'margin')::numeric<>70
   or (after_sale->>'missing')::numeric-(baseline->>'missing')::numeric<>1 then raise exception 'sales';end if;
 end;
end $$;
select 'ok' as tests;
rollback;
