# Site da Transporte Vilmar

Next.js, TypeScript e Tailwind (estrutura shadcn). Site estático, sem servidor.

- `npm run dev -- -p 3210`: abre para teste em http://localhost:3210
- `npm run build`: gera a pasta `out/`, pronta para qualquer hospedagem
- `npm run publicar`: monta e coloca no ar em https://lucasgabrielom.github.io/transporte-vilmar (branch `gh-pages`)

## Onde mexer

- `data/empresa.ts`: telefone, endereço, capacidade da plataforma, clientes e logos (arquivos em `public/logos/`)
- `lib/cotacao.ts`: tipos de carga e texto que chega no WhatsApp
- `app/page.tsx`: textos das seções
- `components/ui/door-to-road-hero.tsx`: abertura animada
- `scripts/fotos.py`: refaz as fotos a partir de `origem/` (recorte, tratamento e logos dos clientes)
- `scripts/marca.py`: desenha a logo (`public/logo.svg` e `public/logo-branca.svg`)
- `scripts/mapa.py`: redesenha o mapa das rotas (`public/mapa-brasil.svg` e `data/mapa.ts`)
- `scripts/cidades.mjs`: atualiza a lista de cidades do IBGE
