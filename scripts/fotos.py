"""Prepara as fotos do site a partir de origem/: recorte, tratamento de estúdio, placa e telefone de terceiros cobertos."""
import cv2, numpy as np
from PIL import Image

def salvar(rgb, a, nome, q=90):
    Image.fromarray(np.dstack([rgb, a * 255]).clip(0, 255).astype(np.uint8)).save(f"public/fotos/{nome}.webp", quality=q, method=6)

def curva(rgb, contraste=1.12, sat=1.1, ganho=1.0):
    x = np.clip(rgb * ganho / 255, 0, 1)
    x = np.clip((x - .5) * contraste + .5, 0, 1)
    y = x.mean(2, keepdims=True)
    return np.clip(y + (x - y) * sat, 0, 1) * 255

# ------------------------------------------------------------------ lateral
def lateral():
    im = cv2.imread("origem/1.jpg"); h, w = im.shape[:2]; mn = im.min(2)
    clara = cv2.morphologyEx((mn > 232).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    _, rot = cv2.connectedComponents(clara, connectivity=4)
    borda = set(rot[0]) | set(rot[-1]) | set(rot[:, 0]) | set(rot[:, -1]); borda.discard(0)
    fundo = np.isin(rot, list(borda))
    _, rot, st, _ = cv2.connectedComponentsWithStats((~fundo).astype(np.uint8), connectivity=8)
    corpo = (rot == 1 + st[1:, 4].argmax()).astype(np.uint8)
    corpo[:840] = cv2.morphologyEx(corpo, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))[:840]
    a = np.clip((cv2.GaussianBlur(corpo.astype(np.float32), (0, 0), .8) - .35) / .6, 0, 1)
    rgb = im[:, :, ::-1].astype(np.float32)
    yy, xx = np.mgrid[:h, :w]
    rodas = np.zeros((h, w), bool)
    for cx, cy, rx, ry in [(593, 743, 85, 87), (1451, 735, 83, 81)]:
        rodas |= ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1
    sat = im.max(2).astype(int) - mn
    # vãos brancos sob o chassi (as longarinas claras e plaquetas ficam de fora)
    _, rv, sv, _ = cv2.connectedComponentsWithStats(((mn > 222) & (yy > 640)).astype(np.uint8), connectivity=4)
    vao = np.isin(rv, [i for i in range(1, len(sv)) if sv[i, 4] > 60])
    for x0, y0, x1, y1 in [(262, 684, 452, 722), (724, 680, 1316, 713), (1185, 645, 1242, 682), (172, 702, 218, 730)]: vao[y0:y1, x0:x1] = False
    livre = (~rodas) & (yy > 640) & (sat < 26) & ((yy > 752) | fundo | (vao & (xx < 1380)))
    a = np.where(livre, np.clip((1 - mn / 255. - .015) * 1.02, 0, 1), np.where(rodas, 1, np.where(yy > 752, 0, a)))
    a[388:436, 1590:1611][mn[388:436, 1590:1611] > 205] = 0   # vão do retrovisor
    halo = (a > 0) & (a < .98) & ~livre
    chapa = rgb[128:590, 205:670].copy()
    # chapa do baú mais limpa: menos aspereza, mesma luz
    bau = np.zeros((h, w), np.float32); cv2.fillPoly(bau, [np.int32([[92, 122], [1362, 140], [1362, 600], [92, 600]])], 1)
    liso = cv2.bilateralFilter(rgb, 9, 26, 5)
    grad = np.linspace(1.07, .93, h)[:, None, None]
    b3 = cv2.GaussianBlur(bau, (0, 0), 2)[..., None]
    cinza = liso.mean(2, keepdims=True)
    limpo = (cinza * np.array([.985, .995, 1.02])) * grad
    vermelho = cv2.GaussianBlur((sat > 45).astype(np.float32), (0, 0), 1)[..., None]
    rgb = rgb * (1 - b3) + (limpo * (1 - vermelho) + rgb * vermelho) * b3
    rgb = curva(rgb, 1.06, 1.08)
    rgb[livre] = 8; rgb[halo] *= .72
    X0, Y0, X1, Y1 = 684, 240, 908, 602
    Image.fromarray(rgb[Y0:Y1, X0:X1].clip(0, 255).astype(np.uint8)).save("public/fotos/porta.webp", quality=90)
    furo = a.copy(); furo[Y0:Y1, X0:X1] = 0
    salvar(rgb, furo, "caminhao"); salvar(rgb, a, "caminhao-inteiro")
    for nome, cx, cy, r in [("aro-tras", 595, 744, 54), ("aro-frente", 1464, 738, 51)]:
        y, x = np.mgrid[:2 * r, :2 * r]; d = np.hypot(x - r + .5, y - r + .5)
        salvar(rgb[cy - r:cy + r, cx - r:cx + r], np.clip(r - d, 0, 1), nome)
    Image.fromarray(chapa.astype(np.uint8)).save("public/fotos/chapa.webp", quality=80)

