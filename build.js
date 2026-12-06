// Copia /public para /dist e injeta as variáveis de ambiente da Vercel.
// Nenhuma URL fica no código: ela vem de SITE_URL (Project Settings > Environment Variables).
const fs = require("fs");

const SITE_URL = (process.env.SITE_URL || "https://example.com").replace(/^http:\/\//i, "https://");
const APP_NAME = process.env.APP_NAME || "Meu Site";

fs.rmSync("dist", { recursive: true, force: true });
fs.cpSync("public", "dist", { recursive: true });

fs.writeFileSync("dist/config.js",
  `const SITE_URL = ${JSON.stringify(SITE_URL)};\nconst APP_NAME = ${JSON.stringify(APP_NAME)};\n`);

const m = JSON.parse(fs.readFileSync("dist/manifest.json", "utf8"));
m.name = APP_NAME;
m.short_name = APP_NAME.slice(0, 12);
fs.writeFileSync("dist/manifest.json", JSON.stringify(m, null, 2));

console.log("Build ok:", APP_NAME);
