// 临时脚本：下载 Commons 原图、统一调色、输出 public/demo/photos。
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT = path.join(process.cwd(), "public", "demo", "photos");
const TMP = path.join(process.env.TEMP ?? ".", "pa-photos-orig");
const UA = "PersonalArchiveDemo/1.0 (asset research; contact: none)";

const SELECTED = [
  { title: "Kamo Riverbank (45864682131).jpg", slug: "kamo-river" },
  { title: "鴨川河岸、京都府京都市 500px photo (188687487).jpg", slug: "kamo-dusk" },
  { title: "Kamo Riverbank in Kyoto.jpg", slug: "kamo-grass" },
  { title: "Ponto-cho.jpg", slug: "ponto-cho" },
  { title: "Used bookstore in Jinbōchō 003.jpg", slug: "jinbocho-books" },
  { title: "Bookstore inside Yamato-Yagi Railway Station.jpg", slug: "bookstore-station" },
  { title: "Gordijnen aan venster.JPG", slug: "window-curtain" },
  {
    title: "Platform at Mishima Station, with arriving Tōkaidō Shinkansen train, Mishima, 2016.jpg",
    slug: "mishima-platform",
  },
  { title: "Bicycle YOSANO Akiko.jpg", slug: "bicycle" },
  { title: "Sayamagaoka Station platform train jan22 2016.jpg", slug: "sayamagaoka" },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWithRetry(url, options, tries = 4) {
  let last;
  for (let attempt = 1; attempt <= tries; attempt++) {
    last = await fetch(url, options);
    if (last.status !== 429 && last.status < 500) return last;
    await sleep(3000 * attempt);
  }
  return last;
}

async function info(title) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    titles: `File:${title}`,
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
  }).toString();
  const res = await fetchWithRetry(url, { headers: { "User-Agent": UA } });
  const json = await res.json();
  const page = Object.values(json.query?.pages ?? {})[0];
  const image = page?.imageinfo?.[0];
  if (!image) throw new Error(`missing ${title}`);
  return {
    title,
    url: image.url,
    width: image.width,
    height: image.height,
    license: image.extmetadata?.LicenseShortName?.value ?? "",
    artist: (image.extmetadata?.Artist?.value ?? "").replace(/<[^>]+>/g, "").trim(),
    page: image.descriptionurl,
  };
}

await mkdir(OUT, { recursive: true });
await mkdir(TMP, { recursive: true });

const manifest = [];
for (const item of SELECTED) {
  const meta = await info(item.title);
  const sourceFile = path.join(TMP, `${item.slug}.jpg`);
  const res = await fetchWithRetry(meta.url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${item.slug}: ${res.status}`);
  await writeFile(sourceFile, Buffer.from(await res.arrayBuffer()));

  const processed = sharp(sourceFile)
    .rotate()
    .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
    .modulate({ saturation: 0.75, brightness: 1.02 })
    .linear(0.96, 6);

  const outFile = path.join(OUT, `${item.slug}.jpg`);
  const { width, height, size } = await processed
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(outFile);

  manifest.push({ ...meta, slug: item.slug, outWidth: width, outHeight: height, bytes: size });
  console.log(item.slug, width + "x" + height, size, meta.license);
  await sleep(2500);
}

await writeFile(
  path.join(TMP, "manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);
console.log("MANIFEST", path.join(TMP, "manifest.json"));
