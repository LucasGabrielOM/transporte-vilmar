"use client";

/*
 * Abertura em um único movimento de câmera, guiado pela rolagem: o caminhão
 * na estrada, a porta lateral do baú abrindo, a câmera passando por dentro e
 * saindo pelos fundos.
 *
 * Adaptado do "cabin-to-sky-film-hero" (21st.dev): mesmo princípio (a rolagem
 * escolhe o ponto do movimento, um só requestAnimationFrame, lê tudo e depois
 * escreve), mas sem vídeo. Aqui a cena é montada com a foto do caminhão.
 */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { arquivo } from "@/lib/arquivo";

/* Medidas na foto do caminhão (1672 x 941). */
const FOTO = { w: 1672, h: 941, esq: 62, dir: 1652, topo: 84, chao: 820 };
const PORTA = { x: 684, y: 240, w: 224, h: 362 };
const CENTRO = { x: PORTA.x + PORTA.w / 2, y: PORTA.y + PORTA.h / 2 };
const RODA = 84;
const FUNDO = 3200; // comprimento do baú por dentro, em px da cena
const VELOCIDADE = 48; // px/s da estrada

const limita = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const trecho = (p: number, a: number, b: number) => limita((p - a) / (b - a));
const suave = (u: number) => u * u * (3 - 2 * u);

/* Liga os pontos por curvas: serra redonda, sem quinas. */
function serraSuave(pts: number[][]) {
  let d = `M0 ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [nx, ny] = pts[i + 1];
    d += `Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
  }
  return `${d}L1600 ${pts[pts.length - 1][1]}V400H0Z`;
}
const SERRA_LONGE = serraSuave([[0, 236], [110, 190], [210, 206], [330, 130], [410, 140], [500, 52], [560, 40], [610, 2], [660, 34], [715, 8], [780, 84], [860, 128], [950, 150], [1040, 120], [1130, 168], [1250, 128], [1370, 176], [1490, 150], [1600, 190]]);
const SERRA_PERTO = serraSuave([[0, 262], [150, 206], [290, 238], [430, 182], [570, 226], [700, 190], [850, 240], [1010, 200], [1180, 246], [1330, 196], [1470, 232], [1600, 204]]);

/* Carga dentro do baú: lado, profundidade, largura, altura (frações) e cor. */
const CARGA = [
  { lado: -1, z: 0.2, w: 0.27, h: 0.4, d: 420, cor: "#a97b4b" },
  { lado: -1, z: 0.36, w: 0.3, h: 0.62, d: 460, cor: "#b98a58" },
  { lado: -1, z: 0.54, w: 0.25, h: 0.48, d: 380, cor: "#2f67a8" },
  { lado: -1, z: 0.7, w: 0.3, h: 0.58, d: 520, cor: "#a97b4b" },
  { lado: 1, z: 0.16, w: 0.28, h: 0.56, d: 480, cor: "#b98a58" },
  { lado: 1, z: 0.36, w: 0.25, h: 0.36, d: 380, cor: "#8b98a3" },
  { lado: 1, z: 0.5, w: 0.3, h: 0.6, d: 500, cor: "#a97b4b" },
  { lado: 1, z: 0.72, w: 0.27, h: 0.44, d: 460, cor: "#b98a58" },
];

export type ClienteFaixa = { nome: string; logo?: string; altura?: number };

