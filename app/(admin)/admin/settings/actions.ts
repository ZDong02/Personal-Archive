"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSessionClaims, isOwner } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const settingsSchema = z.object({
  site_name: z.string().trim().min(1, "站点名不能为空").max(60),
  introduction: z.string().trim().max(200, "个人介绍不超过 200 字"),
  seo_title: z.string().trim().max(120),
  seo_description: z.string().trim().max(200),
  filing: z.string().trim().max(120),
  copyright: z.string().trim().max(120),
  hero_media_id: z.string().uuid().nullable(),
});

export async function saveSettingsAction(formData: FormData): Promise<void> {
  if (!isSupabaseConfigured()) redirect("/admin/settings?error=config");
  const claims = await getSessionClaims();
  if (!isOwner(claims)) redirect("/admin/settings?error=forbidden");

  const rawHero = formData.get("hero_media_id");
  const parsed = settingsSchema.safeParse({
    site_name: formData.get("site_name"),
    introduction: formData.get("introduction"),
    seo_title: formData.get("seo_title"),
    seo_description: formData.get("seo_description"),
    filing: formData.get("filing"),
    copyright: formData.get("copyright"),
    hero_media_id: typeof rawHero === "string" && rawHero.length > 0 ? rawHero : null,
  });

  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "表单校验失败";
    redirect(`/admin/settings?error=${encodeURIComponent(message)}`);
  }

  const admin = createAdminSupabase();
  const { error } = await admin.from("site_settings").upsert(
    {
      id: 1,
      site_name: parsed.data.site_name,
      introduction: parsed.data.introduction,
      seo_title: parsed.data.seo_title,
      seo_description: parsed.data.seo_description,
      filing: parsed.data.filing,
      copyright: parsed.data.copyright,
      hero_media_id: parsed.data.hero_media_id,
    },
    { onConflict: "id" },
  );

  if (error) {
    redirect(`/admin/settings?error=${encodeURIComponent(error.message)}`);
  }

  await admin.from("admin_audit_logs").insert({
    actor_id: claims?.sub ?? null,
    action: "settings.updated",
    target_type: "site_settings",
    target_id: "1",
    meta: {},
  });

  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}
