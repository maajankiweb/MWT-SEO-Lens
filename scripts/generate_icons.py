import math
import os
import struct
import zlib


def write_png(path: str, width: int, height: int, rgba_bytes: bytes) -> None:
    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack("!I", len(data)) + tag + data + struct.pack("!I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    raw_rows = bytearray()
    stride = width * 4
    for y in range(height):
        raw_rows.append(0)  # filter type 0
        raw_rows.extend(rgba_bytes[y * stride : (y + 1) * stride])

    ihdr = struct.pack("!IIBBBBB", width, height, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw_rows), 9)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(png)


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * max(0.0, min(1.0, t))


def render_icon(size: int) -> bytes:
    scale = 4
    ss = size * scale
    buf = bytearray(size * size * 4)

    cx = ss * 0.45
    cy = ss * 0.45
    r_outer = ss * 0.23
    r_inner = ss * 0.145
    corner_r = ss * 0.24

    for py in range(size):
        for px in range(size):
            r_acc = g_acc = b_acc = a_acc = 0.0
            for sy in range(scale):
                for sx in range(scale):
                    x = px * scale + sx + 0.5
                    y = py * scale + sy + 0.5

                    # Rounded square SDF
                    dx = max(abs(x - ss / 2) - (ss / 2 - corner_r), 0.0)
                    dy = max(abs(y - ss / 2) - (ss / 2 - corner_r), 0.0)
                    dist_rect = math.hypot(dx, dy) - corner_r

                    if dist_rect > 0.5:
                        continue

                    # Background gradient (#101522 -> #171B30)
                    t_bg = (x + y) / (2.0 * ss)
                    bg_r = lerp(16, 23, t_bg)
                    bg_g = lerp(21, 27, t_bg)
                    bg_b = lerp(34, 48, t_bg)

                    # Subtle outer border glow
                    cr, cg, cb = bg_r, bg_g, bg_b
                    if -ss * 0.03 < dist_rect <= 0.5:
                        cr = lerp(bg_r, 139, 0.45)
                        cg = lerp(bg_g, 92, 0.45)
                        cb = lerp(bg_b, 246, 0.45)

                    # Lens ring
                    d_lens = math.hypot(x - cx, y - cy)
                    t_grad = (x + y) / (2.0 * ss)
                    ring_r = lerp(139, 34, t_grad)
                    ring_g = lerp(92, 211, t_grad)
                    ring_b = lerp(246, 238, t_grad)

                    if r_inner <= d_lens <= r_outer:
                        cr, cg, cb = ring_r, ring_g, ring_b
                    elif d_lens < r_inner:
                        # Subtle inner cyan tint
                        cr = lerp(bg_r, 34, 0.14)
                        cg = lerp(bg_g, 211, 0.14)
                        cb = lerp(bg_b, 238, 0.14)

                    # Magnifier handle from (0.60, 0.60) to (0.78, 0.78)
                    hx0, hy0 = ss * 0.59, ss * 0.59
                    hx1, hy1 = ss * 0.78, ss * 0.78
                    vx, vy = hx1 - hx0, hy1 - hy0
                    wx, wy = x - hx0, y - hy0
                    proj = max(0.0, min(1.0, (wx * vx + wy * vy) / (vx * vx + vy * vy)))
                    px_h = hx0 + proj * vx
                    py_h = hy0 + proj * vy
                    if math.hypot(x - px_h, y - py_h) <= ss * 0.048:
                        cr, cg, cb = 34, 211, 238

                    r_acc += cr
                    g_acc += cg
                    b_acc += cb
                    a_acc += 255.0

            samples = scale * scale
            idx = (py * size + px) * 4
            buf[idx] = int(r_acc / samples)
            buf[idx + 1] = int(g_acc / samples)
            buf[idx + 2] = int(b_acc / samples)
            buf[idx + 3] = int(a_acc / samples)

    return bytes(buf)


def main() -> None:
    out_dir = os.path.join(os.path.dirname(__file__), "..", "public", "icons")
    os.makedirs(out_dir, exist_ok=True)
    for size in (16, 48, 128):
        rgba = render_icon(size)
        write_png(os.path.join(out_dir, f"icon{size}.png"), size, size, rgba)
        print(f"Generated icon{size}.png")


if __name__ == "__main__":
    main()
