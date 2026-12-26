import { writeResidentPages } from "./resident-pages.mjs";
import { fallback } from "./fallback.mjs";
import { build } from "vite";
import { cp, mkdir, readFile, writeFile, readdir } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { directoryForBuild } from "./directory.mjs";
const reviewed = await directoryForBuild(process.argv.slice(2));
const out = reviewed ? "dist-reviewed" : "dist";
await mkdir(out, { recursive: true });
if ((await readdir(out)).some((n) => /council|roster|officials/i.test(n)))
  throw Error("Use a clean output directory without old directory files");
const [bundle] = await build({
  build: {
    write: false,
    cssCodeSplit: false,
    lib: { entry: "src/main.tsx", name: "BetterTanauan", formats: ["iife"] },
    minify: true,
  },
  define: {
    __OFFICER_REVIEW__: JSON.stringify(reviewed),
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
});
const script = bundle.output
  .find((o) => o.type === "chunk")
  .code.replaceAll(/<\/script/gi, "<\\/script");
const styles = bundle.output.find((o) => o.fileName.endsWith(".css")).source;
for (const dependency of ["react-dom", "scheduler"]) {
  if (
    (await readFile("node_modules/" + dependency + "/LICENSE", "utf8")) !==
    (await readFile("node_modules/react/LICENSE", "utf8"))
  )
    throw Error("Separate the updated license for " + dependency);
}
const notices = await Promise.all(
  ["react", "preact", "lucide-react"].map(
    async (name) =>
      (name === "react" ? "react, react-dom, scheduler" : name) +
      "\n" +
      (await readFile("node_modules/" + name + "/LICENSE", "utf8")),
  ),
);
const page = (await readFile("index.html", "utf8"))
  .replace("</main></noscript>", () => fallback() + "</main></noscript>")
  .replace("<!--style-->", () => "<style>" + styles + "</style>")
  .replace(
    /<script .*?<\/script>/,
    () =>
      "<script>" + script + "</script>\n<!--\n" + notices.join("\n") + "\n-->",
  );

await writeFile(out + "/index.html", page);
console.log(Buffer.byteLength(page), "bytes,", gzipSync(page).length, "gzip");
if (!reviewed && gzipSync(page).length > 100 * 1024)
  throw Error("Over 100 KiB gzip");

await mkdir(out + "/about-tanauan/fil", { recursive: true });
await cp("town/photos", out + "/about-tanauan/photos", { recursive: true });
const css = await readFile("town/profile.css", "utf8");
for (const lang of ["en", "fil"]) {
  const content = await readFile("town/" + lang + ".html", "utf8");
  await writeFile(
    out + "/about-tanauan/" + (lang === "fil" ? "fil/" : "") + "index.html",
    content.replace("<!--style-->", () => "<style>" + css + "</style>"),
  );
}

if (!reviewed) {
  await writeResidentPages(out);
  await cp("town/share.png", out + "/share.png");
}
