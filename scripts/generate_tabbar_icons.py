#!/usr/bin/env python3
"""
Pure-Python PNG generator for Hextech ARAM Mini Program TabBar icons (81x81 RGBA).
Zero external dependencies required.
"""
import math
import os
import struct
import zlib

SIZE = 81
OUT_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "miniprogram",
    "assets",
    "tabs",
)


def write_png(path: str, width: int, height: int, pixels: bytearray) -> None:
    def chunk(chunk_type: bytes, data: bytes) -> bytes:
        c = chunk_type + data
        return struct.pack(">I", len(data)) + c + struct.pack(">I", zlib.crc32(c) & 0xFFFFFFFF)

    raw = bytearray()
    stride = width * 4
    for y in range(height):
        raw.append(0)  # filter type 0
        raw.extend(pixels[y * stride : (y + 1) * stride])

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", ihdr)
    png += chunk(b"IDAT", zlib.compress(bytes(raw), 9))
    png += chunk(b"IEND", b"")

    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(png)


def hex_to_rgb(h: str):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def point_in_poly(x: float, y: float, poly) -> bool:
    inside = False
    n = len(poly)
    j = n - 1
    for i in range(n):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if ((yi > y) != (yj > y)) and (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi):
            inside = not inside
        j = i
    return inside


def dist_point_to_seg(px: float, py: float, x1: float, y1: float, x2: float, y2: float) -> float:
    dx, dy = x2 - x1, y2 - y1
    if dx == 0 and dy == 0:
        return math.hypot(px - x1, py - y1)
    t = max(0.0, min(1.0, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))


def poly_stroke_alpha(x: float, y: float, poly, width: float) -> float:
    min_d = 1e9
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        min_d = min(min_d, dist_point_to_seg(x, y, x1, y1, x2, y2))
    half = width / 2.0
    if min_d <= half - 0.7:
        return 1.0
    if min_d >= half + 0.7:
        return 0.0
    return max(0.0, min(1.0, (half + 0.7 - min_d) / 1.4))


def render_icon(name: str, color_hex: str, filled: bool) -> bytearray:
    r, g, b = hex_to_rgb(color_hex)
    buf = bytearray(SIZE * SIZE * 4)
    cx = cy = SIZE / 2.0

    for y in range(SIZE):
        for x in range(SIZE):
            px, py = x + 0.5, y + 0.5
            alpha = 0.0

            if name == "hero":
                # Shield emblem
                shield = [
                    (40.5, 13.0),
                    (64.0, 21.0),
                    (61.0, 47.0),
                    (40.5, 67.5),
                    (20.0, 47.0),
                    (17.0, 21.0),
                ]
                stroke = poly_stroke_alpha(px, py, shield, 4.6)
                inside = point_in_poly(px, py, shield)
                # Inner sword line
                blade = dist_point_to_seg(px, py, 40.5, 25.0, 40.5, 55.0)
                guard = dist_point_to_seg(px, py, 32.5, 38.0, 48.5, 38.0)
                inner = 1.0 if (blade <= 2.3 or guard <= 2.2) else 0.0
                if filled:
                    alpha = 0.22 if inside else 0.0
                    alpha = max(alpha, stroke, inner)
                else:
                    alpha = max(stroke, inner * 0.9)

            elif name == "hextech":
                # Outer hexagon + inner diamond gem
                outer = []
                for i in range(6):
                    ang = math.radians(60 * i - 90)
                    outer.append((cx + 26.5 * math.cos(ang), cy + 26.5 * math.sin(ang)))
                inner = [(cx, cy - 13.0), (cx + 11.0, cy), (cx, cy + 13.0), (cx - 11.0, cy)]
                s_outer = poly_stroke_alpha(px, py, outer, 4.6)
                s_inner = poly_stroke_alpha(px, py, inner, 3.6)
                in_inner = point_in_poly(px, py, inner)
                in_outer = point_in_poly(px, py, outer)
                if filled:
                    alpha = max(s_outer, 0.95 if in_inner else 0.0, 0.2 if in_outer else 0.0)
                else:
                    alpha = max(s_outer, s_inner)

            elif name == "combo":
                # 4-point hextech spark / star
                star = [
                    (40.5, 12.0),
                    (48.0, 33.0),
                    (69.0, 40.5),
                    (48.0, 48.0),
                    (40.5, 69.0),
                    (33.0, 48.0),
                    (12.0, 40.5),
                    (33.0, 33.0),
                ]
                stroke = poly_stroke_alpha(px, py, star, 4.4)
                inside = point_in_poly(px, py, star)
                if filled:
                    alpha = max(stroke, 0.9 if inside else 0.0)
                else:
                    alpha = stroke

            elif name == "mine":
                # User head circle + shoulder arc
                d_head = math.hypot(px - 40.5, py - 28.0)
                head_ring = max(0.0, min(1.0, (2.3 + 0.7 - abs(d_head - 11.0)) / 1.4))
                head_fill = 1.0 if d_head <= 11.0 else 0.0
                # Shoulders (clipped circle arc)
                d_body = math.hypot((px - 40.5) * 0.85, (py - 67.0) * 1.05)
                body_ring = max(0.0, min(1.0, (2.4 + 0.7 - abs(d_body - 20.5)) / 1.4)) if py <= 67.0 else 0.0
                body_base = 1.0 if (abs(py - 65.5) <= 2.3 and abs(px - 40.5) <= 23.0) else 0.0
                body_fill = 1.0 if (d_body <= 20.5 and py <= 65.5) else 0.0
                if filled:
                    alpha = max(head_ring, head_fill * 0.85, body_ring, body_base, body_fill * 0.35)
                else:
                    alpha = max(head_ring, body_ring, body_base)

            idx = (y * SIZE + x) * 4
            buf[idx] = r
            buf[idx + 1] = g
            buf[idx + 2] = b
            buf[idx + 3] = int(max(0.0, min(1.0, alpha)) * 255)
    return buf


def main() -> None:
    icons = ["hero", "hextech", "combo", "mine"]
    inactive_color = "#6E7F96"
    active_color = "#C8AA6E"

    for name in icons:
        write_png(os.path.join(OUT_DIR, f"{name}.png"), SIZE, SIZE, render_icon(name, inactive_color, False))
        write_png(os.path.join(OUT_DIR, f"{name}-active.png"), SIZE, SIZE, render_icon(name, active_color, True))
    print(f"Generated {len(icons) * 2} TabBar icons in {OUT_DIR}")


if __name__ == "__main__":
    main()
