"""Ilustrações do site, renderizadas com Blender/Cycles.
Uso: python arte/cenas.py <cena|todas> [amostras] [escala%]   (requer: pip install bpy pillow)
São modelos genéricos de estudo. Não reproduzem obra, produto nem oficina da empresa."""
import bpy, math, os, random, sys
from mathutils import Vector
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = os.environ.get("ARTE_TMP", "/tmp")
AZUL, BRASA = (0.006, 0.036, 0.275, 1), (1.0, 0.145, 0.024, 1)

def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(nome, cor, metal=0.0, rug=0.5, ruido=0.0, escala=8.0, estica=(1, 1, 1), relevo=0.0, tipo="noise", coord="Object"):
    m = bpy.data.materials.get(nome)
    if m: return m
    m = bpy.data.materials.new(nome); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor[:3], 1); b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rug
    if ruido or relevo:
        tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = estica
        t = n.new("ShaderNodeTexNoise" if tipo == "noise" else "ShaderNodeTexVoronoi"); t.inputs["Scale"].default_value = escala
        if tipo == "noise": t.inputs["Detail"].default_value = 6
        l.new(tc.outputs[coord], mp.inputs[0]); l.new(mp.outputs[0], t.inputs["Vector"])
        fonte = t.outputs[0] if tipo == "noise" else t.outputs["Color"]
        r = n.new("ShaderNodeMapRange"); l.new(fonte, r.inputs[0])
        r.inputs[3].default_value = max(0.03, rug - ruido); r.inputs[4].default_value = rug + ruido
        l.new(r.outputs[0], b.inputs["Roughness"])
        if relevo:
            bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = relevo; bp.inputs["Distance"].default_value = 0.01
            l.new(fonte, bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"])
    return m

def galv(): return mat("galv", (0.60, 0.64, 0.69), 1, 0.36, 0.10, 22, tipo="voronoi")
def inox(eixo=(1, 60, 60)): return mat("inox" + str(eixo), (0.70, 0.71, 0.72), 1, 0.23, 0.09, 6, estica=eixo, relevo=0.05)
def ferro(): return mat("ferro", (0.055, 0.062, 0.075), 0.85, 0.42, 0.12, 9)
def azul(): return mat("azul", AZUL, 0.0, 0.34, 0.06, 14)
def concreto(r=0.42): return mat("conc", (0.10, 0.105, 0.115), 0, r, 0.20, 1.1, relevo=0.10)
def luz_mat(cor, forca):
    m = bpy.data.materials.new("luz"); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Emission Color"].default_value = cor; b.inputs["Emission Strength"].default_value = forca
    return m

def caixa(c, d, m, chanfro=0.006, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=rot); o = bpy.context.object
    o.scale = d; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(m)
    if chanfro:
        b = o.modifiers.new("b", "BEVEL"); b.width = min(chanfro, min(d) * 0.3); b.segments = 3
        bpy.ops.object.shade_smooth()
        w = o.modifiers.new("w", "WEIGHTED_NORMAL"); w.keep_sharp = True
    return o

def tubo(p1, p2, r, m, oco=False):
    p1, p2 = Vector(p1), Vector(p2); v = p2 - p1
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=v.length, location=(p1 + p2) / 2, vertices=40, end_fill_type="NOTHING" if oco else "NGON")
    o = bpy.context.object; o.rotation_mode = "QUATERNION"; o.rotation_quaternion = v.to_track_quat("Z", "Y"); o.data.materials.append(m)
    if oco:
        s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = r * 0.12
    bpy.ops.object.shade_smooth_by_angle(angle=0.6); return o

def barra(p1, p2, w, h, m):
    """Perfil retangular entre dois pontos."""
    p1, p2 = Vector(p1), Vector(p2); v = p2 - p1
    o = caixa((0, 0, 0), (w, h, v.length), m); o.location = (p1 + p2) / 2; o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = v.to_track_quat("Z", "Y"); return o

def curva(pts, r, m, bisel=0.5):
    c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 10; c.use_fill_caps = True
    s = c.splines.new("POLY"); s.points.add(len(pts) - 1)
    for i, p in enumerate(pts): s.points[i].co = (*p, 1)
    o = bpy.data.objects.new("c", c); bpy.context.collection.objects.link(o); c.materials.append(m)
    s.use_smooth = True; return o

