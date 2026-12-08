#!/usr/bin/env python3
"""
fit_hair.py - Script reutilizable para adaptar e integrar cabellos 2D al avatar Toonix/Mango

Uso:
    python fit_hair.py <ruta_cabello_raw.png> [opciones]

Ejemplos:
    python fit_hair.py nuevo_cabello.png --id 5 --nombre "Cabello Estilo Libre"
    python fit_hair.py cabello_coleta.png --stem-x 368 --asymmetric

Opciones:
    --id <int>              ID del cosmético (por defecto autodetecta o 9205+)
    --nombre <str>          Nombre descriptivo del peinado
    --scale <float>         Escala manual (por defecto calcula ~120-125% del ancho de cabeza)
    --stem-x <float>        Posición horizontal X del tallo/partidura en la imagen recortada
    --stem-y <float>        Posición vertical Y de la base del tallo en la imagen recortada
    --asymmetric            Indica si el peinado tiene elementos asimétricos (ej. coleta lateral)
    --output <path>         Ruta del archivo fitted 512x512 (por defecto frontend/public/cosmetics/cabello/...)
    --thumb <path>          Ruta de la miniatura 128x128
    --preview <path>        Ruta para guardar la previsualización del avatar completo
"""

import sys
import os
import argparse
import json
from PIL import Image

# Constantes del Mango Avatar Base (512x512)
MANGO_HEAD_CENTER_X = 255.0     # Eje central horizontal de la cabeza
MANGO_HEAD_STEM_BASE_Y = 58.0   # Altura donde nace el tallo en la fruta
MANGO_HEAD_WIDTH = 214.0        # Ancho máximo de la cabeza (y ≈ 160, x en [148, 362])
CANVAS_SIZE = (512, 512)
THUMB_SIZE = (128, 128)

def detect_stem_and_features(cropped_img):
    """
    Detecta automáticamente el tallo y la partidura central en la parte superior del cabello.
    """
    cw, ch = cropped_img.size
    cpix = cropped_img.load()
    
    # Buscar píxeles de tallo (tonos marrones / rojizos en el 35% superior)
    stem_pixels = []
    for y in range(int(ch * 0.35)):
        for x in range(cw):
            r, g, b, a = cpix[x, y]
            if a > 50 and r > 110 and g < 110:
                stem_pixels.append((x, y))
                
    if stem_pixels:
        # Altura máxima del tallo (base donde se inserta en el cabello)
        max_y = max(p[1] for p in stem_pixels)
        base_xs = [p[0] for p in stem_pixels if p[1] >= max_y - 2]
        stem_base_x = sum(base_xs) / len(base_xs)
        stem_base_y = float(max_y)
        
        min_y = min(p[1] for p in stem_pixels)
        top_xs = [p[0] for p in stem_pixels if p[1] == min_y]
        stem_tip_x = sum(top_xs) / len(top_xs)
        stem_tip_y = float(min_y)
    else:
        # Fallback al centro geométrico del 25% superior
        stem_base_x = cw / 2.0
        stem_base_y = ch * 0.2
        stem_tip_x = cw / 2.0
        stem_tip_y = 0.0
        
    return {
        'stem_base': (stem_base_x, stem_base_y),
        'stem_tip': (stem_tip_x, stem_tip_y)
    }

