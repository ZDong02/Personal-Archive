-- 私有存储桶（12.4 / 13）：业务媒体与备份分离；客户端不直接访问 Storage。
-- 媒体读取唯一路径是 /media/[id]（service role 取流转发）。

insert into storage.buckets (id, name, public)
values
  ('media', 'media', false),
  ('backups', 'backups', false)
on conflict (id) do nothing;

-- media：只允许 OWNER 直接管理对象；ACTIVE MEMBER 不直接读 Storage，读图走 /media/[id]。
create policy media_objects_select_owner on storage.objects
for select to authenticated
using (bucket_id = 'media' and (auth.jwt() ->> 'user_role') = 'OWNER');

create policy media_objects_insert_owner on storage.objects
for insert to authenticated
with check (bucket_id = 'media' and (auth.jwt() ->> 'user_role') = 'OWNER');

create policy media_objects_update_owner on storage.objects
for update to authenticated
using (bucket_id = 'media' and (auth.jwt() ->> 'user_role') = 'OWNER')
with check (bucket_id = 'media' and (auth.jwt() ->> 'user_role') = 'OWNER');

create policy media_objects_delete_owner on storage.objects
for delete to authenticated
using (bucket_id = 'media' and (auth.jwt() ->> 'user_role') = 'OWNER');

-- backups：不创建任何 authenticated 策略，只有 service role 可访问。