def area(loc, alvo, tam, w, cor=(1, 1, 1), tam_y=None):
    d = bpy.data.lights.new("a", "AREA"); d.energy = w; d.color = cor; d.size = tam
    if tam_y: d.shape = "RECTANGLE"; d.size_y = tam_y
    o = bpy.data.objects.new("a", d); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(alvo) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o

def ponto(loc, w, cor, r=0.05):
    d = bpy.data.lights.new("p", "POINT"); d.energy = w; d.color = cor; d.shadow_soft_size = r
    o = bpy.data.objects.new("p", d); bpy.context.collection.objects.link(o); o.location = loc

def mundo(cor, f=1.0):
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True
    b = w.node_tree.nodes["Background"]; b.inputs[0].default_value = (*cor, 1); b.inputs[1].default_value = f

def camera(loc, alvo, lente, fstop=None, foco=None):
    d = bpy.data.cameras.new("c"); d.lens = lente; o = bpy.data.objects.new("c", d); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(alvo) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    if fstop: d.dof.use_dof = True; d.dof.aperture_fstop = fstop; d.dof.focus_distance = foco or (Vector(alvo) - Vector(loc)).length
    bpy.context.scene.camera = o

def lona(m, prof=5, alt=6, larg=16):
    """Fundo infinito de estúdio."""
    vs, fs = [], []; perfil = [(-9, 0)] + [(prof - 1.6 + 1.6 * math.sin(a), 1.6 - 1.6 * math.cos(a)) for a in [i * math.pi / 24 for i in range(13)]] + [(prof, alt)]
    for y, z in perfil: vs += [(-larg, y, z), (larg, y, z)]
    for i in range(len(perfil) - 1): fs.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    me = bpy.data.meshes.new("l"); me.from_pydata(vs, [], fs); o = bpy.data.objects.new("l", me); bpy.context.collection.objects.link(o)
    me.materials.append(m); [setattr(p, "use_smooth", True) for p in me.polygons]

def porta(W, H, z0, y, mascara=None, passo=0.2, enrolada=0.0):
    """Cortina meia-cana; UV cobre a porta inteira para receber o letreiro."""
    m = galv().copy(); n, l = m.node_tree.nodes, m.node_tree.links; b = n["Principled BSDF"]
    if mascara:
        img = n.new("ShaderNodeTexImage"); img.image = bpy.data.images.load(f"{RAIZ}/public/img/{mascara}.webp"); img.image.colorspace_settings.name = "Non-Color"
        mix = n.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.inputs[6].default_value = (0.60, 0.64, 0.69, 1); mix.inputs[7].default_value = AZUL
        inv = n.new("ShaderNodeInvert"); l.new(img.outputs[0], mix.inputs[0]); l.new(mix.outputs[2], b.inputs["Base Color"])
        l.new(img.outputs[0], inv.inputs[1]); l.new(inv.outputs[0], b.inputs["Metallic"])
    N = round(H / passo); vs, fs, uv = [], [], []; k = 12
    for i in range(N):
        for j in range(k + 1):
            t = j / k; c = min(t / 0.86, 1); z = 0.055 * math.sqrt(max(0, 1 - (2 * c - 1) ** 2)) if t < 0.86 else -0.012
            alt = (i + t) * passo
            for lado in (0, 1): vs.append(((lado - .5) * W, y - z, z0 + alt)); uv.append((lado, (alt + enrolada) / (H + enrolada)))
    for r in range(len(vs) // 2 - 1): fs.append((2 * r, 2 * r + 1, 2 * r + 3, 2 * r + 2))
    me = bpy.data.meshes.new("porta"); me.from_pydata(vs, [], fs); lay = me.uv_layers.new()
    for lp in me.loops: lay.data[lp.index].uv = uv[lp.vertex_index]
    o = bpy.data.objects.new("porta", me); bpy.context.collection.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=0.7); o.select_set(False)
    caixa((0, y - 0.01, z0 - 0.05), (W, 0.09, 0.13), ferro())
    return o

