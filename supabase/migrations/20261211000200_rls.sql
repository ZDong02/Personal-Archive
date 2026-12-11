-- Personal Archive — RLS（文档 12 章）
-- 权限来自 JWT claims：user_role / app_status（Custom Access Token Hook，见 000300）。
-- 每条策略显式区分 select / insert / update / delete，不用 FOR ALL。

alter table public.media enable row level security;
alter table public.profiles enable row level security;
alter table public.articles enable row level security;
alter table public.article_categories enable row level security;
alter table public.article_category_links enable row level security;
alter table public.article_media enable row level security;
alter table public.collections enable row level security;
alter table public.collection_links enable row level security;
alter table public.tags enable row level security;
alter table public.content_tags enable row level security;
alter table public.garden_topics enable row level security;
alter table public.garden_notes enable row level security;
alter table public.garden_note_links enable row level security;
alter table public.site_settings enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.backup_runs enable row level security;

-- ---------- profiles ----------
create policy profiles_select_self_or_owner on public.profiles
for select to authenticated
using (id = auth.uid() or (auth.jwt() ->> 'user_role') = 'OWNER');

create policy profiles_insert_owner on public.profiles
for insert to authenticated
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy profiles_update_owner on public.profiles
for update to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER')
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy profiles_delete_owner on public.profiles
for delete to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');

-- 防止通过 API 改 role，或改自己的 role/status；服务角色（auth.uid() is null）不受限。
create or replace function public.guard_profile_privileges()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null then
    if new.role is distinct from old.role then
      raise exception 'role changes are not allowed from the API';
    end if;
    if new.id = auth.uid() and new.status is distinct from old.status then
      raise exception 'cannot change own status';
    end if;
    if old.role = 'OWNER' and new.role is distinct from old.role then
      raise exception 'owner role is immutable from the API';
    end if;
  end if;
  return new;
end;
$$;

create trigger profiles_guard_privileges
before update on public.profiles
for each row execute function public.guard_profile_privileges();

-- ---------- media ----------
create policy media_select_active_or_owner on public.media
for select to authenticated
using (
  (auth.jwt() ->> 'user_role') = 'OWNER'
  or (auth.jwt() ->> 'app_status') = 'ACTIVE'
);

create policy media_insert_owner on public.media
for insert to authenticated
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy media_update_owner on public.media
for update to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER')
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy media_delete_owner on public.media
for delete to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');

-- ---------- articles ----------
create policy articles_select_active_or_owner on public.articles
for select to authenticated
using (
  (auth.jwt() ->> 'user_role') = 'OWNER'
  or ((auth.jwt() ->> 'app_status') = 'ACTIVE' and status = 'published')
);

create policy articles_insert_owner on public.articles
for insert to authenticated
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy articles_update_owner on public.articles
for update to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER')
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy articles_delete_owner on public.articles
for delete to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');

-- ---------- 日志关联表 ----------
create policy article_categories_select_active_or_owner on public.article_categories
for select to authenticated
using (
  (auth.jwt() ->> 'user_role') = 'OWNER'
  or (auth.jwt() ->> 'app_status') = 'ACTIVE'
);

create policy article_categories_insert_owner on public.article_categories
for insert to authenticated
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy article_categories_update_owner on public.article_categories
for update to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER')
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy article_categories_delete_owner on public.article_categories
for delete to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy article_category_links_select_active_or_owner on public.article_category_links
for select to authenticated
using (
  (auth.jwt() ->> 'user_role') = 'OWNER'
  or (auth.jwt() ->> 'app_status') = 'ACTIVE'
);

create policy article_category_links_insert_owner on public.article_category_links
for insert to authenticated
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy article_category_links_update_owner on public.article_category_links
for update to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER')
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy article_category_links_delete_owner on public.article_category_links
for delete to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy article_media_select_active_or_owner on public.article_media
for select to authenticated
using (
  (auth.jwt() ->> 'user_role') = 'OWNER'
  or (auth.jwt() ->> 'app_status') = 'ACTIVE'
);

