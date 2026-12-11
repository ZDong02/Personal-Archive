import type { Metadata } from "next";
import { AdminInput } from "@/components/primitives/admin-input";
import { Button } from "@/components/primitives/button";
import { Field } from "@/components/primitives/field";
import { Label } from "@/components/primitives/label";
import { Textarea } from "@/components/primitives/textarea";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";
import { saveSettingsAction } from "./actions";

export const metadata: Metadata = {
  title: "Site Settings",
};

interface SettingsRow {
  site_name: string;
  introduction: string;
  hero_media_id: string | null;
  seo_title: string;
  seo_description: string;
  filing: string;
  copyright: string;
}

const DEFAULTS: SettingsRow = {
  site_name: "Personal Archive",
  introduction: "",
  hero_media_id: null,
  seo_title: "",
  seo_description: "",
  filing: "",
  copyright: "© 2026 Personal Archive",
};

async function loadSettings() {
  if (!isSupabaseConfigured()) return { settings: DEFAULTS, media: [] as Array<{ id: string; file_name: string }> };
  try {
    const supabase = await createServerSupabase();
    const [{ data }, { data: media }] = await Promise.all([
      supabase
        .from("site_settings")
        .select("site_name, introduction, hero_media_id, seo_title, seo_description, filing, copyright")
        .eq("id", 1)
        .maybeSingle<SettingsRow>(),
      supabase.from("media").select("id, file_name").order("created_at", { ascending: false }).limit(100),
    ]);
    return { settings: data ?? DEFAULTS, media: media ?? [] };
  } catch {
    return { settings: DEFAULTS, media: [] as Array<{ id: string; file_name: string }> };
  }
}

/** SITE SETTINGS（9.9）：导航不允许增删项，因此不提供「添加导航项」按钮。 */
export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { settings, media } = await loadSettings();
  const feedback = await searchParams;

  return (
    <div className="page-container pb-24 pt-12">
      <Label className="text-ink-muted">SITE SETTINGS</Label>
      <h1 className="mt-3 font-display text-h1 text-ink">站点设置</h1>

      {feedback.error ? (
        <p role="alert" className="mt-6 border-l-2 border-accent-text pl-3 text-small text-accent-text">
          {feedback.error}
        </p>
      ) : null}
      {feedback.saved ? (
        <p role="status" className="mt-6 border-l-2 border-rule-strong pl-3 text-small text-ink">
          已保存 · {new Date().toLocaleTimeString("zh-CN", { hour12: false })}
        </p>
      ) : null}

      <form action={saveSettingsAction} className="mt-12 flex max-w-3xl flex-col gap-8">
        <Field id="site_name" label="站点名" required>
          <AdminInput id="site_name" name="site_name" defaultValue={settings.site_name} maxLength={60} required />
        </Field>

        <Field id="introduction" label="个人介绍" hint="不超过 200 字">
          <Textarea
            id="introduction"
            name="introduction"
            defaultValue={settings.introduction}
            maxLength={200}
          />
        </Field>

        <Field id="hero_media_id" label="首页主视觉">
          <select
            id="hero_media_id"
            name="hero_media_id"
            defaultValue={settings.hero_media_id ?? ""}
            className="h-11 w-full rounded-none border border-rule-strong bg-transparent px-3 text-base text-ink"
          >
            <option value="">不设置</option>
            {media.map((item) => (
              <option key={item.id} value={item.id}>
                {item.file_name}
              </option>
            ))}
          </select>
        </Field>

        <div className="grid gap-8 md:grid-cols-2">
          <Field id="seo_title" label="SEO 标题">
            <AdminInput id="seo_title" name="seo_title" defaultValue={settings.seo_title} maxLength={120} />
          </Field>
          <Field id="filing" label="备案">
            <AdminInput id="filing" name="filing" defaultValue={settings.filing} maxLength={120} />
          </Field>
        </div>

        <Field id="seo_description" label="SEO 描述">
          <Textarea
            id="seo_description"
            name="seo_description"
            defaultValue={settings.seo_description}
            maxLength={200}
          />
        </Field>

        <Field id="copyright" label="版权行">
          <AdminInput id="copyright" name="copyright" defaultValue={settings.copyright} maxLength={120} />
        </Field>

        <p className="text-small text-ink-muted">导航固定六项，只允许调整顺序；本版本不提供增删入口。</p>

        <div>
          <Button type="submit">保存设置</Button>
        </div>
      </form>
    </div>
  );
}