# ---------------------------------------------------------------- cenas
def oficina(alto=False):
    limpar(); mundo((0.02, 0.03, 0.055), 0.6)
    caixa((0, 4, -0.05), (24, 22, 0.1), concreto(0.30), 0)
    parede = mat("parede", (0.045, 0.055, 0.075), 0.4, 0.5, 0.1, 5)
    for i in range(70): caixa((-10.5 + i * 0.3, 9.4 + (0.05 if i % 2 else 0), 3.2), (0.3, 0.08, 6.4), parede, 0.02)
    caixa((-9.5, 3, 3), (0.2, 16, 6.4), parede, 0); caixa((9.5, 3, 3), (0.2, 16, 6.4), parede, 0)
    frio = luz_mat((0.45, 0.62, 1, 1), 3.2)
    for x in (-6.2, -2.2, 1.8, 5.8):                       # janelas altas
        caixa((x, 9.28, 4.55), (2.9, 0.03, 0.95), frio, 0)
        for d in (-1.0, 0, 1.0): caixa((x + d, 9.24, 4.55), (0.05, 0.05, 1.0), ferro(), 0)
        caixa((x, 9.24, 4.55), (2.9, 0.05, 0.05), ferro(), 0)
    for y in (1, 4, 7):                                     # tesouras do telhado
        barra((-9.5, y, 5.7), (9.5, y, 5.7), 0.14, 0.16, ferro()); barra((-9.5, y, 6.5), (9.5, y, 6.5), 0.12, 0.12, ferro())
        for i in range(19): barra((-9.5 + i, y, 5.7), (-9 + i, y, 6.5), 0.05, 0.05, ferro()); barra((-9 + i, y, 6.5), (-8.5 + i, y, 5.7), 0.05, 0.05, ferro())
    cx = 0.3 if alto else 2.7
    # portão em montagem, em pé, apoiado em dois cavaletes
    larg, y0, g = (1.25, 3.2, galv()) if alto else (2.0, 2.6, galv())
    def P(x, h): return (x, y0 + h * 0.16, 0.42 + h)
    for h in (0, 2.1): barra(P(cx - larg, h), P(cx + larg, h), 0.10, 0.08, g)
    for x in (cx - larg, cx + larg): barra(P(x, -0.05), P(x, 2.15), 0.08, 0.10, g)
    n = 11 if alto else 18
    for i in range(1, n): barra(P(cx - larg + i * 2 * larg / n, 0), P(cx - larg + i * 2 * larg / n, 2.1), 0.04, 0.05, g)
    for x in (cx - larg * 0.62, cx + larg * 0.62):
        barra((x, y0 - 0.45, 0.37), (x, y0 + 0.75, 0.37), 0.09, 0.09, ferro())
        for s in (-0.35, 0.65):
            for q in (-0.22, 0.22): barra((x, y0 + s, 0.35), (x + q, y0 + s, 0), 0.05, 0.05, ferro())
        barra((x, y0 + 0.7, 0.4), P(x, 1.9), 0.05, 0.05, ferro())
    # bancada
    bx = -5.2
    if not alto:
        caixa((bx, 6.4, 0.92), (3.4, 0.9, 0.08), ferro()); [caixa((bx + s * 1.55, 6.4, 0.45), (0.1, 0.8, 0.9), ferro()) for s in (-1, 1)]
        caixa((bx, 6.4, 0.3), (3.0, 0.7, 0.05), ferro()); caixa((bx - 0.9, 6.3, 1.08), (0.5, 0.35, 0.26), azul()); [tubo((bx + 0.1 + k * 0.11, 6.1, 1.0), (bx + 0.2 + k * 0.11, 6.75, 1.0), 0.035, g) for k in range(9)]
    # estante de perfis ao fundo
    ex = 1.9 if alto else 6.6
    for xx in (ex - 1.6, ex + 1.6):
        barra((xx, 8.0, 0), (xx, 8.0, 3.3), 0.1, 0.1, ferro())
        for zz in (0.6, 1.35, 2.1, 2.85): barra((xx, 8.05, zz), (xx, 7.1, zz), 0.07, 0.07, ferro())
    random.seed(4)
    for zz in (0.68, 1.43, 2.18, 2.93):
        for k in range(9):
            r = random.choice((0.04, 0.055)); a = random.uniform(-0.25, 0.25)
            (tubo if k % 3 else barra)((ex - 2.2 + a, 7.2 + k * 0.095, zz + r), (ex + 2.2 + a, 7.2 + k * 0.095, zz + r), *((r, g) if k % 3 else (r * 1.7, r * 1.7, g)))
    # vigas em pé encostadas
    for i, x in enumerate((-7.6, -7.2, -6.7)): barra((x, 8.0, 0), (x + 0.15, 9.1, 3.8 - i * 0.4), 0.2, 0.12, azul() if i == 1 else ferro())
    # luminária
    lx = cx; caixa((lx, 2, 3.45), (1.7, 0.2, 0.05), luz_mat((1, 0.79, 0.55, 1), 10), 0); caixa((lx, 2, 3.51), (1.85, 0.32, 0.07), ferro())
    for s in (-0.7, 0.7): tubo((lx + s, 2, 3.5), (lx + s, 2, 5.7), 0.01, ferro())
    area((lx, 1.3, 3.4), (lx, 3, 1.2), 2.4, 330, (1, 0.80, 0.58), 0.4); area((ex, 5.6, 3.9), (ex, 7.8, 1.6), 3, 190, (1, 0.80, 0.60), 0.4); area((-5.2, 5.2, 3.6), (-5.2, 6.6, 0.9), 2.4, 110, (1, 0.80, 0.60), 0.4)
    area((-2, 8.8, 4.6), (0, 1, 0), 9, 620, (0.48, 0.64, 1), 1.0)
    area((-8, -2, 3.8), (cx, 3, 0.8), 2, 260, (0.6, 0.74, 1))
    if alto: camera((0.0, -4.4, 1.6), (0.2, 3, 1.55), 27)
    else: camera((0.2, -4.6, 1.5), (0.35, 3, 1.95), 27)

