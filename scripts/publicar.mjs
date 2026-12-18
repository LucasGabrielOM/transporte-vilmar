// Monta o site e publica no GitHub Pages (branch gh-pages). Com --so-montar, para antes de enviar.
// Domínio próprio no futuro: BASE = "" e SITE = "https://seudominio.com.br".
import { execSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";

const BASE = "/transporte-vilmar";
const SITE = "https://www.transportevilmar.com.br"; // endereço oficial: a cópia do GitHub aponta para ele
const roda = (cmd, cwd = ".") => execSync(cmd, { cwd, stdio: "inherit", env: { ...process.env, NEXT_PUBLIC_BASE: BASE, NEXT_PUBLIC_SITE: SITE } });
const le = (cmd) => execSync(cmd, { encoding: "utf8" }).trim();

roda("npm run build");
writeFileSync("out/.nojekyll", ""); // sem isto o GitHub esconde a pasta _next
if (process.argv.includes("--so-montar")) process.exit();

const repo = le("git remote get-url origin"), nome = le("git config user.name"), email = le("git config user.email");
rmSync("out/.git", { recursive: true, force: true });
roda("git init -q -b gh-pages", "out");
roda("git config core.autocrlf false", "out");
roda("git add -A", "out");
roda(`git -c user.name="${nome}" -c user.email="${email}" commit -q -m "Publica o site"`, "out");
roda(`git -c credential.helper= -c credential.helper="!gh auth git-credential" push -f ${repo} gh-pages`, "out");
rmSync("out/.git", { recursive: true, force: true });
