#!/usr/bin/env node
/**
 * Phase 1 视觉与可达性自动检查（22.2 的可自动部分）。
 * 需先在生产端口启动：npm run build && npm run start -- -p 3001
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3001";
const OUT = "docs/screenshots";
mkdirSync(OUT, { recursive: true });

// 站点在接入 Supabase 后全站需登录；有 OWNER 凭据时先登录并复用 storageState。
try {
  process.loadEnvFile(".env.local");
} catch {
  // 未配置 Supabase 时按公开页面检查。
}
const ownerEmail = process.env.INIT_OWNER_EMAIL;
const ownerPassword = process.env.INIT_OWNER_PASSWORD;
const authConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && ownerEmail && ownerPassword,
);

const targets = [
  { name: "320", width: 320, height: 640, full: false },
  { name: "375", width: 375, height: 812, full: true },
  { name: "768", width: 768, height: 1024, full: false },
  { name: "1024", width: 1024, height: 768, full: false },
  { name: "1440", width: 1440, height: 900, full: true },
  { name: "1920", width: 1920, height: 1080, full: false },
];

const browser = await chromium.launch();
let failures = 0;
let storageState;

if (authConfigured) {
  const authContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const authPage = await authContext.newPage();
  await authPage.goto(`${BASE}/login`, { waitUntil: "load" });
  await authPage.fill("input[name=email]", ownerEmail);
  await authPage.fill("input[name=password]", ownerPassword);
  await authPage.click("button[type=submit]");
  await authPage.waitForURL(`${BASE}/`, { timeout: 30000 });
  storageState = await authContext.storageState();
  await authContext.close();
}

for (const target of targets) {
  const context = await browser.newContext({
    viewport: { width: target.width, height: target.height },
    deviceScaleFactor: 1,
    storageState,
  });
  const page = await context.newPage();
  const errors = [];
  const fontRequests = new Set();
  page.on("request", (request) => {
    if (request.resourceType() === "font") fontRequests.add(new URL(request.url()).pathname);
  });
  // Phase 2 路由尚未实现时，站内链接的 RSC prefetch 会 404；只统计运行时异常。
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForTimeout(400);
  await page.evaluate(() => document.fonts.ready);

  const report = await page.evaluate(() => {
    const h1 = document.querySelector("h1");
    const prose = document.querySelector(".prose-editorial");
    return {
      innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      h1Font: h1 ? getComputedStyle(h1).fontFamily : null,
      h1Size: h1 ? getComputedStyle(h1).fontSize : null,
      bodyFont: getComputedStyle(document.body).fontFamily,
      measure: prose ? getComputedStyle(prose).maxWidth : null,
      loaded: [...document.fonts]
        .filter((face) => face.status === "loaded")
        .map((face) => face.family),
    };
  });

  const overflow = report.scrollWidth > report.innerWidth;
  if (overflow) failures += 1;
  if (errors.length) failures += 1;
  const fontFiles = [...fontRequests];
  if (fontFiles.length > 4) failures += 1;

  await page.screenshot({
    path: `${OUT}/home-${target.name}.png`,
    fullPage: target.full,
  });

  console.log(
    JSON.stringify({
      breakpoint: target.name,
      overflow,
      consoleErrors: errors,
      scrollWidth: report.scrollWidth,
      innerWidth: report.innerWidth,
      h1Size: report.h1Size,
      h1Font: report.h1Font,
      measure: report.measure,
      fontFiles,
      loadedCjk: report.loaded.filter((name) => name.toLowerCase().includes("noto")),
    }),
  );

  if (target.name === "1440") {
    const focusReport = [];
    for (let i = 0; i < 24; i++) {
      await page.keyboard.press("Tab");
      focusReport.push(
        await page.evaluate(() => {
          const element = document.activeElement;
          if (!element) return null;
          const style = getComputedStyle(element);
          return {
            tag: element.tagName.toLowerCase(),
            text: (element.textContent ?? "").trim().slice(0, 24),
            outlineWidth: style.outlineWidth,
            outlineStyle: style.outlineStyle,
          };
        }),
      );
    }
    const missing = focusReport.filter(
      (item) => item && item.tag !== "body" && (item.outlineStyle === "none" || item.outlineWidth === "0px"),
    );
    if (missing.length) failures += 1;
    console.log("FOCUS", JSON.stringify({ tabs: focusReport.length, missing }));

    const mobile = await context.newPage();
    await mobile.setViewportSize({ width: 375, height: 812 });
    await mobile.goto(BASE, { waitUntil: "load" });
    await mobile.waitForTimeout(400);
    await mobile.getByRole("button", { name: "MENU" }).click();
    await mobile.screenshot({ path: `${OUT}/home-menu-375.png` });
    await mobile.keyboard.press("Escape");
    const closed = await mobile.evaluate(() => !document.querySelector("dialog")?.open);
    if (!closed) failures += 1;
    console.log("MOBILE_MENU", JSON.stringify({ closesOnEscape: closed }));
    await mobile.close();
  }

  await context.close();
}

const reduced = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "reduce",
  storageState,
});
const reducedPage = await reduced.newPage();
await reducedPage.goto(BASE, { waitUntil: "load" });
await reducedPage.waitForTimeout(400);
await reducedPage.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
const motion = await reducedPage.evaluate(() => {
  const link = document.querySelector("a");
  const style = link ? getComputedStyle(link) : null;
  const transformed = [...document.querySelectorAll(".reveal, [data-motion]")].filter(
    (element) => getComputedStyle(element).transform !== "none",
  ).length;
  return {
    transitionDuration: style?.transitionDuration ?? null,
    transitionProperty: style?.transitionProperty ?? null,
    transformedElements: transformed,
  };
});
console.log("REDUCED_MOTION", JSON.stringify(motion));
await reduced.close();

await browser.close();
console.log(failures === 0 ? "VISUAL_CHECK_PASS" : `VISUAL_CHECK_FAIL ${failures}`);
process.exit(failures === 0 ? 0 : 1);