def porta_alta():
    limpar(); mundo((0.05, 0.065, 0.10), 0.5)
    porta(3.75, 6.6, 0.0, 0, "letreiro-alto"); caixa((0, 0, -0.35), (8, 6, 0.4), concreto(), 0)
    area((-3.2, -3.4, 6.2), (0.3, 0, 2.6), 1.0, 480, (0.9, 0.95, 1), 3); area((3.4, -4.5, 1), (0, 0, 2), 2, 60, (0.4, 0.55, 1))
    area((0, 0.3, -0.12), (0, -1, -0.14), 3.4, 14, (1, 0.7, 0.4), 0.05)
    camera((0, -9.5, 3.25), (0, 0, 3.25), 50)

def fachada():
    """Comércio ao anoitecer, porta a meia altura e luz saindo na calçada."""
    limpar(); mundo((0.035, 0.060, 0.135), 1.0)
    reb = mat("reboco", (0.10, 0.115, 0.15), 0, 0.85, 0.05, 6, relevo=0.35)
    caixa((-7.6, 0.2, 2.6), (9, 0.4, 5.4), reb, 0.01); caixa((7.6, 0.2, 2.6), (9, 0.4, 5.4), reb, 0.01); caixa((0, 0.2, 4.6), (6.4, 0.4, 1.6), reb, 0.01)
    porta(6.2, 2.0, 1.85, 0.12)
    for s in (-1, 1): caixa((s * 3.12, 0.06, 1.95), (0.12, 0.16, 3.9), ferro())
    caixa((0, -0.02, 3.95), (6.6, 0.34, 0.36), azul(), 0.02)
    caixa((0, -4.3, -0.06), (30, 9, 0.12), mat("calcada", (0.09, 0.095, 0.11), 0, 0.28, 0.17, 1.6, relevo=0.16), 0)
    caixa((0, 5, -0.05), (12, 9.6, 0.1), mat("piso", (0.32, 0.29, 0.25), 0, 0.3), 0)
    caixa((0, 7.4, 2), (12, 0.2, 4.4), mat("fundo", (0.55, 0.46, 0.36), 0, 0.8), 0)
    for z in (0.75, 1.4): caixa((0, 6.8, z), (5.4, 0.5, 0.05), mat("prat", (0.3, 0.2, 0.12), 0, 0.5), 0)
    caixa((0, 4.6, 0.5), (3.2, 0.7, 1.0), mat("balcao", (0.35, 0.36, 0.38), 0.6, 0.35))
    area((0, 3.6, 3.6), (0, 3.2, 0), 5, 380, (1, 0.74, 0.46), 3)
    area((-7, -7, 6), (0, 0, 2.4), 3, 260, (0.45, 0.6, 1)); area((-5.5, -1.6, 5.2), (0.4, 0, 2.8), 0.6, 300, (0.75, 0.85, 1))
    [caixa((s * 3.45, 4, 2), (0.2, 7.4, 4.4), mat("fundo", (0.55, 0.46, 0.36), 0, 0.8), 0) for s in (-1, 1)]; caixa((0, 4, 4.05), (7, 7.4, 0.1), mat("fundo", (0, 0, 0)), 0)
    random.seed(7); cores = [mat(f"cx{k}", c, 0, 0.6) for k, c in enumerate(((0.35, 0.2, 0.09), (0.6, 0.56, 0.5), AZUL[:3], (0.2, 0.22, 0.25)))]
    for z in (0.775, 1.425, 0.1):
        x = -2.5
        while x < 2.4: w = random.uniform(0.18, 0.42); h = random.uniform(0.2, 0.5); caixa((x + w / 2, 6.75, z + h / 2), (w, 0.34, h), random.choice(cores), 0.008); x += w + random.uniform(0.02, 0.16)
    camera((-2.6, -7.0, 1.55), (-0.35, 0, 1.55), 30); bpy.context.scene.camera.data.shift_y = 0.055

