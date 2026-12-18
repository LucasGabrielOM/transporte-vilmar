import type { CSSProperties } from "react";
import { ChevronDown, ExternalLink, MapPin, Star } from "lucide-react";
import { IconeWhatsApp } from "@/components/icone-whatsapp";
import { BotaoCotar } from "@/components/cotacao/botao-cotar";
import { CotacaoRapida } from "@/components/cotacao/cotacao-rapida";
import { Logo } from "@/components/logo";
import { DoorToRoadHero } from "@/components/ui/door-to-road-hero";
import { Conta, Entradas } from "@/components/ui/entrada";
import { MapaRotas } from "@/components/ui/mapa-rotas";
import { Passos, type Passo } from "@/components/ui/passos";
import { ZapFixo } from "@/components/ui/zap-fixo";
import { avaliar, clientes, consultaAntt, empresa, mapa, site } from "@/data/empresa";
import { linkWhatsApp, type Cotacao } from "@/lib/cotacao";
import { arquivo } from "@/lib/arquivo";

const cargas: { nome: string; texto: string; inicial: Partial<Cotacao> }[] = [
  { nome: "Frete exclusivo", texto: "O caminhão sai só com a sua carga e vai direto ao destino.", inicial: { exclusivo: true } },
  { nome: "Carga de empresa", texto: "Mercadoria para loja, distribuidora, clínica ou centro de distribuição.", inicial: { tipo: "Carga de empresa" } },
  { nome: "Equipamento pesado", texto: "Aparelhos de academia, máquinas e tudo o que não dá para erguer no braço.", inicial: { tipo: "Equipamento pesado", plataforma: true } },
  { nome: "Mudança", texto: "Casa, apartamento ou escritório, na cidade ou para outro estado.", inicial: { tipo: "Mudança" } },
];

const passos: Passo[] = [
  { nome: "Peça a cotação", texto: "Diga de onde sai, para onde vai e o que é. Se puder, mande fotos." },
  { nome: "Receba o preço", texto: "Respondemos no seu WhatsApp o mais rápido possível." },
  { nome: "A gente busca e entrega", texto: "No dia combinado, a carga vai amarrada no baú fechado até o destino." },
];

const fotos = [
  { src: "/fotos/carga-maquinas.webp", alt: "Duas máquinas embaladas e amarradas com cinta dentro do baú, ao lado de um transpalete", texto: "Máquinas presas com cinta. O transpalete vai junto no caminhão." },
  { src: "/fotos/carga-paletes.webp", alt: "Dois paletes de caixas envolvidos em filme dentro do baú", texto: "Paletes com filme, no baú forrado de madeira." },
  { src: "/fotos/carga-caixas.webp", alt: "Baú do caminhão cheio de caixas de papelão empilhadas", texto: "Baú cheio de caixas, pronto para sair." },
];

const duvidas: { p: string; r: string }[] = [
  { p: "Vocês fazem frete para outros estados?", r: `Sim. Saímos de ${empresa.cidade}, ${empresa.uf}, e levamos para qualquer estado do Brasil.` },
  { p: "Atendem Florianópolis, Palhoça e Biguaçu?", r: "Sim. Atendemos toda a Grande Florianópolis, o resto de Santa Catarina e as outras regiões do país." },
  { p: "Como eu sei o preço do frete?", r: "Peça a cotação pelo site ou chame no WhatsApp. Diga de onde sai, para onde vai e o que é; se puder, mande fotos. Respondemos com o preço o mais rápido possível." },
  { p: "Em que caminhão a carga vai?", r: `Em caminhão baú fechado, com plataforma hidráulica que levanta até ${(empresa.capacidadePlataformaKg ?? 2000).toLocaleString("pt-BR")} kg por vez. Serve para palete, máquina e aparelho de academia, mesmo onde não tem doca.` },
  { p: "Vocês fazem mudança?", r: "Sim. Casa, apartamento ou escritório, na mesma cidade ou para outro estado." },
  { p: "O que é frete exclusivo?", r: "O caminhão sai só com a sua carga e vai direto ao destino, sem parar para entregar a de outras pessoas." },
  { p: "A empresa é registrada na ANTT?", r: `Sim. Nosso registro de transportador (RNTRC) é ${empresa.rntrc} e o CNPJ é ${empresa.cnpj}. Você pode conferir na consulta pública da ANTT.` },
];

const descricao = `Transportadora em ${empresa.cidade}, ${empresa.uf}, com ${empresa.anosDeFrete} anos fazendo frete e mais de ${empresa.empresasAtendidas} empresas atendidas. Leva cargas e mudanças para todo o Brasil em caminhão baú com plataforma hidráulica.`;