# ------------------------------------------------------------------ recorte das fotos do pátio
def recortar(im, fora, furos=(), folga=3):
    h, w = im.shape[:2]; m = np.zeros((h, w), np.uint8)
    for p in fora: cv2.fillPoly(m, [np.int32(p)], 1)
    for p in furos: cv2.fillPoly(m, [np.int32(p)], 0)
    k = np.ones((2 * folga + 1,) * 2, np.uint8)
    gc = np.where(m, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
    gc[cv2.erode(m, k) == 1] = cv2.GC_FGD; gc[cv2.dilate(m, k) == 0] = cv2.GC_BGD
    cv2.grabCut(im, gc, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK)
    g = ((gc == 1) | (gc == 3)).astype(np.float32)
    # o contorno desenhado manda; o grabCut só acerta o pixel da borda
    return np.clip((cv2.GaussianBlur(.5 * g + .5 * m, (0, 0), 1.0) - .42) / .4, 0, 1)

def estudio(rgb, a, chao, nome, corte, contraste, sat, ganho, topo=1.0):
    S = 2
    liso = cv2.bilateralFilter(rgb.astype(np.float32), 7, 16, 3)
    g = cv2.resize(liso, None, fx=S, fy=S, interpolation=cv2.INTER_LANCZOS4)
    g = np.clip(g + .85 * (g - cv2.GaussianBlur(g, (0, 0), 1.8)), 0, 255)
    # luz local: abre as sombras e dá volume
    lab = cv2.cvtColor((g / 255).astype(np.float32), cv2.COLOR_RGB2LAB)
    l8 = (lab[..., 0] * 2.55).clip(0, 255).astype(np.uint8)
    cl = cv2.createCLAHE(1.8, (6, 6)).apply(l8).astype(np.float32) / 2.55
    lab[..., 0] = lab[..., 0] * .5 + cl * .5
    g = curva(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB) * 255, contraste, sat, ganho)
    A = cv2.resize(a, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC).clip(0, 1)
    H, W = A.shape; extra = 90
    A = np.pad(A, ((0, extra), (0, 0))); g = np.pad(g, ((0, extra), (0, 0), (0, 0)))
    som = np.zeros_like(A)
    for pts, forte, bl in chao:
        c = np.zeros_like(A); cv2.fillPoly(c, [np.int32(np.array(pts) * S)], forte); som = np.maximum(som, cv2.GaussianBlur(c, (0, 0), bl))
    al = A + som * (1 - A)
    rgb = g * (A / np.maximum(al, 1e-4))[..., None]
    x0, y0, x1, y1 = [v * S for v in corte]
    salvar(rgb[y0:y1, x0:x1], al[y0:y1, x0:x1], nome, 86)

def placa(rgb, pts):
    """Cobre a placa com uma placa lisa da mesma cor, sem número."""
    S = 8; h, w = rgb.shape[:2]; x0, y0 = [int(min(v)) - 4 for v in zip(*pts)]; x1, y1 = [int(max(v)) + 5 for v in zip(*pts)]
    p = (np.array(pts) - (x0, y0)) * S; c = p.mean(0); m = np.zeros(((y1 - y0) * S, (x1 - x0) * S), np.float32)
    r = 2.2 * S; dentro = c + (p - c) * (1 - r / np.abs(p - c)); cv2.fillPoly(m, [np.int32(dentro)], 1)
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(2 * r) + 1,) * 2))
    borda = m - cv2.erode(m, np.ones((int(1.6 * S),) * 2)); luz = np.linspace(1.08, .9, m.shape[0])[:, None]
    cor = np.array([122., 44, 52]) * (luz * (1 - .28 * borda))[..., None]
    t = (x1 - x0, y1 - y0); m, cor = cv2.resize(m, t, interpolation=cv2.INTER_AREA)[..., None], cv2.resize(cor, t, interpolation=cv2.INTER_AREA)
    rgb[y0:y1, x0:x1] = rgb[y0:y1, x0:x1] * (1 - m) + cor * m

