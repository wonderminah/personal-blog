import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { generateSitemapXml } from "../src/lib/sitemap.ts";

const outputPath = path.join(process.cwd(), "public", "sitemap.xml");
const xml = await generateSitemapXml();

await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, xml, "utf8");

console.log(`Generated ${outputPath}`);
