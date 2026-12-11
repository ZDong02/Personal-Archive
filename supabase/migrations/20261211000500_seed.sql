-- 初始设置行与分类（只插入一次，可重复执行）。

insert into public.site_settings (id, site_name, introduction, copyright)
values (1, 'Personal Archive', '', '© 2026 Personal Archive')
on conflict (id) do nothing;

insert into public.article_categories (name, slug, sort_order)
values
  ('生活记录', 'life', 10),
  ('日常日志', 'journal', 20),
  ('摄影', 'photography', 30),
  ('收藏', 'collection', 40),
  ('思考', 'thinking', 50)
on conflict (slug) do nothing;
