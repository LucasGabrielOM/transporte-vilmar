// Cartão que aparece quando o link é enviado no WhatsApp (public/capa.jpg)
import { readFileSync } from "node:fs";
import sharp from "sharp";
const logo = readFileSync("public/logo-branca.svg", "utf8").replace("<svg ", '<svg x="60" y="56" width="520" height="94.5" ');
const fundo = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#0b2444"/><rect y="520" width="1200" height="110" fill="#20272e"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${i * 190 - 30}" y="588" width="100" height="10" fill="#f7c21e"/>`).join("")}${logo}</svg>`;
const caminhao = await sharp("public/fotos/caminhao-mini.webp").trim().resize({ width: 780 }).toBuffer({ resolveWithObject: true });
await sharp(Buffer.from(fundo)).composite([{ input: caminhao.data, left: 380, top: 560 - caminhao.info.height }]).jpeg({ quality: 86 }).toFile("public/capa.jpg");