def portao():
    limpar(); mundo((0.72, 0.77, 0.83), 0.55); lona(mat("lona", (0.56, 0.61, 0.67), 0, 0.9), 4.5)
    par = mat("muro", (0.70, 0.71, 0.70), 0, 0.85, 0.05, 7, relevo=0.2)
    caixa((-4.6, 0.25, 1.15), (4.6, 0.25, 2.3), par, 0.01); caixa((2.55, 0, 1.2), (0.32, 0.32, 2.4), par, 0.01)
    a, g = azul(), galv(); W, H, x0 = 4.4, 1.95, -2.05
    for z in (0.16, 0.16 + H): barra((x0, 0, z), (x0 + W, 0, z), 0.09, 0.07, a)
    for x in (x0, x0 + W): barra((x, 0, 0.12), (x, 0, 0.2 + H), 0.07, 0.09, a)
    for i in range(1, 30): barra((x0 + i * W / 30, 0, 0.16), (x0 + i * W / 30, 0, 0.16 + H), 0.035, 0.05, a)
    caixa((0, 0, 0.012), (9, 0.09, 0.024), g); caixa((0.1, -0.075, 0.33), (W, 0.03, 0.05), g, 0.004)
    for i in range(110): caixa((x0 + 0.05 + i * 0.0395, -0.075, 0.30), (0.018, 0.03, 0.03), g, 0)
    for x in (x0 + 0.5, x0 + W - 0.5):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.085, depth=0.045, location=(x, 0, 0.1), rotation=(math.pi / 2, 0, 0), vertices=48); bpy.context.object.data.materials.append(g)
    caixa((-2.45, -0.30, 0.24), (0.36, 0.3, 0.42), mat("motor", (0.03, 0.035, 0.045), 0.1, 0.4), 0.04)
    area((-4, -5, 6), (0, 0, 1), 2.6, 650, (1, 0.97, 0.92)); area((6, -4, 3), (0, 0, 1), 3, 160, (0.7, 0.82, 1))
    camera((3.7, -6.2, 1.7), (-0.35, 0, 1.0), 34)

