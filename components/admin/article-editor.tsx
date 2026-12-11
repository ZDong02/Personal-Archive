import Link from "next/link";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { AdminInput } from "@/components/primitives/admin-input";
import { Button } from "@/components/primitives/button";
import { Field } from "@/components/primitives/field";
import { Label } from "@/components/primitives/label";
import { Textarea } from "@/components/primitives/textarea";
import { saveArticleAction, deleteArticleAction } from "@/app/(admin)/admin/content/actions";

interface ArticleRecord {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: "draft" | "published";
  category_id: string | null;
}

interface ArticleEditorProps {
  article?: ArticleRecord;
  categories: Array<{ id: string; name: string }>;
  error?: string;
}

/**
 * 内容编辑器（9.5）：标题单行、slug、摘要（≤80）、Markdown 文本域、分类与状态。
 * 不做富文本工具栏；允许的 Markdown 写在一行 helper 里。
 */
export function ArticleEditor({ article, categories, error }: ArticleEditorProps) {
  return (
    <div className="page-container pb-24 pt-12">
      <Label className="text-ink-muted">{article ? "EDIT ARTICLE" : "NEW ARTICLE"}</Label>
      <h1 className="mt-3 font-display text-h1 text-ink">{article ? "编辑日志" : "新建日志"}</h1>

      {error ? (
        <p role="alert" className="mt-6 border-l-2 border-accent-text pl-3 text-small text-accent-text">
          {error}
        </p>
      ) : null}

      <form action={saveArticleAction} className="mt-12 flex max-w-3xl flex-col gap-8">
        <input type="hidden" name="id" value={article?.id ?? ""} />

        <Field id="title" label="标题" required>
          <AdminInput
            id="title"
            name="title"
            defaultValue={article?.title ?? ""}
            maxLength={160}
            required
            className="text-h3"
          />
        </Field>

        <Field id="slug" label="slug" hint="小写字母、数字与连字符；用于 /journal/[slug]">
          <AdminInput
            id="slug"
            name="slug"
            defaultValue={article?.slug ?? ""}
            maxLength={120}
            required
            autoComplete="off"
          />
        </Field>

        <Field id="excerpt" label="摘要" hint="不超过 80 字">
          <Textarea
            id="excerpt"
            name="excerpt"
            defaultValue={article?.excerpt ?? ""}
            maxLength={80}
            className="min-h-24"
          />
        </Field>

        <Field id="content" label="正文" hint="Markdown：标题、段落、列表、引用、链接、代码">
          <Textarea
            id="content"
            name="content"
            defaultValue={article?.content ?? ""}
            className="min-h-50 font-mono text-small leading-[1.85]"
          />
        </Field>

        <div className="grid gap-8 md:grid-cols-2">
          <Field id="category_id" label="分类">
            <select
              id="category_id"
              name="category_id"
              defaultValue={article?.category_id ?? ""}
              className="h-11 w-full rounded-none border border-rule-strong bg-transparent px-3 text-base text-ink"
            >
              <option value="">未分类</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>

          <Field id="status" label="状态" required>
            <select
              id="status"
              name="status"
              defaultValue={article?.status ?? "draft"}
              className="h-11 w-full rounded-none border border-rule-strong bg-transparent px-3 text-base text-ink"
            >
              <option value="draft">草稿</option>
              <option value="published">已发布</option>
            </select>
          </Field>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <Button type="submit">保存</Button>
          <Link href="/admin/content" className="text-small text-ink-muted underline underline-offset-4">
            取消
          </Link>
        </div>
      </form>

      {article ? (
        <form action={deleteArticleAction} className="mt-16 border-t border-rule pt-6">
          <input type="hidden" name="id" value={article.id} />
          <Label className="text-ink-muted">DANGER</Label>
          <p className="mt-2 text-small text-ink-muted">
            删除后无法恢复；相关关联与插图引用会被级联清理。
          </p>
          <div className="mt-4">
            <ConfirmSubmit target={article.title} label="确认删除" inputId="delete-confirm" />
          </div>
        </form>
      ) : null}
    </div>
  );
}