def fit_hair(
    input_path,
    scale=None,
    stem_base_x=None,
    stem_base_y=None,
    shift_x=0,
    shift_y=0,
    is_asymmetric=False
):
    """
    Ajusta proporcionalmente el cabello al sistema de coordenadas (512x512) del avatar.
    """
    raw_img = Image.open(input_path).convert('RGBA')
    
    # 1. Recortar espacio transparente (trim por alfa > 15 para ignorar ruido)
    alpha = raw_img.split()[-1]
    mask = alpha.point(lambda p: 255 if p > 15 else 0)
    bbox = mask.getbbox()
    if not bbox:
        raise ValueError(f"La imagen {input_path} no contiene píxeles visibles con alfa > 15.")
        
    cropped = raw_img.crop(bbox)
    cw, ch = cropped.size
    
    # 2. Detectar tallo y centro
    features = detect_stem_and_features(cropped)
    det_bx, det_by = features['stem_base']
    
    bx = stem_base_x if stem_base_x is not None else det_bx
    by = stem_base_y if stem_base_y is not None else det_by
    
    # 3. Calcular escala uniforme (sin deformar proporciones)
    # Por defecto, el ancho de la cabeza del cabello debe ser ~120-125% del ancho del mango
    if scale is None:
        if is_asymmetric:
            # En peinados asimétricos, el ancho de cabeza es aproximadamente 2 * distancia del tallo al borde izquierdo
            head_width_source = max(bx * 2.0, cw * 0.7)
        else:
            head_width_source = cw
        target_width = MANGO_HEAD_WIDTH * 1.25  # ~268px
        scale = target_width / head_width_source
        
    new_w = int(cw * scale)
    new_h = int(ch * scale)
    resized = cropped.resize((new_w, new_h), Image.Resampling.LANCZOS)
    
    # 4. Posicionar en el lienzo 512x512
    # El punto de anclaje (bx, by) se hace coincidir con (MANGO_HEAD_CENTER_X, MANGO_HEAD_STEM_BASE_Y)
    paste_x = int(MANGO_HEAD_CENTER_X - bx * scale + shift_x)
    paste_y = int(MANGO_HEAD_STEM_BASE_Y - by * scale + shift_y)
    
    canvas = Image.new('RGBA', CANVAS_SIZE, (0, 0, 0, 0))
    canvas.paste(resized, (paste_x, paste_y), resized)
    
    # 5. Generar thumbnail 128x128 sin deformación
    c_alpha = canvas.split()[-1]
    c_bbox = c_alpha.getbbox()
    hair_tight = canvas.crop(c_bbox)
    tw, th = hair_tight.size
    t_scale = min(116.0 / tw, 116.0 / th)
    t_nw = int(tw * t_scale)
    t_nh = int(th * t_scale)
    t_resized = hair_tight.resize((t_nw, t_nh), Image.Resampling.LANCZOS)
    
    thumb = Image.new('RGBA', THUMB_SIZE, (0, 0, 0, 0))
    thumb.paste(t_resized, ((THUMB_SIZE[0] - t_nw) // 2, (THUMB_SIZE[1] - t_nh) // 2), t_resized)
    
    config = {
        'scale': round(scale, 4),
        'offsetX': paste_x,
        'offsetY': paste_y,
        'width': new_w,
        'height': new_h,
        'anchor': f"stem_base ({int(MANGO_HEAD_CENTER_X)}, {int(MANGO_HEAD_STEM_BASE_Y)})",
        'zIndex': 50,
        'canvasWidth': CANVAS_SIZE[0],
        'canvasHeight': CANVAS_SIZE[1],
        'bbox_in_canvas': [paste_x, paste_y, paste_x + new_w, paste_y + new_h]
    }
    
    return canvas, thumb, config

def main():
    parser = argparse.ArgumentParser(description="Ajustador automático de peinados 2D para Toonix Mango")
    parser.add_argument("input", help="Ruta al PNG del cabello")
    parser.add_argument("--id", type=str, default="custom", help="Identificador del peinado")
    parser.add_argument("--nombre", type=str, default="Cabello Personalizado", help="Nombre descriptivo")
    parser.add_argument("--scale", type=float, default=None, help="Escala manual")
    parser.add_argument("--stem-x", type=float, default=None, help="Coordenada X del tallo en recorte")
    parser.add_argument("--stem-y", type=float, default=None, help="Coordenada Y del tallo en recorte")
    parser.add_argument("--shift-x", type=int, default=0, help="Ajuste fino horizontal en píxeles")
    parser.add_argument("--shift-y", type=int, default=0, help="Ajuste fino vertical en píxeles")
    parser.add_argument("--asymmetric", action="store_true", help="Marcar si el peinado es asimétrico")
    parser.add_argument("--output", type=str, default=None, help="Ruta para guardar el PNG ajustado 512x512")
    parser.add_argument("--thumb", type=str, default=None, help="Ruta para guardar la miniatura 128x128")
    parser.add_argument("--preview", type=str, default=None, help="Ruta para guardar la composición con el avatar")
    
    args = parser.parse_args()
    
    fitted_canvas, thumb, cfg = fit_hair(
        args.input,
        scale=args.scale,
        stem_base_x=args.stem_x,
        stem_base_y=args.stem_y,
        shift_x=args.shift_x,
        shift_y=args.shift_y,
        is_asymmetric=args.asymmetric
    )
    
    cfg['id'] = args.id
    cfg['nombre'] = args.nombre
    
    # Rutas por defecto si no se especificaron
    output_path = args.output or f"hair_{args.id}_fitted.png"
    thumb_path = args.thumb or f"hair_{args.id}_thumb.png"
    
    fitted_canvas.save(output_path)
    thumb.save(thumb_path)
    print(f"✓ Guardado lienzo ajustado (512x512): {output_path}")
    print(f"✓ Guardada miniatura (128x128): {thumb_path}")
    
    if args.preview:
        script_dir = os.path.dirname(os.path.abspath(__file__))
        base_path = os.path.join(script_dir, 'frontend', 'public', 'mango_base_bald.png')
        if os.path.exists(base_path):
            base = Image.open(base_path).convert('RGBA')
            comp = Image.alpha_composite(base, fitted_canvas)
            comp.save(args.preview)
            print(f"✓ Guardada previsualización completa: {args.preview}")
            
    print(json.dumps(cfg, indent=2, ensure_ascii=False))

if __name__ == "__main__":
    main()