export function DoorToRoadHero({
  children,
  dentro,
  fora,
  clientes,
}: {
  /** Primeira tela: título e cotação. */
  children: ReactNode;
  /** Frase mostrada dentro do baú. */
  dentro: ReactNode;
  /** Bloco final, já na estrada. */
  fora: ReactNode;
  clientes: ClienteFaixa[];
}) {
  const runRef = useRef<HTMLElement>(null);
  const palcoRef = useRef<HTMLDivElement>(null);
  const copiaRef = useRef<HTMLDivElement>(null);
  const caminhaoRef = useRef<HTMLDivElement>(null);
  const portaRef = useRef<HTMLDivElement>(null);
  const estradaRef = useRef<HTMLDivElement>(null);
  const bauRef = useRef<HTMLDivElement>(null);
  const salaRef = useRef<HTMLDivElement>(null);
  const serraRef = useRef<HTMLDivElement>(null);
  const pistaRef = useRef<HTMLDivElement>(null);
  const dentroRef = useRef<HTMLDivElement>(null);
  const foraRef = useRef<HTMLDivElement>(null);
  const [parado, setParado] = useState(false);

  useEffect(() => {
    const run = runRef.current!, palco = palcoRef.current!, copia = copiaRef.current!;
    const caminhao = caminhaoRef.current!, porta = portaRef.current!, estrada = estradaRef.current!;
    const bau = bauRef.current!, sala = salaRef.current!, serra = serraRef.current!;
    const pista = pistaRef.current!, txtDentro = dentroRef.current!, txtFora = foraRef.current!;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");

    let g = { vw: 1, vh: 1, s0: 1, sE: 1, tx0: 0, ty0: 0 };
    let raf = 0, ultimo = 0, atual = -1, perto = true;

    const medir = () => {
      const vw = palco.clientWidth, vh = palco.clientHeight;
      const alturaEstrada = estrada.offsetHeight;
      const largo = vw >= 1024;
      // As rodas param no asfalto, logo acima da faixa com a frase dos clientes.
      const frase = estrada.querySelector<HTMLElement>(".d2r-rotulo")!;
      const chao = vh - alturaEstrada + frase.offsetTop - 5;
      let s0: number, tx0: number;
      if (largo) {
        const form = copia.querySelector("form");
        const livre = vw * 0.975 - copia.offsetLeft - (form?.offsetWidth ?? 420) - 16;
        s0 = Math.min(Math.min(vw * 0.63, livre) / (FOTO.dir - FOTO.esq), (vh * 0.6) / (FOTO.chao - FOTO.topo));
        tx0 = vw - FOTO.dir * s0 - vw * 0.025;
      } else {
        const livre = chao - (copia.offsetTop + copia.offsetHeight) - 12;
        s0 = Math.min((vw - 20) / (FOTO.dir - FOTO.esq), livre / (FOTO.chao - FOTO.topo));
        s0 = Math.max(s0, 0.15);
        tx0 = (vw - (FOTO.dir + FOTO.esq) * s0) / 2;
      }
      const sE = Math.max(vw / PORTA.w, vh / PORTA.h) * 1.1;
      g = { vw, vh, s0, sE, tx0, ty0: chao - FOTO.chao * s0 };
      // A boca da sala tem exatamente o tamanho da porta no fim do zoom.
      const rw = PORTA.w * sE, boca = PORTA.h * sE;
      const est = palco.style;
      est.setProperty("--rw", `${rw}px`);
      est.setProperty("--boca", `${boca}px`);
      est.setProperty("--rh", `${Math.min(boca, vh * 2.2)}px`);
      est.setProperty("--fundo", `${FUNDO}px`);
      est.setProperty("--giro", `${(2 * Math.PI * RODA * s0) / VELOCIDADE}s`);
      bau.style.clipPath = `inset(${(vh - boca) / 2}px ${(vw - rw) / 2}px)`;
    };

    const desenhar = (p: number) => {
      const { vw, vh, s0, sE, tx0, ty0 } = g;
      const zoom = suave(trecho(p, 0.04, 0.46));
      const s = s0 * Math.pow(sE / s0, zoom);
      const k = s / s0;
      // Aproximação reta até a porta: o centro dela caminha para o meio da tela.
      const w = (1 - 1 / k) / (1 - s0 / sE);
      const cx = (tx0 + CENTRO.x * s0) * (1 - w) + (vw / 2) * w;
      const cy = (ty0 + CENTRO.y * s0) * (1 - w) + (vh / 2) * w;
      const tx = cx - CENTRO.x * s, ty = cy - CENTRO.y * s;

      const lado = zoom >= 1 ? "hidden" : "visible";
      caminhao.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
      caminhao.style.visibility = lado;
      estrada.style.transform = `translate(${tx - tx0 * k}px, ${ty - ty0 * k - (vh - estrada.offsetHeight) * (1 - k)}px) scale(${k})`;
      estrada.style.visibility = zoom > 0.75 ? "hidden" : "visible";
      const abre = suave(trecho(p, 0.17, 0.38));
      porta.style.transform = `rotateY(${abre * 112}deg)`;

      // por dentro
      const anda = suave(trecho(p, 0.36, 0.84));
      bau.style.visibility = abre > 0 && anda < 1 ? "visible" : "hidden";
      bau.style.transform = `translate(${cx - vw / 2}px, ${cy - vh / 2}px) scale(${s / sE})`;
      sala.style.transform = `translateZ(${anda * (FUNDO + 60)}px)`;

      serra.style.transform = `scale(${1 + 0.12 * zoom + 0.1 * anda})`;
      pista.style.opacity = zoom >= 0.98 || abre > 0.02 ? String(trecho(p, 0.17, 0.2)) : "0";

      const some = suave(trecho(p, 0.02, 0.11));
      copia.style.opacity = String(1 - some);
      copia.style.transform = `translateY(${-some * 40}px)`;
      copia.style.visibility = some >= 1 ? "hidden" : "visible";

      const d = Math.min(trecho(p, 0.46, 0.49), 1 - suave(trecho(p, 0.66, 0.72)));
      txtDentro.style.setProperty("--le", String(suave(trecho(p, 0.46, 0.56))));
      txtDentro.style.opacity = String(d);
      txtDentro.style.visibility = d > 0 ? "visible" : "hidden";
      const f = trecho(p, 0.82, 0.85);
      txtFora.style.setProperty("--le", String(suave(trecho(p, 0.82, 0.93))));
      txtFora.style.opacity = String(f);
      txtFora.style.visibility = f > 0 ? "visible" : "hidden";
    };

    const quadro = (agora: number) => {
      raf = 0;
      const dt = ultimo ? Math.min(0.1, (agora - ultimo) / 1000) : 1 / 60;
      ultimo = agora;
      const r = run.getBoundingClientRect();
      const alvo = reduzido.matches ? 0 : limita(-r.top / Math.max(1, r.height - g.vh));
      if (atual < 0) atual = alvo;
      atual += (alvo - atual) * (1 - Math.exp(-dt / 0.11));
      if (Math.abs(alvo - atual) < 1e-4) atual = alvo;
      desenhar(atual);
      if (atual !== alvo) raf = requestAnimationFrame(quadro);
      else ultimo = 0;
    };
    const acorda = () => {
      if (!raf && perto) raf = requestAnimationFrame(quadro);
    };
    const refaz = () => {
      medir();
      acorda();
    };

    const ro = new ResizeObserver(refaz);
    ro.observe(palco);
    ro.observe(copia);
    const io = new IntersectionObserver(([e]) => {
      perto = e.isIntersecting;
      palco.dataset.fora = perto ? "" : "1";
      acorda();
    });
    io.observe(run);
    window.addEventListener("scroll", acorda, { passive: true });
    reduzido.addEventListener("change", acorda);
    medir();
    desenhar(0);
    palco.dataset.pronto = "1";
    acorda();
    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", acorda);
      reduzido.removeEventListener("change", acorda);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="d2r" ref={runRef} aria-label="Cotação de frete">
      <div className="d2r-palco" ref={palcoRef} data-parado={parado || undefined}>
        <div className="d2r-serra" ref={serraRef} aria-hidden="true">
          {/* Perfil do morro do Cambirela visto do continente */}
          <svg viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice">
            <path fill="#7f8fa9" d={SERRA_LONGE} />
            <path fill="#48617f" d={SERRA_PERTO} />
          </svg>
        </div>
        <div className="d2r-pista" ref={pistaRef} aria-hidden="true">
          <svg viewBox="0 0 1600 400" preserveAspectRatio="none">
            <defs><linearGradient id="d2r-campo" x2="0" y2="1"><stop stopColor="#c79f7d" /><stop offset=".22" stopColor="#6d7a63" /><stop offset="1" stopColor="#2c4238" /></linearGradient></defs>
            <rect width="1600" height="400" fill="url(#d2r-campo)" />
            <path fill="#2b3238" d="M770 0H830L1500 400H100Z" />
            <path fill="#e9eef2" d="M773 0h3L190 400H150ZM824 0h3L1450 400H1410Z" />
            <path fill="#f2c230" d="M799 8h2l1 22h-4ZM797 46h6l2 40h-10ZM793 110h14l4 70h-22ZM786 215h28l8 120h-44ZM776 375h48l3 25h-54Z" />
          </svg>
        </div>

        <div className="d2r-bau" ref={bauRef} aria-hidden="true">
          <div className="d2r-sala" ref={salaRef}>
            <i className="d2r-parede d2r-parede--e" />
            <i className="d2r-parede d2r-parede--d" />
            <i className="d2r-teto" />
            <i className="d2r-piso" />
            <i className="d2r-verga" />
            <i className="d2r-soleira" />
            {CARGA.map((c, i) => (
              <div
                key={i}
                className="d2r-caixa"
                data-lado={c.lado < 0 ? "e" : "d"}
                style={{ "--z": c.z, "--w": c.w, "--h": c.h, "--d": `${c.d}px`, "--cor": c.cor } as CSSProperties}
              >
                <i className="d2r-face" />
                <i className="d2r-flanco" />
                <i className="d2r-tampa" />
              </div>
            ))}
          </div>
        </div>

        <div className="d2r-estrada" ref={estradaRef}>
          <p className="d2r-rotulo">Empresas que confiam no nosso trabalho</p>
          <div className="d2r-faixa">
            <div className="d2r-trilho">
              {[0, 1].map((n) => (
                <ul key={n} aria-hidden={n === 1 || undefined}>
                  {clientes.map((c) => (
                    <li key={c.nome}>
                      {c.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={arquivo(c.logo)} alt={n ? "" : c.nome} style={{ "--alt": c.altura } as CSSProperties} />
                      ) : (
                        c.nome
                      )}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
          <button type="button" className="d2r-pausa" onClick={() => setParado((v) => !v)}
            aria-label={parado ? "Retomar a faixa de clientes" : "Pausar a faixa de clientes"}>
            {parado ? <Play size={16} /> : <Pause size={16} />}
          </button>
        </div>

        <div className="d2r-caminhao" ref={caminhaoRef}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={arquivo("/fotos/caminhao.webp")} width={FOTO.w} height={FOTO.h} fetchPriority="high"
            alt="Caminhão azul com baú de alumínio, visto de lado" />
          <i className="d2r-aro" style={{ left: 541, top: 690, width: 108, backgroundImage: `url(${arquivo("/fotos/aro-tras.webp")})` }} />
          <i className="d2r-aro" style={{ left: 1413, top: 687, width: 102, backgroundImage: `url(${arquivo("/fotos/aro-frente.webp")})` }} />
          <div className="d2r-vao" style={{ left: PORTA.x, top: PORTA.y, width: PORTA.w, height: PORTA.h }}>
            <div className="d2r-porta" ref={portaRef}><i /><i /></div>
          </div>
        </div>

        <div className="d2r-copia" ref={copiaRef}>{children}</div>
        <div className="d2r-dentro" ref={dentroRef}>{dentro}</div>
        <div className="d2r-fora" ref={foraRef}>{fora}</div>
      </div>
    </section>
  );
}