def traseira():
    im = cv2.imread("origem/3.jpg"); rgb = im[:, :, ::-1].astype(np.float32)
    fora = [[(205, 211), (222, 209), (718, 327), (722, 335), (721, 405), (726, 406), (726, 430), (716, 430), (710, 535), (717, 542), (716, 567), (722, 568), (722, 577), (716, 577), (716, 637), (706, 862), (714, 905), (694, 912), (694, 942), (685, 955), (686, 965), (694, 966), (694, 988), (626, 996), (626, 1035), (682, 1033), (682, 1058), (602, 1064), (562, 1046), (561, 1060), (322, 1077), (305, 1066), (277, 1060), (277, 1082), (167, 1089), (167, 1057), (200, 1053), (164, 1042), (137, 1034), (128, 1055), (112, 1055), (102, 1012), (102, 950), (110, 925), (90, 925), (88, 936), (70, 940), (60, 930), (57, 878), (55, 840), (64, 553)],
            [(37, 728), (50, 722), (59, 724), (59, 782), (50, 783), (34, 766)]]
    a = recortar(im, fora)
    tel = np.zeros(im.shape[:2], np.uint8); tel[809:829, 418:536] = (cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)[809:829, 418:536] < 150) * 255
    rgb = cv2.inpaint(im, cv2.dilate(tel, np.ones((5, 5), np.uint8)), 4, cv2.INPAINT_TELEA)[:, :, ::-1].astype(np.float32)  # telefone do fabricante
    placa(rgb, [(407, 998), (494.5, 995.5), (496, 1028), (409.5, 1031)])
    estudio(rgb, a, [([(70, 935), (112, 1056), (300, 1084), (640, 1070), (720, 1000)], .62, 34), ([(108, 1046), (132, 1046), (136, 1062), (110, 1062)], .95, 9)],
            "plataforma", (20, 190, 760, 1140), 1.16, 1.22, 1.1)

def frente():
    im = cv2.imread("origem/4.jpg"); rgb = im[:, :, ::-1].astype(np.float32)
    fora = [[(18, 516), (72, 534), (194, 350), (205, 347), (572, 432), (575, 435), (567, 540), (571, 575), (575, 607), (594, 612), (600, 627), (622, 636), (638, 646), (647, 671), (643, 680), (684, 680), (689, 705), (700, 707), (700, 778), (682, 779), (679, 800), (673, 806), (675, 823), (684, 857), (685, 870), (682, 905), (672, 910), (668, 935), (673, 950), (672, 990), (656, 1010), (583, 1020), (580, 1040), (572, 1058), (548, 1066), (518, 1060), (502, 1042), (498, 1029), (268, 1029), (263, 1026), (262, 1047), (250, 1076), (232, 1086), (210, 1083), (199, 1060), (194, 1000), (192, 970), (186, 960), (182, 925), (165, 912), (150, 930), (108, 884), (107, 921), (85, 924), (78, 900), (78, 850), (52, 840), (51, 830), (62, 829), (64, 817), (100, 813), (3, 820), (2, 812), (14, 530)]]
    furos = [[(652, 689), (680, 689), (683, 704), (667, 706), (663, 712), (663, 770)], [(674, 782), (677, 782), (675, 796), (672, 792)]]
    PLACA = [(460.5, 1004.5), (544, 1001.5), (543, 1032.5), (460, 1036.5)]; fora.append(PLACA)
    a = recortar(im, fora, furos)
    # ferrugem da travessa de cima: cinza uniforme na direção da peça
    faixa = np.zeros(im.shape[:2], np.float32); cv2.fillPoly(faixa, [np.int32([(207, 349), (573, 433), (569, 452), (206, 379)])], 1)
    faixa = cv2.GaussianBlur(faixa, (0, 0), 1.5)[..., None]
    k = np.zeros((61, 61), np.float32); cv2.line(k, (0, 30 - 7), (60, 30 + 7), 1, 1); k /= k.sum()
    r = cv2.filter2D(rgb, -1, k).mean(2, keepdims=True) * np.array([.98, 1, 1.03]) * 1.08
    rgb = rgb * (1 - faixa) + r * faixa
    # baú de dentro do quadro: menos amarelo
    frio = np.zeros(im.shape[:2], np.float32); cv2.fillPoly(frio, [np.int32([(205, 379), (569, 452), (567, 540), (400, 475), (230, 455), (218, 620), (190, 860), (168, 870)])], 1)
    frio = cv2.GaussianBlur(frio, (0, 0), 3)[..., None]
    rgb = rgb * (1 - frio) + (rgb.mean(2, keepdims=True) * np.array([.99, 1, 1.02]) * 1.05) * frio
    placa(rgb, PLACA)
    estudio(rgb, a, [([(80, 915), (205, 1084), (560, 1068), (672, 985), (640, 930)], .62, 34), ([(200, 1070), (252, 1070), (246, 1092), (206, 1092)], .95, 9), ([(505, 1052), (576, 1048), (570, 1072), (515, 1072)], .95, 9), ([(80, 914), (108, 912), (108, 928), (82, 928)], .9, 7)],
            "frente", (0, 335, 720, 1140), 1.16, 1.3, 1.1)

