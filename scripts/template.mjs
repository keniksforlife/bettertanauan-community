import { readFile, mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const data = JSON.parse(
  await readFile("examples/sample-town/town.json", "utf8"),
);
function escape(s) {
  assert.equal(typeof s, "string");
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
await mkdir("dist-sample", { recursive: true });
for (const lang of ["en", "fil"]) {
  const fil = lang === "fil";
  const title = escape(data.title);
  const content = `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${title}</title><style>body{font:115%/1.6 system-ui;margin:2em auto;max-width:44em;padding:0 1em;color:#12354a}a{color:#055bab}input{width:100%;padding:.6em;font:inherit;box-sizing:border-box}article{border-top:1px solid #788;padding:.3em 0}</style>
 <main><a href="${fil ? "index" : "fil"}.html" lang="${fil ? "en" : "fil"}">${fil ? "English" : "Filipino"}</a><h1>${title}</h1>
 <b>${fil ? "Halimbawa lamang. Kathang-isip ang bayang ito." : "Fictional town for demonstration only."}</b>
 <p><label hidden>${fil ? "Maghanap" : "Search"}<input type="search"></label></p>
 <h2>${fil ? "Mga serbisyo" : "Services"}</h2>${data.services.map((item) => `<article><h3>${escape(item[lang][0])}</h3><p>${escape(item[lang][1])}</p></article>`).join("")}
 <h2>${fil ? "Mga barangay" : "Barangays"}</h2>${data.barangays.map((b, i) => "<article>" + escape(b) + " · " + escape(data.exampleOfficials[i]) + "</article>").join("")}
 <p role="status"></p></main>
 <script>const input=document.querySelector("input");input.parentNode.hidden=false;input.oninput=()=>{let count=0;for(let el of document.querySelectorAll("article")){el.hidden=!el.textContent.toLowerCase().includes(input.value.trim().toLowerCase());if(!el.hidden)count++}document.querySelector("[role=status]").textContent="${fil ? "Bilang ng resulta" : "Results"} · "+count}</script></html>`;
  await writeFile("dist-sample/" + (fil ? "fil" : "index") + ".html", content);
}
