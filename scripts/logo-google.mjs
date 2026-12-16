// Gera os PNGs da logo para o perfil do Google e redes sociais (node scripts/logo-google.mjs)
import { readFileSync } from "node:fs";
import sharp from "sharp";
const L = 1080, AZUL = "#0b2444";
const dentro = (arq) => readFileSync(arq, "utf8").replace(/^<svg[^>]*>|<\/svg>$/g, "");
const quadro = (corpo) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${L}"><rect width="${L}" height="${L}" fill="${AZUL}"/>${corpo}</svg>`);
// o Google recorta em círculo: o desenho fica todo dentro dele
const svg = readFileSync("public/logo-branca.svg", "utf8"), vb = svg.match(/viewBox="([^"]+)"/)[1];
const [, , w, h] = vb.split(" ").map(Number), lw = 880, lh = lw * h / w;
await sharp(quadro(`<svg x="${(L - lw) / 2}" y="${(L - lh) / 2}" width="${lw}" height="${lh}" viewBox="${vb}">${dentro("public/logo-branca.svg")}</svg>`)).png().toFile("logo-google/logo-vilmar-quadrada.png");
const v = dentro("app/icon.svg").replace(/<rect[^>]*>/, "").replace(/<g transform="[^"]*">/, "<g>");
const bw = 134, bh = 100, e = 5.2; // o V ocupa x 11,6..145,6 e y 36..136
await sharp(quadro(`<g transform="translate(${L / 2 - (11.6 + bw / 2) * e} ${L / 2 - (36 + bh / 2) * e + 25}) scale(${e})">${v}</g>`)).png().toFile("logo-google/simbolo-vilmar.png");
await sharp("public/logo.svg", { density: 220 }).resize({ width: 2000 }).png().toFile("logo-google/logo-vilmar-fundo-transparente.png");
// conferência: recorte redondo em tamanho grande e miúdo
const roda = (n) => Buffer.from(`<svg width="${n}" height="${n}"><circle cx="${n / 2}" cy="${n / 2}" r="${n / 2}"/></svg>`);
if (process.argv[2]) {
  const pecas = []; let x = 10;
  for (const a of ["logo-vilmar-quadrada", "simbolo-vilmar"]) for (const n of [320, 64]) {
    pecas.push({ input: await sharp(`logo-google/${a}.png`).resize(n).composite([{ input: roda(n), blend: "dest-in" }]).png().toBuffer(), left: x, top: 10 }); x += n + 20;
  }
  pecas.push({ input: await sharp("logo-google/logo-vilmar-fundo-transparente.png").resize(500).png().toBuffer(), left: 10, top: 350 });
  await sharp({ create: { width: x, height: 460, channels: 3, background: "#fff" } }).composite(pecas).png().toFile(process.argv[2]);
}
