"""Desenha o mapa do Brasil com os estados (malha do IBGE em origem/uf.json) e as rotas saindo de São José."""
import json, math
K = 15.6; LON0, LAT0 = -74.3, 5.6; CX = math.cos(math.radians(14))
pr = lambda lon, lat: ((lon - LON0) * K * CX, (LAT0 - lat) * K)
d = []
for f in json.load(open("origem/uf.json"))["features"]:
    g = f["geometry"]; ps = g["coordinates"]
    # o IBGE manda alguns polígonos sem o nível dos anéis
    if g["type"] == "Polygon": ps = [[ps]] if isinstance(ps[0][0], (int, float)) else [ps]
    for p in ps:
        pts = [pr(*c[:2]) for c in p[0] if c[0] < -34]   # sem as ilhas oceânicas
        if len(pts) < 8: continue
        fim, saida = None, []
        for x, y in pts:
            q = (round(x, 1), round(y, 1))
            if fim is None or abs(q[0] - fim[0]) + abs(q[1] - fim[1]) > .9: saida.append(q); fim = q
        if len(saida) > 3: d.append("M" + "L".join(f"{x:g} {y:g}" for x, y in saida) + "Z")
W, H = round(40.2 * K * CX), round(39.8 * K)
open("public/mapa-brasil.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><path fill="#17447a" stroke="#0b2444" stroke-width="1.6" stroke-linejoin="round" d="{"".join(d)}"/></svg>')
CAP = [("Porto Alegre", -51.23, -30.03, "e"), ("Curitiba", -49.27, -25.43, ""), ("São Paulo", -46.63, -23.55, "e"), ("Rio de Janeiro", -43.2, -22.91, ""), ("Belo Horizonte", -43.94, -19.92, ""), ("Vitória", -40.34, -20.32, "d"), ("Campo Grande", -54.65, -20.44, ""),
       ("Goiânia", -49.25, -16.68, ""), ("Brasília", -47.93, -15.78, "d"), ("Cuiabá", -56.1, -15.6, "e"), ("Salvador", -38.5, -12.97, "d"), ("Aracaju", -37.07, -10.91, ""), ("Maceió", -35.74, -9.67, ""), ("Recife", -34.95, -8.05, "e"), ("João Pessoa", -34.9, -7.12, ""), ("Natal", -35.2, -5.79, ""),
       ("Fortaleza", -38.54, -3.73, "c"), ("Teresina", -42.8, -5.09, ""), ("São Luís", -44.3, -2.53, ""), ("Palmas", -48.33, -10.18, ""), ("Belém", -48.5, -1.46, "c"), ("Macapá", -51.07, .03, ""), ("Manaus", -60.02, -3.1, "e"), ("Boa Vista", -60.67, 2.82, ""), ("Porto Velho", -63.9, -8.76, ""), ("Rio Branco", -67.81, -9.97, "")]
ox, oy = pr(-48.63, -27.6); out = []
for n, lo, la, rot in CAP:
    x, y = pr(lo, la); dist = math.hypot(x - ox, y - oy); lado = 1 if x >= ox else -1
    mx, my = (ox + x) / 2, (oy + y) / 2; k = .16 * lado          # a curva abre para fora, como um leque
    cx, cy = mx - (y - oy) * k, my + (x - ox) * k
    out.append({"nome": n, "x": round(x, 1), "y": round(y, 1), "rota": f"M{ox:.1f} {oy:.1f}Q{cx:.1f} {cy:.1f} {x:.1f} {y:.1f}", "ordem": round(dist / 60, 2), "rotulo": rot})
open("data/mapa.ts", "w", encoding="utf-8").write("/** Gerado por scripts/mapa.py: capitais e rotas no mesmo desenho de public/mapa-brasil.svg. */\n" +
    f"export const quadro = {{ mapa: {W}, largura: {W + 36}, altura: {H}, origem: {{ x: {ox:.1f}, y: {oy:.1f} }} }};\n\nexport const capitais: {{ nome: string; x: number; y: number; rota: string; ordem: number; rotulo: string }}[] = [\n" +
    "".join(f"  {json.dumps(o, ensure_ascii=False)},\n" for o in out) + "];\n")
print(W, H, ox, oy)
