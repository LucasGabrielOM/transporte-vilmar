// Gera public/cidades.json ("Cidade, UF") com a lista oficial de municípios do IBGE.
import { writeFileSync } from "node:fs";
const r = await fetch("https://servicodados.ibge.gov.br/api/v1/localidades/municipios?view=nivelado");
if (!r.ok) throw new Error(`IBGE respondeu ${r.status}`);
const lista = (await r.json()).map((m) => `${m["municipio-nome"]}, ${m["UF-sigla"]}`);
writeFileSync("public/cidades.json", JSON.stringify(lista));
console.log(lista.length, "cidades");
