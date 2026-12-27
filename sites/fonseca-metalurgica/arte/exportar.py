"""Converte os PNG renderizados em WebP nas larguras que o site usa. Uso: ARTE_TMP=<pasta> python arte/exportar.py"""
import os
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TMP = os.environ["ARTE_TMP"]
img = Image.open(f"{TMP}/porta-larga.png").convert("RGB")
img.crop((0, 36, 1920, 1044)).resize((1200, 630), Image.LANCZOS).save(f"{RAIZ}/public/img/og.jpg", quality=84)
for arq in sorted(os.listdir(TMP)):
    if not arq.endswith(".png"): continue
    img = Image.open(f"{TMP}/{arq}"); img = img.convert("RGBA" if arq == "portao-cena.png" else "RGB"); nome = arq[:-4]
    img.save(f"{RAIZ}/public/img/{nome}.webp", quality=80, method=6)
    for l in (640, 1080):
        if l < img.width: img.resize((l, round(img.height * l / img.width)), Image.LANCZOS).save(f"{RAIZ}/public/img/{nome}-{l}.webp", quality=78, method=6)
