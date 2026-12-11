// 临时脚本：用已下载的 800px 候选图补齐剩余演示照片。
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const TMP = path.join(process.env.TEMP ?? ".", "pa-photos");
const OUT = path.join(process.cwd(), "public", "demo", "photos");

const PICKS = [
  { slug: "kamo-grass", title: "File:Kamo Riverbank in Kyoto.jpg" },
  { slug: "ponto-cho", title: "File:Ponto-cho.jpg" },
  { slug: "jinbocho-books", title: "File:Used bookstore in Jinbōchō 003.jpg" },
  { slug: "bookstore-station", title: "File:Bookstore inside Yamato-Yagi Railway Station.jpg" },
  { slug: "window-curtain", title: "File:Gordijnen aan venster.JPG" },
  {
    slug: "mishima-platform",
    title:
      "File:Platform at Mishima Station, with arriving Tōkaidō Shinkansen train, Mishima, 2016.jpg",
  },
  { slug: "bicycle", title: "File:Bicycle YOSANO Akiko.jpg" },
  { slug: "sayamagaoka", title: "File:Sayamagaoka Station platform train jan22 2016.jpg" },
];

const candidates = JSON.parse(await readFile(path.join(TMP, "candidates.json"), "utf8"));
await mkdir(OUT, { recursive: true });
const manifest = [];

for (const pick of PICKS) {
  const candidate = candidates.find((item) => item.title === pick.title);
  if (!candidate) {
    console.error("missing candidate", pick.slug, pick.title);
    continue;
  }
  const outFile = path.join(OUT, `${pick.slug}.jpg`);
  const { width, height, size } = await sharp(candidate.file)
    .rotate()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .modulate({ saturation: 0.75, brightness: 1.02 })
    .linear(0.96, 6)
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(outFile);
  manifest.push({
    slug: pick.slug,
    title: pick.title,
    license: candidate.license,
    artist: candidate.artist,
    page: candidate.page,
    outWidth: width,
    outHeight: height,
    bytes: size,
  });
  console.log(pick.slug, width + "x" + height, size, candidate.license);
}

const existing = JSON.parse(
  await readFile(path.join(process.env.TEMP ?? ".", "pa-photos-orig", "manifest.json"), "utf8"),
);
const merged = [...existing, ...manifest].filter(
  (item) => item.slug !== "kamo-grass" || !existing.some((other) => other.slug === item.slug),
);
await writeFile(
  path.join(process.env.TEMP ?? ".", "pa-photos-orig", "manifest-final.json"),
  JSON.stringify(merged, null, 2) + "\n",
);
console.log("manifest-final written", merged.length);