create policy article_media_insert_owner on public.article_media
for insert to authenticated
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy article_media_update_owner on public.article_media
for update to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER')
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy article_media_delete_owner on public.article_media
for delete to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');

-- ---------- 收藏 ----------
create policy collections_select_active_or_owner on public.collections
for select to authenticated
using (
  (auth.jwt() ->> 'user_role') = 'OWNER'
  or (auth.jwt() ->> 'app_status') = 'ACTIVE'
);

create policy collections_insert_owner on public.collections
for insert to authenticated
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy collections_update_owner on public.collections
for update to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER')
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy collections_delete_owner on public.collections
for delete to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy collection_links_select_active_or_owner on public.collection_links
for select to authenticated
using (
  (auth.jwt() ->> 'user_role') = 'OWNER'
  or (auth.jwt() ->> 'app_status') = 'ACTIVE'
);

create policy collection_links_insert_owner on public.collection_links
for insert to authenticated
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy collection_links_update_owner on public.collection_links
for update to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER')
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy collection_links_delete_owner on public.collection_links
for delete to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');

-- ---------- 标签 ----------
create policy tags_select_active_or_owner on public.tags
for select to authenticated
using (
  (auth.jwt() ->> 'user_role') = 'OWNER'
  or (auth.jwt() ->> 'app_status') = 'ACTIVE'
);

create policy tags_insert_owner on public.tags
for insert to authenticated
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy tags_update_owner on public.tags
for update to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER')
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy tags_delete_owner on public.tags
for delete to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy content_tags_select_active_or_owner on public.content_tags
for select to authenticated
using (
  (auth.jwt() ->> 'user_role') = 'OWNER'
  or (auth.jwt() ->> 'app_status') = 'ACTIVE'
);

create policy content_tags_insert_owner on public.content_tags
for insert to authenticated
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy content_tags_update_owner on public.content_tags
for update to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER')
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy content_tags_delete_owner on public.content_tags
for delete to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');

-- ---------- 花园 ----------
create policy garden_topics_select_active_or_owner on public.garden_topics
for select to authenticated
using (
  (auth.jwt() ->> 'user_role') = 'OWNER'
  or (auth.jwt() ->> 'app_status') = 'ACTIVE'
);

create policy garden_topics_insert_owner on public.garden_topics
for insert to authenticated
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy garden_topics_update_owner on public.garden_topics
for update to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER')
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy garden_topics_delete_owner on public.garden_topics
for delete to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy garden_notes_select_active_or_owner on public.garden_notes
for select to authenticated
using (
  (auth.jwt() ->> 'user_role') = 'OWNER'
  or (auth.jwt() ->> 'app_status') = 'ACTIVE'
);

create policy garden_notes_insert_owner on public.garden_notes
for insert to authenticated
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy garden_notes_update_owner on public.garden_notes
for update to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER')
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy garden_notes_delete_owner on public.garden_notes
for delete to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy garden_note_links_select_active_or_owner on public.garden_note_links
for select to authenticated
using (
  (auth.jwt() ->> 'user_role') = 'OWNER'
  or (auth.jwt() ->> 'app_status') = 'ACTIVE'
);

create policy garden_note_links_insert_owner on public.garden_note_links
for insert to authenticated
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy garden_note_links_update_owner on public.garden_note_links
for update to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER')
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy garden_note_links_delete_owner on public.garden_note_links
for delete to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');

-- ---------- 设置 ----------
create policy site_settings_select_active_or_owner on public.site_settings
for select to authenticated
using (
  (auth.jwt() ->> 'user_role') = 'OWNER'
  or (auth.jwt() ->> 'app_status') = 'ACTIVE'
);

create policy site_settings_insert_owner on public.site_settings
for insert to authenticated
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy site_settings_update_owner on public.site_settings
for update to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER')
with check ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy site_settings_delete_owner on public.site_settings
for delete to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');

-- ---------- 审计与备份：只读，仅 OWNER ----------
create policy admin_audit_logs_select_owner on public.admin_audit_logs
for select to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');

create policy backup_runs_select_owner on public.backup_runs
for select to authenticated
using ((auth.jwt() ->> 'user_role') = 'OWNER');
