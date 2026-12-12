-- 审计去重（2026-12-12 审查 #5）：状态/角色变更审计统一由 Server Action 写入
-- （action 名细分、actor 来自会话 claims）。触发器版本在 service role 下
-- auth.uid() 为 null，会以「系统」名义写第二条重复记录，故移除。
drop trigger if exists profiles_audit_status_change on public.profiles;
drop function if exists public.audit_profile_status_change();
