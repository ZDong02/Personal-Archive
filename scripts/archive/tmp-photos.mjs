// 临时脚本：检索 Wikimedia Commons 的 CC0 / Public Domain 候选照片，生成 contact sheet。
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT = path.join(process.env.TEMP ?? ".", "pa-photos");
const UA = "PersonalArchiveDemo/1.0 (asset research; contact: none)";

const QUERIES = [
  "Kyoto riverbank",
  "Japanese bookstore interior",
  "window light interior",
  "Japan street bicycle",
  "Japan train station platform",
  "coffee cup table still life",
  "curtain window light",
  "rain street Japan",
];

const ALLOWED = [/^CC0/i, /^Public domain/i, /^PD/i, /^CC BY/i];
const EXCLUDE = /Hiroshige|Utagawa|woodblock|painting|drawing|print|museum|LACMA|Brooklyn|map|stamp|postcard|illustration|book cover/i;

async function search(term) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "search",
    gsrsearch: `filetype:bitmap ${term}`,
    gsrnamespace: "6",
    gsrlimit: "20",
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "800",
  }).toString();
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${term}: ${res.status}`);
  const json = await res.json();
  const pages = Object.values(json.query?.pages ?? {});
  return pages
    .map((page) => {
      const info = page.imageinfo?.[0];
      if (!info) return null;
      const license = info.extmetadata?.LicenseShortName?.value ?? "";
      if (!ALLOWED.some((re) => re.test(license))) return null;
      if (EXCLUDE.test(page.title)) return null;
      if (!/jpe?g|png/i.test(info.mime ?? "")) return null;
      return {
        query: term,
        title: page.title,
        license,
        artist: (info.extmetadata?.Artist?.value ?? "").replace(/<[^>]+>/g, "").slice(0, 80),
        width: info.width,
        height: info.height,
        thumb: info.thumburl,
        page: info.descriptionurl,
      };
    })
    .filter(Boolean)
    .sort((a, b) => (/^CC0|^Public|^PD/i.test(a.license) ? 0 : 1) - (/^CC0|^Public|^PD/i.test(b.license) ? 0 : 1))
    .slice(0, 8);
}

await mkdir(OUT, { recursive: true });
const all = [];
for (const query of QUERIES) {
  const results = await search(query);
  console.log(query, results.length);
  all.push(...results);
}

const downloaded = [];
for (const [index, item] of all.entries()) {
  try {
    const res = await fetch(item.thumb, { headers: { "User-Agent": UA } });
    if (!res.ok) continue;
    const file = path.join(OUT, `candidate-${index}.jpg`);
    await writeFile(file, Buffer.from(await res.arrayBuffer()));
    downloaded.push({ ...item, file, index });
  } catch {
    // ignore
  }
}

// contact sheet: 5 columns, each 300x220 cover + label strip
const escapeXml = (value) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const cellW = 300;
const cellH = 250;
const cols = 5;
const rows = Math.max(1, Math.ceil(downloaded.length / cols));
const composites = [];
for (const [i, item] of downloaded.entries()) {
  const x = (i % cols) * cellW;
  const y = Math.floor(i / cols) * cellH;
  const img = await sharp(item.file)
    .resize(cellW, 220, { fit: "cover" })
    .toBuffer();
  composites.push({ input: img, left: x, top: y });
  const label = await sharp({
    create: { width: cellW, height: 30, channels: 3, background: "#f5f2ec" },
  })
    .composite([
      {
        input: Buffer.from(
          `<svg width="${cellW}" height="30"><text x="6" y="20" font-family="Arial" font-size="12" fill="#242321">${i}: ${escapeXml(item.title.replace(/^File:/, "").slice(0, 42))}</text></svg>`,
        ),
        left: 0,
        top: 0,
      },
    ])
    .jpeg()
    .toBuffer();
  composites.push({ input: label, left: x, top: y + 220 });
}

await sharp({
  create: {
    width: cols * cellW,
    height: rows * cellH,
    channels: 3,
    background: "#f5f2ec",
  },
})
  .composite(composites)
  .jpeg({ quality: 80 })
  .toFile(path.join(OUT, "contact-sheet.jpg"));

await writeFile(path.join(OUT, "candidates.json"), JSON.stringify(downloaded, null, 2));
console.log("OUT", OUT, "candidates", downloaded.length);