def estrutura():
    limpar(); mundo((0.030, 0.045, 0.085), 0.9)
    caixa((0, 6, -0.05), (60, 60, 0.1), concreto(0.35), 0); a, g, f = azul(), galv(), ferro()
    def perfil(p1, p2, m, h=0.26, w=0.18):
        v = (Vector(p2) - Vector(p1)); barra(p1, p2, w, 0.02, m)
        for s in (-1, 1):
            o = barra(p1, p2, w, 0.022, m) if False else None
        lado = Vector((0, 0, 1)).cross(v).normalized() if abs(v.normalized().z) < 0.9 else Vector((1, 0, 0))
        cima = v.cross(lado).normalized()
        for s in (-1, 1): barra(Vector(p1) + cima * s * h / 2, Vector(p2) + cima * s * h / 2, w, 0.022, m)
    for y in (0, 4, 8, 12):
        for x in (-4, 4): barra((x, y, 0), (x, y, 4.2), 0.26, 0.03, a); barra((x - .13, y, 0), (x - .13, y, 4.2), 0.03, 0.22, a); barra((x + .13, y, 0), (x + .13, y, 4.2), 0.03, 0.22, a); caixa((x, y, 0.02), (0.5, 0.5, 0.04), g)
        barra((-4.2, y, 4.25), (4.2, y, 4.25), 0.14, 0.14, a)
        barra((-4.2, y, 4.35), (0, y, 5.7), 0.14, 0.14, a); barra((4.2, y, 4.35), (0, y, 5.7), 0.14, 0.14, a)
        for i in range(1, 6):
            for s in (-1, 1):
                x = s * (4.2 - i * 0.7); zt = 4.35 + i * 0.225
                barra((x, y, 4.25), (x, y, zt), 0.06, 0.06, a); barra((x, y, zt), (s * (4.2 - (i + 1) * 0.7) if i < 6 else 0, y, 4.25), 0.05, 0.05, a)
        barra((0, y, 4.25), (0, y, 5.7), 0.07, 0.07, a)
    for s in (-1, 1):
        for k in range(5): x = s * 4.2 * (1 - k / 4.4); z = 4.45 + (4.2 - abs(x)) / 4.2 * 1.35; barra((x, -0.5, z), (x, 12.5, z), 0.08, 0.12, g)
        barra((s * 4, 0, 4.0), (s * 4, 12, 4.0), 0.14, 0.18, a)
    for p in ((-4, 0, 4.2), (4, 4, 4.2)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.035, location=(p[0], p[1] - 0.15, p[2])); bpy.context.object.data.materials.append(luz_mat(BRASA, 120)); ponto((p[0], p[1] - 0.35, p[2]), 55, (1, 0.55, 0.28))
    area((-9, -5, 9), (0, 5, 2), 4, 1500, (0.62, 0.76, 1)); area((8, 15, 3), (0, 5, 3), 3, 900, (1, 0.62, 0.36)); area((3, -7, 2), (0, 2, 3), 3, 170, (0.6, 0.72, 1))
    camera((-6.4, -7.4, 1.2), (0.3, 3.6, 3.05), 25)

def estudio(cor=(0.50, 0.55, 0.61), luz=1.0):
    limpar(); mundo((0.62, 0.68, 0.76), 0.35); lona(mat("lona", cor, 0, 0.85), 3.5)
    area((-3.5, -2.5, 4.5), (0, 0, 0.6), 1.6, 330 * luz, (1, 0.97, 0.93), 3); area((3.6, -2.2, 2.2), (0, 0, 0.6), 1.2, 110 * luz, (0.72, 0.84, 1), 3); area((0, 2.6, 4.2), (0, 0, 0.6), 4, 120 * luz, (1, 1, 1), 0.6)

def cordao(centro, eixo_z, r, m, n=44, bola=0.02):
    """Cordão de solda em anel, com as escamas aparentes."""
    q = Vector(eixo_z).to_track_quat("Z", "Y")
    for i in range(n):
        a = 2 * math.pi * i / n; p = Vector(centro) + q @ Vector((r * math.cos(a), r * math.sin(a), 0))
        bpy.ops.mesh.primitive_uv_sphere_add(radius=bola, location=p, segments=20, ring_count=12); o = bpy.context.object; o.scale = (1, 1, .8); o.data.materials.append(m)
        for pl in o.data.polygons: pl.use_smooth = True

