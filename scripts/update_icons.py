#!/usr/bin/env python3
"""Genera los iconos del sitio Santo Rosario a partir de una imagen.

Uso:
    python3 scripts/update_icons.py ruta/a/imagen.(png|jpg|jpeg|webp|svg|heic*)

Genera en icons/:
    apple-touch-icon.png (180x180), icon-192.png, icon-512.png,
    favicon-32x32.png, favicon.ico (16/32/48) y favicon-16x16.png.

- Recorta al centro en cuadrado (sin deformar) si la imagen no es cuadrada.
- Rellena transparencias con el fondo crema del sitio (#FDFBF7), porque iOS
  pone negro detras de los iconos transparentes de la pantalla de inicio.
- Para SVG usa cairosvg o rsvg-convert/inkscape si estan instalados.
* HEIC requiere pillow-heif; si no, convertir antes a JPG/PNG.
"""
import os
import shutil
import subprocess
import sys
import tempfile

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONS = os.path.join(ROOT, "icons")
BG = (253, 251, 247, 255)  # #FDFBF7


def load_image(path):
    ext = os.path.splitext(path)[1].lower()
    if ext == ".svg":
        tmp = tempfile.NamedTemporaryFile(suffix=".png", delete=False).name
        try:
            import cairosvg  # type: ignore
            cairosvg.svg2png(url=path, write_to=tmp, output_width=1024, output_height=1024)
            return Image.open(tmp).convert("RGBA")
        except ImportError:
            pass
        if shutil.which("rsvg-convert"):
            subprocess.check_call(["rsvg-convert", "-w", "1024", "-h", "1024", "-o", tmp, path])
            return Image.open(tmp).convert("RGBA")
        if shutil.which("inkscape"):
            subprocess.check_call(["inkscape", path, "--export-type=png",
                                   "--export-filename=" + tmp, "-w", "1024", "-h", "1024"])
            return Image.open(tmp).convert("RGBA")
        sys.exit("No hay conversor de SVG instalado (cairosvg, rsvg-convert o inkscape).")
    if ext in (".heic", ".heif"):
        try:
            import pillow_heif  # type: ignore
            pillow_heif.register_heif_opener()
        except ImportError:
            sys.exit("Imagen HEIC: instala pillow-heif o convierte la imagen a JPG/PNG.")
    img = Image.open(path)
    try:
        from PIL import ImageOps
        img = ImageOps.exif_transpose(img)
    except Exception:
        pass
    return img.convert("RGBA")


def square(img):
    w, h = img.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    img = img.crop((left, top, left + side, top + side))
    bg = Image.new("RGBA", img.size, BG)
    bg.alpha_composite(img)
    return bg.convert("RGB")


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src = sys.argv[1]
    if not os.path.isfile(src):
        sys.exit("No existe el archivo: " + src)
    os.makedirs(ICONS, exist_ok=True)
    base = square(load_image(src))
    if base.size[0] < 180:
        print("Aviso: la imagen es pequena (%dx%d); los iconos grandes pueden verse borrosos." % base.size)

    def save(size, name):
        out = os.path.join(ICONS, name)
        base.resize((size, size), Image.LANCZOS).save(out, "PNG", optimize=True)
        print("OK", os.path.relpath(out, ROOT), "%dx%d" % (size, size))

    save(180, "apple-touch-icon.png")
    save(192, "icon-192.png")
    save(512, "icon-512.png")
    save(32, "favicon-32x32.png")
    save(16, "favicon-16x16.png")
    ico = os.path.join(ICONS, "favicon.ico")
    base.resize((256, 256), Image.LANCZOS).save(ico, "ICO", sizes=[(16, 16), (32, 32), (48, 48)])
    print("OK", os.path.relpath(ico, ROOT), "16/32/48")


if __name__ == "__main__":
    main()