# ------------------------------------------------------------------ logos dos clientes em branco, para a estrada
def logos():
    import os; os.makedirs("public/logos", exist_ok=True)
    for n in ("allgym", "ativa", "ciclo", "pratique", "soma", "fort", "fitnessone", "sesc", "transville", "translovato", "atual", "fdj", "brax", "sicoob", "eletrobras"):
        c = {"fort": "origem/logos/fort-b.webp", "fitnessone": "origem/logos/fitnessone-logo-footer.png"}.get(n) or f"origem/logos/{n}.png"
        if n == "brax":  # veio dentro de uma foto: amplia e separa o claro do fundo
            b = Image.open("origem/logos/brax-foto.jpg").convert("RGB").crop((172, 147, 254, 174)); b = np.asarray(b.resize((b.width * 5, b.height * 5), 3)).astype(np.float32).max(2)
            Image.fromarray(np.dstack([np.full(b.shape + (3,), 255.), np.clip((b - 120) / 60, 0, 1) * 255]).astype(np.uint8)).save("origem/logos/brax.png")
        try: i = np.asarray(Image.open(c).convert("RGBA")).astype(np.float32)
        except Exception: print("sem logo:", n); continue
        al = i[..., 3] / 255; cor = i[..., :3]
        if n in ("ativa", "fort", "fdj"):  # texto branco sobre cor vira vazado
            al = al * np.clip((255 - cor.min(2)) / 200, 0, 1)
        if n == "transville":  # sem o brilho em volta; o símbolo vermelho fica mais claro que o nome
            verm = np.clip((cor[..., 0] - cor[..., 1]) / 120, 0, 1); esc = np.clip((150 - cor.max(2)) / 90, 0, 1)
            al = al * np.maximum(verm * .5, esc)
        if n == "sesc": al[:, int(al.shape[1] * .56):] = 0  # só a marca do Sesc, sem Fecomércio e Senac
        if n == "soma": al = al * np.clip(cor.max(2) / 255, .5, 1)
        o = Image.fromarray(np.dstack([np.full(cor.shape, 255.), al * 255]).astype(np.uint8)); o = o.crop(o.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox())
        o.thumbnail((440, 130)); o.save(f"public/logos/{n}.webp", lossless=True); print(n, o.size)

def cargas():
    """Fotos de fretes reais: mesmo corte (acima da placa) e mesma luz."""
    for n, cx, nome, ganho, cont in ((5, (170, 440, 1445, 1800), "carga-caixas", 1.0, 1.3), (6, (0, 8, 600, 648), "carga-maquinas", .98, 1.12), (7, (0, 330, 1125, 1530), "carga-paletes", 1.08, 1.1)):
        im = Image.open(f"origem/{n}.webp").convert("RGB").crop(cx).resize((900, 960), Image.LANCZOS)
        g = np.asarray(im).astype(np.float32); lab = cv2.cvtColor(g / 255, cv2.COLOR_RGB2LAB)
        l8 = (lab[..., 0] * 2.55).clip(0, 255).astype(np.uint8); cl = cv2.createCLAHE(2.0, (5, 5)).apply(l8).astype(np.float32) / 2.55
        lab[..., 0] = lab[..., 0] * .55 + cl * .45; g = curva(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB) * 255, cont, 1.1, ganho)
        g = np.clip(g + .5 * (g - cv2.GaussianBlur(g, (0, 0), 1.6)), 0, 255)
        Image.fromarray(g.astype(np.uint8)).save(f"public/fotos/{nome}.webp", quality=80, method=6)

def mini():
    """O caminhão inteiro, pequeno, para a estrada dos 3 passos."""
    c = Image.open("public/fotos/caminhao-inteiro.webp"); c = c.crop(c.getchannel("A").point(lambda v: 255 * (v > 120)).getbbox()); c.thumbnail((520, 520)); c.save("public/fotos/caminhao-mini.webp", quality=84); print("mini", c.size)

lateral(); traseira(); frente(); logos(); cargas(); mini()
f = Image.new("RGB", (1900, 1900), (23, 58, 102)); c = Image.open("public/fotos/caminhao-inteiro.webp"); f.paste(c, (0, 0), c)
for i, n in enumerate(("plataforma", "frente")):
    c = Image.open(f"public/fotos/{n}.webp"); c.thumbnail((740, 950)); f.paste(c, (i * 760, 930), c)
import glob
for i, n in enumerate(sorted(glob.glob("public/logos/*.webp"))):
    c = Image.open(n); c.thumbnail((170, 120)); f.paste(c, (1530 + i % 2 * 185, 950 + i // 2 * 140), c)
f.save("origem/conferencia.jpg", quality=92)
c.close(); import os; os.remove("public/fotos/caminhao-inteiro.webp")  # só serve para a conferência
