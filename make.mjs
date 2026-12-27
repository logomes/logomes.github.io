// Writes index.html, en/index.html and es/index.html: `node make.mjs`. No dependency, and nothing on the page runs code.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { WORDS } from "./words.mjs";

const MAIL = "suporte@luksrage.com";
const HOST = "https://luksrage.com/";
const logo = readFileSync("logo.svg", "utf8");
const group = (id) => logo.split("\n").find((line) => line.startsWith(`<g id="${id}"`)).replace(/ id="[^"]*"/, "");
const heat = /<linearGradient[\s\S]*?<\/linearGradient>/.exec(logo)[0];
const ridges = [...logo.matchAll(/<g id="(lr-ridge\d+)"/g)].map((match) => group(match[1]));

/** The print twice over: the ember that is always there, and the fire that a thumb wakes from the core outwards. */
const print = `<svg class="print" viewBox="100 40 400 580" aria-hidden="true"><defs>${heat}</defs><g class="ember">${ridges.map((ridge) => ridge.replaceAll("url(#lr-heat)", "currentColor")).join("")}</g><g class="flame">${ridges.map((ridge, i) => ridge.replace("<g", `<g style="--i:${i}"`)).join("")}</g></svg>`;
/** The name in the print's own heat, letter by letter: gold above, red below. */
const nameHeat = '<linearGradient id="name-heat" gradientUnits="userSpaceOnUse" x1="0" y1="-7" x2="0" y2="92"><stop offset="0" stop-color="#ffb21e"/><stop offset=".5" stop-color="#ff7a1f"/><stop offset="1" stop-color="#f0381f"/></linearGradient>';
const name = `<svg class="name" viewBox="28 628 544 80" role="img" aria-label="LuksRage"><defs>${nameHeat}</defs>${group("lr-name").replace(/stroke="#f7f1e6"/, 'stroke="url(#name-heat)"')}</svg>`;

/** A screen of the game: in the page's language where there is one. */
const screen = (kind, language, alt) => {
  const own = `img/${kind}-${language.slice(0, 2)}.webp`;
  return `<img src="/${existsSync(own) ? own : `img/${kind}-pt.webp`}" alt="${alt}" width="720" height="1522" loading="lazy">`;
};

for (const [language, w] of Object.entries(WORDS)) {
  const html = `<!doctype html>
<html lang="${language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${w.title}</title>
<meta name="description" content="${w.about}">
<meta name="theme-color" content="#1b0f11">
<meta name="referrer" content="no-referrer">
<link rel="canonical" href="${HOST}${w.dir}">
${Object.entries(WORDS).map(([other, { dir }]) => `<link rel="alternate" hreflang="${other}" href="${HOST}${dir}">`).join("\n")}
<meta property="og:title" content="LuksRage">
<meta property="og:description" content="${w.about}">
<meta property="og:image" content="${HOST}img/share.jpg">
<meta property="og:url" content="${HOST}${w.dir}">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/img/touch.png">
<link rel="preload" href="/font/oswald-latin-300-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<header>
<nav>${Object.entries(WORDS).map(([other, { dir, own }]) => `<a href="/${dir}" lang="${other}"${other === language ? ' aria-current="page"' : ""}>${own}</a>`).join("")}</nav>
<input type="checkbox" id="fire" aria-label="${w.fire}">
<label for="fire" class="thumb">${print}</label>
<div class="say">
<h1>${name}</h1>
<p class="line">${w.line}</p>
<p class="touch"><span class="cold">${w.touch}</span><span class="hot">${w.lit}</span></p>
</div>
</header>
<main>
<section class="game">
<div class="tell">
<h2>1945 World</h2>
${w.game.map((text) => `<p>${text}</p>`).join("\n")}
<p class="soon">${w.soon}</p>
<p class="ways">${[w.privacy, w.support].map(([text, path]) => `<a href="/1945world/${path}">${text}</a>`).join("")}</p>
</div>
<div class="screens">${screen("menu", language, w.menu)}${screen("takeoff", language, w.takeoff)}${screen("boss", language, w.boss)}</div>
</section>
<section class="studio">
<p>${w.studio}</p>
<p>${w.idea}</p>
</section>
<section class="talk">
<h2>${w.talk}</h2>
<p>${w.write}</p>
<a class="mail" href="mailto:${MAIL}">${MAIL}</a>
</section>
</main>
<footer>© 2026 LuksRage. ${w.made}</footer>
</body>
</html>
`;
  if (w.dir) mkdirSync(w.dir, { recursive: true });
  writeFileSync(`${w.dir}index.html`, html);
}
writeFileSync("icon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 40 580 580"><defs>${heat}</defs>${ridges.join("")}</svg>\n`);
