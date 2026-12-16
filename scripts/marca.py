"""Desenha a logo da Transporte Vilmar (SVG em curvas) a partir da Archivo. O V é uma estrada: duas bordas e a faixa amarela."""
import math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from svgpathtools import parse_path

SK = math.tan(math.radians(10))
AZUL, AMARELO = "#0b57a8", "#f7c21e"

def texto(arq, s, altura, x, base, espaco=0.0, largura=None):
    f = TTFont(arq); gs = f.getGlyphSet(); cm = f.getBestCmap(); cap = f["OS/2"].sCapHeight; e = altura / cap
    def larg(esp): return sum(gs[cm[ord(c)]].width * e + esp for c in s) - esp
    if largura: espaco = (largura - larg(0)) / (len(s) - 1)
    p = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip(".")); cx = x
    for c in s:
        g = gs[cm[ord(c)]]
        # inclina em torno da base do conjunto (y cresce para baixo)
        g.draw(TransformPen(p, (e, 0, SK * e, -e, cx + SK * (ALT - base), base)))
        cx += g.width * e + espaco
    return p.getCommands(), cx - espaco

ALT = 136  # altura total; "TRANSPORTE" em cima, "VILMAR" embaixo
DY = 36
def q(pts): return "M" + "L".join(f"{x + SK * (ALT - y - DY):.2f} {y + DY:.2f}" for x, y in pts) + "Z"
V = q([(-6, 0), (29, 0), (61, 70), (93, 0), (128, 0), (79, 100), (43, 100)])
FAIXA = q([(53.5, 0), (68.5, 0), (67.3, 13), (54.7, 13)]) + q([(55.5, 21), (66.5, 21), (65.4, 33), (56.6, 33)]) + q([(57.3, 41), (64.7, 41), (63.8, 50), (58.2, 50)])
nome, fim = texto("origem/fontes/archivo900.ttf", "ILMAR", 100, 127, 100 + DY, 1.5)
# as duas palavras começam e terminam na mesma vertical, e o desenho encosta na margem (sem sobra em volta)
esq, dir_ = parse_path(V + nome).bbox()[:2]
x, larg = -5.0, fim - 4
for _ in range(4):
    sub, _f = texto("origem/fontes/archivo600.ttf", "TRANSPORTE", 25, x, 25, largura=larg)
    a, b = parse_path(sub).bbox()[:2]; larg += (dir_ - esq) - (b - a); x += esq - a
W = dir_ - esq
def svg(cor, faixa, vb, corpo): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><path fill="{cor}" d="{corpo}"/><path fill="{faixa}" d="{FAIXA}"/></svg>'
vb = f"{esq:.1f} 0 {W:.1f} {ALT}"
open("public/logo.svg", "w").write(svg(AZUL, AMARELO, vb, V + nome + sub))
open("public/logo-branca.svg", "w").write(svg("#ffffff", AMARELO, vb, V + nome + sub))
m = f'<g transform="translate(10 1) scale(.74)"><path fill="#fff" d="{V}"/><path fill="{AMARELO}" d="{FAIXA}"/></g>'
open("app/icon.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="22" fill="{AZUL}"/>{m}</svg>')
# o mesmo desenho para o cabeçalho, sem precisar carregar arquivo
open("components/logo.tsx", "w", encoding="utf-8").write(f'''/* Gerado por scripts/marca.py */
export function Logo({{ className, titulo = "Transporte Vilmar" }}: {{ className?: string; titulo?: string }}) {{
  return (
    <svg viewBox="{vb}" className={{className}} role="img" aria-label={{titulo}}>
      <path fill="currentColor" d="{V + nome + sub}" />
      <path fill="{AMARELO}" d="{FAIXA}" />
    </svg>
  );
}}
''')
print(W, ALT)