// O que o Google e as IAs leem sobre a empresa: dados, serviços e as perguntas frequentes.
const dadosEstruturados = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "MovingCompany",
      "@id": `${site}/#empresa`,
      name: empresa.nome,
      description: descricao,
      url: `${site}/`,
      logo: `${site}/logo.png`,
      image: [`${site}/capa.jpg`, `${site}/fotos/frente.webp`],
      telephone: `+${empresa.whatsapp}`,
      taxID: empresa.cnpj,
      foundingDate: String(new Date().getFullYear() - empresa.anosDeFrete),
      hasMap: mapa,
      sameAs: [mapa],
      priceRange: "Sob cotação",
      address: {
        "@type": "PostalAddress",
        streetAddress: `${empresa.rua}, ${empresa.bairro}`,
        addressLocality: empresa.cidade,
        addressRegion: empresa.uf,
        postalCode: empresa.cep,
        addressCountry: "BR",
      },
      areaServed: [
        ...["São José", "Florianópolis", "Palhoça", "Biguaçu"].map((name) => ({ "@type": "City", name })),
        { "@type": "State", name: "Santa Catarina" },
        { "@type": "Country", name: "Brasil" },
      ],
      contactPoint: { "@type": "ContactPoint", telephone: `+${empresa.whatsapp}`, contactType: "customer service", availableLanguage: "pt-BR" },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Serviços de frete",
        itemListElement: cargas.map((c) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: c.nome, description: c.texto } })),
      },
    },
    { "@type": "WebSite", "@id": `${site}/#site`, url: `${site}/`, name: empresa.nome, inLanguage: "pt-BR", publisher: { "@id": `${site}/#empresa` } },
    {
      "@type": "FAQPage",
      mainEntity: duvidas.map((d) => ({ "@type": "Question", name: d.p, acceptedAnswer: { "@type": "Answer", text: d.r } })),
    },
  ],
};

const oi = linkWhatsApp(`Olá! Vim pelo site da ${empresa.nome}.`);
const vez = (i: number) => ({ "--i": i }) as CSSProperties;
const titulo = "letreiro titulo text-[clamp(1.85rem,3.9vw,3.35rem)]";

