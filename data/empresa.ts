/** Tudo o que muda no site sem mexer em tela fica aqui. */
export const empresa = {
  nome: "Transporte Vilmar",
  whatsapp: "5548996116327",
  telefone: "(48) 99611-6327",
  rua: "Rua Anchieta, 170",
  bairro: "Jardim Santiago",
  cidade: "São José",
  uf: "SC",
  cep: "88113-010",
  cnpj: "12.993.272/0001-19",
  rntrc: "045586103",
  anosDeFrete: 32,
  empresasAtendidas: 500,
  /** Capacidade da plataforma em kg. Enquanto for null, o site não mostra número. */
  capacidadePlataformaKg: 2000 as number | null,
};

/** Consulta pública oficial: o cliente digita o RNTRC e vê a situação. */
export const consultaAntt = "https://consultapublica.antt.gov.br/Site/ConsultaRNTRC.aspx";

/** Perfil da empresa no Google Maps. */
export const mapa = "https://maps.app.goo.gl/hvvvhuhRJzHvnBnh6";

/** Abre direto a janela de avaliação do perfil. */
export const avaliar = "https://search.google.com/local/writereview?placeid=ChIJo2R9VqRJJ5UR-z-7atwc5Js";

/** Para trocar o nome pela logo: salve o arquivo em public/logos/ e preencha `logo`
 *  (ex.: "/logos/agr.svg"). Use versão branca ou clara, porque a faixa é asfalto. */
export const clientes: { nome: string; logo?: string; altura?: number }[] = [
  { nome: "Soma Hospitalar", logo: "/logos/soma.webp", altura: 54 },
  { nome: "Fort Atacadista", logo: "/logos/fort.webp", altura: 44 },
  { nome: "Intelbras", logo: "/logos/intelbras.svg", altura: 28 },
  { nome: "Sesc", logo: "/logos/sesc.webp", altura: 44 },
  { nome: "Triumph", logo: "/logos/triumph.svg", altura: 32 },
  { nome: "Sicoob", logo: "/logos/sicoob.webp", altura: 34 },
  { nome: "Pratique", logo: "/logos/pratique.webp", altura: 38 },
  { nome: "Translovato", logo: "/logos/translovato.webp", altura: 38 },
  { nome: "Ciclo Cosméticos", logo: "/logos/ciclo.webp", altura: 22 },
  { nome: "Eletrobras", logo: "/logos/eletrobras.webp", altura: 52 },
  { nome: "Bajaj", logo: "/logos/bajaj.svg", altura: 56 },
  { nome: "AGR" },
  { nome: "FEESC", logo: "/logos/feesc.svg", altura: 56 },
  { nome: "Fitness One", logo: "/logos/fitnessone.webp", altura: 48 },
  { nome: "Atual Cargas", logo: "/logos/atual.webp", altura: 30 },
  { nome: "Transville", logo: "/logos/transville.webp", altura: 50 },
  { nome: "Ativa Cosméticos", logo: "/logos/ativa.webp", altura: 54 },
  { nome: "FDJ Transporte e Logística", logo: "/logos/fdj.webp", altura: 56 },
  { nome: "All Gym", logo: "/logos/allgym.webp", altura: 52 },
  { nome: "Brax Sports Assets", logo: "/logos/brax.webp", altura: 34 },
];

/** Endereço oficial do site. Todo link que o Google e as IAs guardam aponta para cá. */
export const site = (process.env.NEXT_PUBLIC_SITE ?? "https://www.transportevilmar.com.br").replace(/\/$/, "");
