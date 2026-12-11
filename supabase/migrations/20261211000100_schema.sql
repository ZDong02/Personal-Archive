-- Personal Archive — 基础表结构（文档 11 章）
-- 所有业务表启用 RLS（见 000200_rls.sql）。时间字段统一 timestamptz。

create extension if not exists pgcrypto;

-- ---------- 枚举 ----------
create type public.user_role as enum ('OWNER', 'MEMBER');
create type public.account_status as enum ('PENDING', 'ACTIVE', 'SUSPENDED', 'REJECTED');
create type public.article_status as enum ('draft', 'published');
create type public.collection_category as enum ('MOVIES', 'MUSIC', 'BOOKS', 'ART');
create type public.collection_target as enum ('article', 'garden_note');
create type public.content_type as enum ('article', 'collection', 'garden_note');
create type public.note_status as enum ('seedling', 'growing', 'evergreen');
create type public.backup_status as enum ('running', 'success', 'failed');

-- ---------- 媒体 ----------
create table public.media (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  original_bytes bigint not null check (original_bytes > 0),
  alt_text text not null default '' check (char_length(alt_text) <= 60),
  variants jsonb not null default '{}'::jsonb check (jsonb_typeof(variants) = 'object'),
  exif_stripped boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- 账户 ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (char_length(username) between 2 and 24),
  avatar_media_id uuid references public.media (id) on delete set null,
  role public.user_role not null default 'MEMBER',
  status public.account_status not null default 'PENDING',
  rejection_reason text,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  approved_by uuid references public.profiles (id) on delete set null,
  constraint profiles_rejection_reason_length check (
    rejection_reason is null or char_length(rejection_reason) <= 40
  ),
  constraint profiles_rejection_reason_required check (
    status <> 'REJECTED' or char_length(coalesce(rejection_reason, '')) between 1 and 40
  )
);

create unique index profiles_single_owner on public.profiles ((role)) where role = 'OWNER';

-- ---------- 日志 ----------
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) > 0),
  slug text not null unique,
  excerpt text not null default '' check (char_length(excerpt) <= 80),
  content text not null default '',
  cover_media_id uuid references public.media (id) on delete set null,
  status public.article_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint articles_published_at_required check (status <> 'published' or published_at is not null)
);

create table public.article_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.article_category_links (
  article_id uuid not null references public.articles (id) on delete cascade,
  category_id uuid not null references public.article_categories (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (article_id, category_id)
);

create table public.article_media (
  article_id uuid not null references public.articles (id) on delete cascade,
  media_id uuid not null references public.media (id) on delete cascade,
  position integer not null check (position >= 0),
  caption text check (caption is null or char_length(caption) <= 60),
  role text not null default 'inline' check (role in ('inline', 'cover')),
  created_at timestamptz not null default now(),
  primary key (article_id, media_id),
  unique (article_id, position)
);

-- ---------- 收藏 ----------
create table public.collections (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) > 0),
  original_title text not null default '',
  category public.collection_category not null,
  cover_media_id uuid references public.media (id) on delete set null,
  creator text not null default '',
  genre text not null default '',
  release_year integer check (release_year is null or release_year between 1000 and 2100),
  collected_at date not null default current_date,
  description text not null default '',
  personal_note text not null default '',
  rating integer check (rating is null or rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.collection_links (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.collections (id) on delete cascade,
  target_type public.collection_target not null,
  target_id uuid not null,
  created_at timestamptz not null default now(),
  unique (collection_id, target_type, target_id)
);

-- ---------- 标签 ----------
create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table public.content_tags (
  tag_id uuid not null references public.tags (id) on delete cascade,
  content_type public.content_type not null,
  content_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (tag_id, content_type, content_id)
);

-- ---------- 花园 ----------
create table public.garden_topics (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text not null default '',
  created_at timestamptz not null default now()
);

create table public.garden_notes (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) > 0),
  slug text not null unique,
  content text not null default '',
  status public.note_status not null default 'seedling',
  topic_id uuid references public.garden_topics (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.garden_note_links (
  note_a_id uuid not null references public.garden_notes (id) on delete cascade,
  note_b_id uuid not null references public.garden_notes (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (note_a_id, note_b_id),
  constraint garden_note_links_order check (note_a_id < note_b_id)
);

-- ---------- 设置、审计、备份 ----------
create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  site_name text not null default 'Personal Archive',
  introduction text not null default '' check (char_length(introduction) <= 200),
  hero_media_id uuid references public.media (id) on delete set null,
  seo_title text not null default '',
  seo_description text not null default '',
  filing text not null default '',
  copyright text not null default '',
  updated_at timestamptz not null default now()
);

create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text,
  meta jsonb not null default '{}'::jsonb,
  ip_hash text,
  created_at timestamptz not null default now()
);

create table public.backup_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status public.backup_status not null default 'running',
  bytes bigint,
  object_path text,
  error text
);

-- ---------- 索引（11.7） ----------
create index articles_status_published_at_idx on public.articles (status, published_at desc);
create index media_created_at_idx on public.media (created_at desc);
create index collections_category_collected_at_idx on public.collections (category, collected_at desc);
create index content_tags_content_idx on public.content_tags (content_type, content_id);
create index content_tags_tag_idx on public.content_tags (tag_id);
create index garden_notes_topic_updated_idx on public.garden_notes (topic_id, updated_at desc);
create index garden_note_links_note_b_idx on public.garden_note_links (note_b_id);
create index admin_audit_logs_created_at_idx on public.admin_audit_logs (created_at desc);
create index collection_links_target_idx on public.collection_links (target_type, target_id);
create index article_media_article_idx on public.article_media (article_id);

-- ---------- updated_at 触发器 ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger media_set_updated_at before update on public.media
for each row execute function public.set_updated_at();
create trigger articles_set_updated_at before update on public.articles
for each row execute function public.set_updated_at();
create trigger collections_set_updated_at before update on public.collections
for each row execute function public.set_updated_at();
create trigger garden_notes_set_updated_at before update on public.garden_notes
for each row execute function public.set_updated_at();
create trigger site_settings_set_updated_at before update on public.site_settings
for each row execute function public.set_updated_at();

-- ---------- 注册时创建 profiles 行 ----------
-- 邮箱验证状态只以 auth.users.email_confirmed_at 为准（11.2），profiles 不存 email_verified。
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base text;
  candidate text;
  suffix integer := 0;
begin
  base := left(regexp_replace(split_part(coalesce(new.email, 'reader'), '@', 1), '[^a-zA-Z0-9_-]', '', 'g'), 20);
  if char_length(base) < 2 then
    base := 'reader';
  end if;
  candidate := base;
  while exists (select 1 from public.profiles p where p.username = candidate) loop
    suffix := suffix + 1;
    candidate := left(base, 20) || suffix::text;
  end loop;

  insert into public.profiles (id, username, role, status)
  values (new.id, candidate, 'MEMBER', 'PENDING')
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- 审核 / 状态变更审计 ----------
create or replace function public.audit_profile_status_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status is distinct from old.status or new.role is distinct from old.role then
    insert into public.admin_audit_logs (actor_id, action, target_type, target_id, meta)
    values (
      auth.uid(),
      'profile.status_change',
      'profile',
      new.id::text,
      jsonb_build_object(
        'old_status', old.status,
        'new_status', new.status,
        'old_role', old.role,
        'new_role', new.role
      )
    );
  end if;
  return new;
end;
$$;

create trigger profiles_audit_status_change
after update on public.profiles
for each row execute function public.audit_profile_status_change();