def inox_tubo():
    estudio((0.045, 0.07, 0.17), 1.1); i = inox((60, 60, 1)); s = mat("solda", (0.50, 0.42, 0.34), 1, 0.22)
    tubo((-2.4, 0, 0.95), (2.4, 0, 0.95), 0.17, i, True); tubo((0.05, 0, 0.95), (0.05, 0, -1), 0.13, i, True)
    tubo((-1.25, 0, 0.95), (0.05, 0, 0.0), 0.075, i, True)
    # boca de lobo: cordão acompanha a interseção dos tubos
    for k in range(60):
        a = 2 * math.pi * k / 60; x, y = 0.142 * math.cos(a), 0.142 * math.sin(a); z = 0.95 - math.sqrt(max(0, 0.17 ** 2 - y * y)) - 0.003
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.0165, location=(0.05 + x, y, z), segments=20, ring_count=12); o = bpy.context.object; o.data.materials.append(s); [setattr(p, "use_smooth", True) for p in o.data.polygons]
    camera((0.95, -1.9, 0.95), (-0.12, 0, 0.72), 50, 5.6, 1.95)

def inox_chapa():
    estudio((0.56, 0.60, 0.65)); i = inox((1, 70, 70))
    def chapa(perf, x, larg):
        vs = [(x + s * larg / 2, p[0], p[1]) for p in perf for s in (-1, 1)]; fs = [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(perf) - 1)]
        me = bpy.data.meshes.new("ch"); me.from_pydata(vs, [], fs); o = bpy.data.objects.new("ch", me); bpy.context.collection.objects.link(o); me.materials.append(i)
        s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = 0.022; b = o.modifiers.new("b", "BEVEL"); b.width = 0.012; b.segments = 5
    chapa([(-.62, .02), (-.62, .34), (.18, .34), (.18, .95), (.5, .95), (.5, .02)], -0.15, 2.0)
    chapa([(-1.15, .02), (-.80, .02), (-.80, .20), (-1.02, .20)], -0.1, 2.3)
    camera((2.7, -3.35, 1.9), (0.02, -0.2, 0.38), 44, 8)

def churrasqueira(detalhe=False):
    estudio((0.40, 0.44, 0.50) if not detalhe else (0.03, 0.04, 0.07), 1.0 if not detalhe else 0.55); f, i, g = ferro(), inox((60, 1, 60)), galv()
    W, D = 1.35, 0.62; z = 0.82
    for y in (-D / 2, D / 2): caixa((0, y, z), (W, 0.02, 0.32), f)
    for x in (-W / 2, W / 2): caixa((x, 0, z), (0.02, D, 0.32), f)
    caixa((0, 0, z - 0.16), (W, D, 0.02), f)
    for x in (-W / 2 + .05, W / 2 - .05):
        for y in (-D / 2 + .05, D / 2 - .05): barra((x, y, 0), (x, y, z - 0.15), 0.045, 0.045, f)
    barra((-W / 2 + .05, 0, 0.2), (W / 2 - .05, 0, 0.2), 0.03, 0.03, f)
    for x in (-W / 2 + .05, W / 2 - .05): barra((x, -D / 2 + .05, 0.2), (x, D / 2 - .05, 0.2), 0.03, 0.03, f)
    for k in range(9): caixa((0, -0.24 + k * 0.06, 0.225), (W - 0.06, 0.045, 0.012), g)
    for k in range(27): tubo((-W / 2 + .05 + k * (W - .1) / 26, -D / 2 - .02, z + .185), (-W / 2 + .05 + k * (W - .1) / 26, D / 2 + .02, z + .185), 0.008, i)
    for y in (-D / 2 - .02, D / 2 + .02): tubo((-W / 2 + .03, y, z + .185), (W / 2 - .03, y, z + .185), 0.011, i)
    for s in (-1, 1):
        curva([(s * W / 2, -0.12, z + .06), (s * (W / 2 + .09), -0.12, z + .06), (s * (W / 2 + .09), 0.12, z + .06), (s * W / 2, 0.12, z + .06)], 0.012, i)
    random.seed(2); car = mat("carvao", (0.012, 0.012, 0.013), 0, 0.9, 0.05, 20, relevo=0.8); bra = luz_mat((1, 0.05, 0.002, 1), 0.55)
    for k in range(150):
        o = caixa((random.uniform(-.6, .6), random.uniform(-.26, .26), z - .11 + random.uniform(0, .07)), [random.uniform(.05, .11) for _ in range(3)], bra if k % 6 == 0 and detalhe else car, 0.01, [random.uniform(0, 3) for _ in range(3)])
    if detalhe: ponto((0.1, 0, z), 11, (1, 0.35, 0.1), 0.2); camera((0.62, -0.98, 1.47), (0.02, 0.0, 0.94), 55, 4, 1.15)
    else: camera((1.55, -2.65, 1.55), (0.0, 0, 0.60), 46)

