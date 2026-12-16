"use client";

import { useEffect, useState } from "react";
import { Camera, Check, Copy, Share2, X } from "lucide-react";

const MAXIMO = 8;

function Miniatura({ foto, alt, className }: { foto: File; alt: string; className: string }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const u = URL.createObjectURL(foto);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a URL só existe no navegador e precisa ser liberada
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [foto]);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} className={className} />;
}

export function EscolherFotos({ fotos, aoMudar }: { fotos: File[]; aoMudar: (f: File[]) => void }) {
  return (
    <div>
      <p className="rotulo">Fotos da carga <span className="font-normal text-tinta-suave">(se quiser)</span></p>
      <div className="flex flex-wrap gap-3">
        {fotos.map((f, i) => (
          <div key={`${f.name}-${f.lastModified}-${i}`} className="relative">
            <Miniatura foto={f} alt={`Foto ${i + 1} da carga`} className="size-24 rounded-md object-cover" />
            <button type="button" aria-label={`Tirar a foto ${i + 1}`}
              onClick={() => aoMudar(fotos.filter((_, j) => j !== i))}
              className="absolute -right-2 -top-2 grid size-8 place-items-center rounded-full bg-tinta text-white"><X size={16} /></button>
          </div>
        ))}
        {fotos.length < MAXIMO && (
          <label className="relative grid size-24 cursor-pointer place-items-center rounded-md border-2 border-dashed border-[#8796a4] text-center text-sm font-semibold text-cabine focus-within:outline-3 focus-within:outline-cabine hover:bg-nevoa">
            <span><Camera className="mx-auto mb-1" size={24} aria-hidden />Adicionar</span>
            <input type="file" accept="image/*" multiple className="sr-only"
              onChange={(e) => {
                const novas = [...(e.target.files ?? [])].filter((f) => f.type.startsWith("image/"));
                aoMudar([...fotos, ...novas].slice(0, MAXIMO));
                e.target.value = "";
              }} />
          </label>
        )}
      </div>
    </div>
  );
}

async function emPng(foto: File) {
  const img = await createImageBitmap(foto);
  const escala = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * escala);
  c.height = Math.round(img.height * escala);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return new Promise<Blob>((ok, falha) =>
    c.toBlob((b) => (b ? ok(b) : falha(new Error("imagem inválida"))), "image/png"));
}

/** O link do WhatsApp só leva texto, então aqui a pessoa manda as fotos na mesma conversa. */
export function EnviarFotos({ fotos }: { fotos: File[] }) {
  const [copiada, setCopiada] = useState(-1);
  const [erro, setErro] = useState("");
  const [podeDividir] = useState(() =>
    matchMedia("(pointer: coarse)").matches && !!navigator.canShare?.({ files: fotos }));

  async function copiar(i: number) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": emPng(fotos[i]) })]);
      setCopiada(i);
      setErro("");
    } catch {
      setErro("Não deu para copiar. Anexe as fotos pelo clipe do WhatsApp.");
    }
  }

  return (
    <div className="rounded-lg bg-nevoa p-5">
      <h3 className="text-lg font-bold">Agora mande as fotos</h3>
      {podeDividir ? (
        <>
          <p className="mt-1 text-tinta-suave">Toque no botão, escolha o WhatsApp e a conversa com a Transporte Vilmar.</p>
          <button type="button" className="botao mt-4 w-full"
            onClick={() => navigator.share({ files: fotos }).catch((e) => {
              if (e.name !== "AbortError") setErro("Não deu para compartilhar. Anexe as fotos pelo clipe do WhatsApp.");
            })}>
            <Share2 size={20} aria-hidden /> Enviar {fotos.length === 1 ? "a foto" : `as ${fotos.length} fotos`}
          </button>
        </>
      ) : (
        <p className="mt-1 text-tinta-suave">Copie cada foto e cole na conversa com Ctrl+V, ou anexe pelo clipe do WhatsApp.</p>
      )}
      <ul className="mt-4 flex flex-wrap gap-3">
        {fotos.map((f, i) => (
          <li key={`${f.name}-${f.lastModified}-${i}`} className="w-28">
            <Miniatura foto={f} alt={`Foto ${i + 1} da carga`} className="h-24 w-full rounded-md object-cover" />
            {!podeDividir && (
              <button type="button" onClick={() => void copiar(i)}
                className="mt-1 flex min-h-11 w-full items-center justify-center gap-1.5 text-sm font-bold text-cabine">
                {copiada === i ? <><Check size={16} aria-hidden /> Copiada</> : <><Copy size={16} aria-hidden /> Copiar foto</>}
              </button>
            )}
          </li>
        ))}
      </ul>
      {erro && <p role="status" className="mt-2 font-semibold text-refletivo">{erro}</p>}
    </div>
  );
}
