# 恢复演练记录

> 尚未执行。部署到真实 Supabase 项目后，每月一次真实恢复测试，在此追加记录，保留历史。

| 日期 | 备份对象路径 | 目标环境 | 结果 | 校验摘要 | 责任人 |
|---|---|---|---|---|---|
| — | — | — | 未执行 | — | — |

## 记录模板

```markdown
## YYYY-MM-DD

- 备份对象：`backups/db/YYYY/...sql.gz.gpg`
- 解密：成功 / 失败（记录 GPG 指纹）
- 恢复目标：新项目/独立数据库，不覆盖生产
- 恢复命令：`psql "$TEST_DATABASE_URL" -f backup.sql`
- 校验：profiles __ 行；articles __ 行（published __）；media __ 行；variants JSON 可解析
- 媒体抽查：`/media/<uuid>?variant=960&format=avif` 返回 200
- 耗时：__ 分钟
- 遗留问题：__
```