def lixeira(detalhe=False):
    estudio((0.56, 0.60, 0.65)); a, g = azul(), galv()
    W, D, H, z = 0.95, 0.52, 0.55, 0.95
    barra((0, 0, 0), (0, 0, z), 0.09, 0.09, a); caixa((0, 0, 0.012), (0.34, 0.34, 0.024), g)
    for (x, y) in ((-.13, -.13), (.13, -.13), (-.13, .13), (.13, .13)): tubo((x, y, 0.02), (x, y, 0.05), 0.014, g)
    for s in (-1, 1): barra((0, 0, z - .3), (s * .32, 0, z), 0.035, 0.035, a)
    for zz in (z, z + H):
        for y in (-D / 2, D / 2): barra((-W / 2, y, zz), (W / 2, y, zz), 0.032, 0.032, a)
        for x in (-W / 2, W / 2): barra((x, -D / 2, zz), (x, D / 2, zz), 0.032, 0.032, a)
    for x in (-W / 2, W / 2):
        for y in (-D / 2, D / 2): barra((x, y, z), (x, y, z + H), 0.032, 0.032, a)
    n = 17
    for k in range(1, n):
        x = -W / 2 + k * W / n
        for y in (-D / 2, D / 2): tubo((x, y, z), (x, y, z + H), 0.0065, g)
        tubo((x, -D / 2, z), (x, D / 2, z), 0.0065, g)
    for k in range(1, 9):
        y = -D / 2 + k * D / 9
        for x in (-W / 2, W / 2): tubo((x, y, z), (x, y, z + H), 0.0065, g)
    for k in range(1, 10):
        zz = z + k * H / 10
        for y in (-D / 2, D / 2): tubo((-W / 2, y, zz), (W / 2, y, zz), 0.005, g)
        for x in (-W / 2, W / 2): tubo((x, -D / 2, zz), (x, D / 2, zz), 0.005, g)
    if detalhe: camera((0.95, -0.95, 1.72), (0.36, -0.2, 1.38), 60, 4, 0.86)
    else: camera((1.7, -2.75, 1.65), (0.0, 0, 0.80), 46)

CENAS = {
    "oficina-larga": (oficina, 1920, 1080), "oficina-alta": (lambda: oficina(True), 900, 1600), "porta-alta": (porta_alta, 900, 1600),
    "fachada": (fachada, 2000, 1125), "portao": (portao, 1800, 1125), "estrutura": (estrutura, 2000, 1125),
    "inox-tubo": (inox_tubo, 1500, 1000), "inox-chapa": (inox_chapa, 1000, 1250),
    "churrasqueira": (churrasqueira, 1200, 1200), "churrasqueira-grelha": (lambda: churrasqueira(True), 1500, 1000),
    "lixeira": (lixeira, 1000, 1250), "lixeira-grade": (lambda: lixeira(True), 1200, 1200),
}
def render(nome, amostras, escala):
    f, w, h = CENAS[nome]; f(); s = bpy.context.scene; s.render.engine = "CYCLES"; c = s.cycles
    c.device = "CPU"; c.samples = amostras; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.adaptive_threshold = 0.03; c.max_bounces = 7; c.sample_clamp_indirect = 6
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, escala
    s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Medium High Contrast"; s.render.filepath = f"{TMP}/{nome}.png"; s.render.image_settings.file_format = "PNG"
    bpy.ops.render.render(write_still=True)
if __name__ == "__main__":
    alvo = sys.argv[1]; n = int(sys.argv[2]) if len(sys.argv) > 2 else 128; e = int(sys.argv[3]) if len(sys.argv) > 3 else 100
    for nome in (CENAS if alvo == "todas" else alvo.split(",")): render(nome, n, e); print("ok", nome, flush=True)
