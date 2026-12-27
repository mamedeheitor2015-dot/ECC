"""Gera a máscara do letreiro pintado na porta (branco = tinta). Uso: python arte/pintura.py"""
import os
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = os.environ.get("ARTE_TMP", "/tmp")
f = TTFont(f"{RAIZ}/src/fonts/barlow-condensed-latin-700-normal.woff2"); f.flavor = None
f.save(f"{TMP}/barlow.ttf")

def linha(img, texto, largura, y):
    """Escreve centralizado, ocupando a largura pedida; devolve a base da linha."""
    d = ImageDraw.Draw(img); s = 100
    x0, _, x1, _ = d.textbbox((0, 0), texto, font=ImageFont.truetype(f"{TMP}/barlow.ttf", s))
    fonte = ImageFont.truetype(f"{TMP}/barlow.ttf", int(s * largura / (x1 - x0)))
    x0, t, x1, b = d.textbbox((0, 0), texto, font=fonte)
    d.text(((img.width - (x1 - x0)) / 2 - x0, y - t), texto, font=fonte, fill=255)
    return y + b - t

def mascara(nome, w, h, linhas):
    img = Image.new("L", (w, h), 0)
    for texto, larg, y in linhas:
        linha(img, texto, larg * w, y * h)
    ruido = Image.effect_noise((w // 3, h // 3), 90).resize((w, h)).filter(ImageFilter.GaussianBlur(1.2))
    gasto = ruido.point(lambda v: 255 if v > 70 else 205)
    ImageChops.multiply(img, gasto).filter(ImageFilter.GaussianBlur(0.6)).save(f"{RAIZ}/public/img/{nome}.webp", quality=82)

mascara("letreiro-largo", 2048, 1024, [("FONSECA", 0.50, 0.345), ("METALÚRGICA", 0.50, 0.625)])
mascara("letreiro-alto", 1024, 1820, [("FONSECA", 0.80, 0.33), ("METALÚRGICA", 0.80, 0.515)])