export default function Pagina() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dadosEstruturados) }} />
      <header className="escuro fixed inset-x-0 top-0 z-30 h-16 bg-noite text-white">
        <div className="margem flex h-full items-center justify-between gap-4">
          <a href="#topo" className="flex min-h-11 items-center" aria-label={`${empresa.nome}, início`}>
            <Logo className="h-[30px] w-auto sm:h-9" />
          </a>
          <nav aria-label="Principal" className="flex items-center gap-7 font-medium">
            <a className="hover:text-faixa max-lg:hidden" href="#como-funciona">Como funciona</a>
            <a className="hover:text-faixa max-md:hidden" href="#plataforma">Plataforma</a>
            <a className="hover:text-faixa max-md:hidden" href="#cargas">O que levamos</a>
            <a className="hover:text-faixa max-md:hidden" href="#contato">Contato</a>
            <BotaoCotar className="botao min-h-11! px-4! py-2! text-base!">Cotar frete</BotaoCotar>
          </nav>
        </div>
      </header>

      <main id="topo">
        <DoorToRoadHero
          clientes={clientes}
          dentro={
            <p className="letreiro mx-auto max-w-[20ch] text-[clamp(1.6rem,3.6vw,3rem)]">
              No frete exclusivo, o baú é só da sua carga.
            </p>
          }
          fora={
            <>
              <p className="letreiro mx-auto max-w-[21ch] text-[clamp(1.7rem,4.4vw,3.8rem)]">Sua carga em qualquer lugar do Brasil.</p>
              <div className="mt-7"><BotaoCotar>Cotar frete</BotaoCotar></div>
            </>
          }
        >
          <h1 className="letreiro titulo text-[clamp(1.7rem,3.7vw,3.5rem)]">Frete de São José para todo o Brasil</h1>
          <p className="mb-4 mt-2 max-w-[44ch] text-base leading-snug sm:text-lg lg:mb-6 lg:mt-4">
            {empresa.anosDeFrete} anos de estrada. Diga o que vai levar e receba o preço no WhatsApp.
          </p>
          <CotacaoRapida />
        </DoorToRoadHero>

        <div className="refletiva" aria-hidden="true" />

        <section className="escuro bg-asfalto text-white">
          <div className="margem py-14 lg:py-20">
            <h2 data-entra="titulo" className={titulo}>Quem leva a sua carga</h2>
            <ul className="placas">
              <li className="placa" data-entra="placa">
                <p className="placa-n letreiro"><Conta ate={empresa.anosDeFrete} /></p>
                <p className="placa-t">anos fazendo frete</p>
              </li>
              <li className="placa" data-entra="placa" style={vez(1)}>
                <p className="placa-n letreiro">+<Conta ate={empresa.empresasAtendidas} /></p>
                <p className="placa-t">empresas atendidas</p>
              </li>
              <li className="placa" data-entra="placa" style={vez(2)}>
                <p className="placa-n letreiro">ANTT</p>
                <p className="placa-t">transportador registrado<span>RNTRC {empresa.rntrc}</span></p>
              </li>
            </ul>
          </div>
        </section>

        <section id="como-funciona" className="bg-white">
          <div className="margem py-16 lg:py-24">
            <h2 data-entra="titulo" className={titulo}>Como funciona</h2>
            <Passos passos={passos} />
          </div>
        </section>

        <section id="plataforma" className="estudio escuro">
          <div className="margem grid items-center gap-8 py-16 lg:grid-cols-[6fr_6fr] lg:gap-16 lg:py-24">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={arquivo("/fotos/plataforma.webp")} width={1480} height={1900} loading="lazy"
              className="mx-auto w-full max-w-[560px]"
              alt="Traseira do caminhão com a plataforma hidráulica Dhollandia fechada" />
            <div>
              <h2 data-entra="titulo" className={titulo}>Carga pesada sobe na plataforma</h2>
              <p data-entra="texto" style={vez(3)} className="mt-5 max-w-[50ch] text-lg leading-relaxed text-[#d3e0ee]">
                A plataforma hidráulica Dhollandia desce até o chão, recebe a carga e sobe até o baú. Ninguém precisa
                erguer no braço: serve para palete, máquina e aparelho de academia, mesmo onde não tem doca.
              </p>
              {empresa.capacidadePlataformaKg ? (
                <p className="mt-8">
                  <span data-entra="titulo" className="letreiro titulo block text-[clamp(2.75rem,6vw,5rem)] text-faixa">
                    <Conta ate={empresa.capacidadePlataformaKg} /> kg
                  </span>
                  <span data-entra="texto" style={vez(2)} className="mt-1 block text-lg text-[#d3e0ee]">por vez na plataforma</span>
                </p>
              ) : (
                <p className="mt-5 text-lg text-[#d3e0ee]">Informe o peso na cotação e confirmamos se ela levanta a sua carga.</p>
              )}
              <BotaoCotar className="botao mt-8" inicial={{ plataforma: true }}>Cotar com plataforma</BotaoCotar>
            </div>
          </div>
        </section>

        <section id="cargas" className="bg-white py-20 lg:py-28">
          <div className="margem">
            <h2 data-entra="titulo" className={titulo}>O que levamos</h2>
            <ul className="mt-10 border-t-[3px] border-tinta">
              {cargas.map((c) => (
                <li key={c.nome} className="grid items-center gap-x-10 gap-y-2 border-b border-aluminio py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_auto]">
                  <h3 data-entra="titulo" className="letreiro titulo text-[clamp(1.4rem,2.3vw,2rem)] leading-tight! text-cabine">{c.nome}</h3>
                  <p data-entra="texto" style={vez(2)} className="text-lg leading-snug text-tinta-suave">{c.texto}</p>
                  <BotaoCotar inicial={c.inicial} className="botao botao-claro min-h-11! justify-self-start px-5! py-2! text-base!">
                    Cotar<span className="sr-only"> {c.nome.toLowerCase()}</span>
                  </BotaoCotar>
                </li>
              ))}
            </ul>

            <h2 data-entra="titulo" className={`${titulo} mt-20 lg:mt-28`}>Assim a sua carga viaja</h2>
            <p className="mt-4 max-w-[50ch] text-lg leading-relaxed text-tinta-suave">Fotos de fretes que já fizemos, dentro do nosso caminhão.</p>
            <div className="galeria">
              {fotos.map((f, i) => (
                <figure key={f.src} data-entra="portas" data-linha=".8" style={vez(i * 2)}>
                  <div className="portas">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={arquivo(f.src)} width={900} height={960} loading="lazy" alt={f.alt} />
                    <i /><i />
                  </div>
                  <figcaption className="mt-3 text-lg leading-snug">{f.texto}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="escuro overflow-hidden bg-noite text-white">
          <div className="margem grid items-center gap-10 py-16 lg:grid-cols-[5fr_6fr] lg:gap-16 lg:py-24">
            <div>
              <h2 data-entra="titulo" className={titulo}>De São José para todos os estados</h2>
              <p data-entra="texto" style={vez(3)} className="mt-5 max-w-[46ch] text-lg leading-relaxed text-[#d3e0ee]">
                Pode ser na cidade vizinha ou do outro lado do país. Diga o destino e a gente calcula o frete.
              </p>
              <BotaoCotar className="botao mt-8">Cotar frete</BotaoCotar>
            </div>
            <MapaRotas />
          </div>
        </section>

        <section id="duvidas" className="bg-white">
          <div className="margem grid gap-8 py-16 lg:grid-cols-[5fr_7fr] lg:gap-16 lg:py-24">
            <h2 data-entra="titulo" className={titulo}>Perguntas frequentes</h2>
            <div className="border-t-[3px] border-tinta">
              {duvidas.map((d) => (
                <details key={d.p} className="duvida group border-b border-aluminio">
                  <summary className="flex min-h-11 items-center justify-between gap-4 py-5 text-lg font-bold leading-snug text-cabine">
                    {d.p}
                    <ChevronDown size={24} aria-hidden className="shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="max-w-[60ch] pb-6 text-lg leading-relaxed text-tinta-suave">{d.r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="contato" className="patio escuro">
          <div className="margem grid items-end gap-6 pt-16 lg:grid-cols-[7fr_6fr] lg:gap-10 lg:pt-24">
            <div className="self-center pb-4 lg:pb-32">
              <h2 data-entra="titulo" className={titulo}>Fale direto com a gente</h2>
              <p data-entra="texto" style={vez(2)} className="mt-5 text-lg text-[#dfeaf6]">Tire suas dúvidas no WhatsApp. Respondemos o mais rápido possível.</p>
              <a href={oi} target="_blank" rel="noopener noreferrer"
                data-entra="titulo" style={vez(3)} className="letreiro titulo mt-3 inline-block whitespace-nowrap text-[clamp(1.75rem,4.3vw,3.6rem)] text-faixa hover:text-white">
                {empresa.telefone}
              </a>
              <address data-entra="texto" style={vez(4)} className="mt-6 text-lg not-italic leading-relaxed">
                {empresa.rua}, {empresa.bairro}<br />{empresa.cidade}, {empresa.uf}<br />CEP {empresa.cep}
              </address>
              <div className="mt-8 grid gap-3 sm:flex">
                <a className="botao" href={oi} target="_blank" rel="noopener noreferrer"><IconeWhatsApp /> Chamar no WhatsApp</a>
                <a className="botao botao-vazado" href={mapa} target="_blank" rel="noopener noreferrer"><MapPin size={20} aria-hidden /> Ver no mapa</a>
              </div>
              <a className="mt-5 inline-flex min-h-11 items-center gap-2 text-lg font-semibold underline decoration-faixa decoration-2 underline-offset-4 hover:text-faixa"
                href={avaliar} target="_blank" rel="noopener noreferrer">
                <Star size={20} className="shrink-0 fill-faixa text-faixa" aria-hidden /> Já é cliente? Avalie no Google
              </a>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={arquivo("/fotos/frente.webp")} width={1440} height={1610} loading="lazy" data-entra="caminhao" className="mx-auto w-full max-w-[580px]"
              alt="Caminhão azul da Transporte Vilmar visto de frente, com a porta lateral do baú aberta" />
          </div>
        </section>
      </main>

      <footer className="escuro bg-noite pb-24 pt-12 lg:pb-12 text-[#c9d7e6]">
        <div className="margem grid gap-x-12 gap-y-6 sm:grid-cols-[auto_1fr] sm:items-end">
          <Logo className="h-12 w-auto text-white" />
          <p className="leading-relaxed sm:text-right">
            {empresa.cidade}, {empresa.uf}. Atendemos todo o Brasil.<br />
            <span className="whitespace-nowrap">CNPJ {empresa.cnpj}</span><br />
            <span className="whitespace-nowrap">Registro na ANTT (RNTRC) {empresa.rntrc}</span><br />
            <a className="inline-flex min-h-11 items-center gap-2 font-semibold text-white underline decoration-faixa decoration-2 underline-offset-4 hover:text-faixa"
              href={consultaAntt} target="_blank" rel="noopener noreferrer">
              Conferir o registro na ANTT <ExternalLink size={17} aria-hidden />
            </a>
          </p>
        </div>
      </footer>
      <ZapFixo href={oi} />
      <Entradas />
    </>
  );
}
