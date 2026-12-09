"""Outline the ProspectAI wordmark from the product's own Manrope (SIL OFL 1.1) font.

Run once when the wordmark changes:
  pip install fonttools brotli uharfbuzz
  python3 brand/scripts/outline-wordmark.py

Writes brand/source/wordmark-paths.json: two SVG path strings ("Prospect" and "AI"),
shaped with HarfBuzz (real kerning), Manrope instanced at weight 800, letter-spacing
-0.03em, baseline at y=0, units = 1 em = 100. No glyph is distorted.
"""
import io
import json
import pathlib

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parents[2]
FONT = ROOT / 'apps/web/public/assets/prospectai/fonts/manrope-latin.woff2'
OUT = ROOT / 'brand/source/wordmark-paths.json'
WEIGHT = 800
TRACKING_EM = -0.03
EM = 100.0

font = instancer.instantiateVariableFont(TTFont(FONT), {'wght': WEIGHT})
font.flavor = None
buffer = io.BytesIO()
font.save(buffer)
blob = hb.Blob(buffer.getvalue())
face = hb.Face(blob)
hb_font = hb.Font(face)
upem = face.upem
scale = EM / upem
glyph_set = font.getGlyphSet()
order = font.getGlyphOrder()


bounds = BoundsPen(glyph_set)


def shape(text: str, start_x: float) -> tuple[str, float]:
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(hb_font, buf, {'kern': True, 'liga': False})
    pen = SVGPathPen(glyph_set, ntos=lambda v: f'{v:.2f}'.rstrip('0').rstrip('.'))
    x = start_x
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = order[info.codepoint]
        # Flip Y (font units are y-up, SVG is y-down) and scale to 1 em = 100.
        tpen = TransformPen(pen, (scale, 0, 0, -scale, x + pos.x_offset * scale, -pos.y_offset * scale))
        glyph_set[name].draw(tpen)
        glyph_set[name].draw(TransformPen(bounds, (scale, 0, 0, -scale, x + pos.x_offset * scale, -pos.y_offset * scale)))
        x += pos.x_advance * scale + TRACKING_EM * EM
    return pen.getCommands(), x - TRACKING_EM * EM


prospect, end = shape('Prospect', 0)
ai, width = shape('AI', end + TRACKING_EM * EM)
OUT.write_text(
    json.dumps(
        {
            'font': 'Manrope (SIL OFL 1.1)',
            'weight': WEIGHT,
            'trackingEm': TRACKING_EM,
            'em': EM,
            'advanceWidth': round(width, 2),
            'capHeight': round(font['OS/2'].sCapHeight * scale, 2),
            'bounds': [round(v, 2) for v in bounds.bounds],
            'prospect': prospect,
            'ai': ai,
        },
        indent=2,
    )
    + '\n'
)
print('wrote', OUT.relative_to(ROOT), 'width', round(width, 2))
