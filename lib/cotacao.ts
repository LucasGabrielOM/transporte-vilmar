import { empresa } from "@/data/empresa";
import { arquivo } from "@/lib/arquivo";

export const tiposCarga = [
  "Carga de empresa",
  "Equipamento pesado",
  "Mudança",
  "Móveis ou poucos volumes",
  "Outro",
] as const;

export type Cotacao = {
  origem: string;
  destino: string;
  data: string;
  flexivel: boolean;
  tipo: string;
  descricao: string;
  peso: string;
  volumes: string;
  medidas: string;
  exclusivo: boolean;
  plataforma: boolean;
  ajudante: boolean;
  escada: boolean;
  nome: string;
  empresa: string;
};

export const cotacaoVazia: Cotacao = {
  origem: "", destino: "", data: "", flexivel: false, tipo: "", descricao: "", peso: "", volumes: "",
  medidas: "", exclusivo: false, plataforma: false, ajudante: false, escada: false, nome: "", empresa: "",
};

export function dataLegivel(iso: string) {
  const [a, m, d] = iso.split("-");
  return d ? `${d}/${m}/${a}` : "";
}

export function quando(c: Cotacao) {
  const d = dataLegivel(c.data);
  if (!d) return "A combinar";
  return c.flexivel ? `${d} (pode mudar)` : d;
}

export function servicos(c: Cotacao) {
  return [
    c.exclusivo && "Frete exclusivo",
    c.plataforma && "Plataforma hidráulica",
    c.ajudante && "Ajuda para carregar",
    c.escada && "Tem escada ou elevador",
  ].filter(Boolean) as string[];
}

export function montarMensagem(c: Cotacao, fotos: number) {
  const linha = (rotulo: string, valor: string) => (valor.trim() ? `*${rotulo}:* ${valor.trim()}` : "");
  return [
    `Olá! Quero cotar um frete com a ${empresa.nome}.`,
    "",
    linha("De", c.origem),
    linha("Para", c.destino),
    linha("Data da coleta", quando(c)),
    "",
    linha("Carga", c.tipo),
    linha("Descrição", c.descricao),
    linha("Peso aproximado", c.peso && `${c.peso} kg`),
    linha("Volumes", c.volumes),
    linha("Medidas do maior item", c.medidas),
    linha("Preciso de", servicos(c).join(", ")),
    "",
    linha("Nome", c.nome),
    linha("Empresa", c.empresa),
    fotos ? `\nTenho ${fotos} ${fotos === 1 ? "foto" : "fotos"} da carga e envio em seguida.` : "",
  ]
    .filter((l, i, t) => l !== "" || (i > 0 && t[i - 1] !== ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export const linkWhatsApp = (texto: string) =>
  `https://wa.me/${empresa.whatsapp}?text=${encodeURIComponent(texto)}`;

/** CEP completo vira "Rua, Bairro, Cidade, UF". Devolve null se não existir. */
export async function buscarCep(valor: string): Promise<string | null> {
  const cep = valor.replace(/\D/g, "");
  if (cep.length !== 8) return null;
  const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
  if (!r.ok) return null;
  const d = await r.json();
  if (d.erro) return null;
  const formatado = `${cep.slice(0, 5)}-${cep.slice(5)}`;
  return [d.logradouro, d.bairro, d.localidade, d.uf].filter(Boolean).join(", ") + ` (CEP ${formatado})`;
}

let cidades: Promise<string[]> | null = null;
export const carregarCidades = () =>
  (cidades ??= fetch(arquivo("/cidades.json")).then((r) => (r.ok ? r.json() : [])).catch(() => []));

const simples = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export function filtrarCidades(lista: string[], busca: string) {
  const b = simples(busca.trim());
  if (b.length < 2 || /^\d/.test(b)) return [];
  const inicio = lista.filter((c) => simples(c).startsWith(b));
  return inicio.sort((x, y) => x.length - y.length).slice(0, 6);
}
