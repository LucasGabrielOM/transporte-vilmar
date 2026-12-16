/** Pasta em que o site está publicado ("/transporte-vilmar" no GitHub Pages; vazio em domínio próprio e no teste). */
export const base = process.env.NEXT_PUBLIC_BASE ?? "";

/** Endereço de um arquivo de public/, já com a pasta do site. */
export const arquivo = (caminho: string) => base + caminho;
