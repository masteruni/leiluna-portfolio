"""Draws the site's moons and planets (the .webp files beside this one). Needs Python with numpy and Pillow:

    python3 src/assets/moons/draw.py

One ground for all of them: the same seas, craters and rays, lit by a sun that moves, so every moon on the page is the
same moon. The pink moon at the end of the page (components/MoonRise.tsx) is drawn live from the same kind of relief.
"""

from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).parent


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ── noise on the sphere, so nothing stretches towards the edge ──
TABLE = np.random.default_rng(11).random((64, 64, 64))


def noise(p):
    i = np.floor(p).astype(int)
    f = p - i
    u = f * f * (3 - 2 * f)
    v = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (u[..., 0] if dx else 1 - u[..., 0]) * (u[..., 1] if dy else 1 - u[..., 1]) * (u[..., 2] if dz else 1 - u[..., 2])
                v = v + w * TABLE[(i[..., 0] + dx) % 64, (i[..., 1] + dy) % 64, (i[..., 2] + dz) % 64]
    return v


def fbm(p, octaves=6, gain=0.5):
    v, a, total = 0, 1.0, 0
    for _ in range(octaves):
        v = v + a * noise(p)
        total += a
        p = p * 2.03 + 17.3
        a *= gain
    return v / total


def ball(size):
    """The visible half of the sphere: a unit vector for every pixel, and how much of the pixel it covers."""
    c = (np.arange(size) + 0.5) / size * 2 - 1
    x, y = np.meshgrid(c, -c)
    margin = 1.004
    x, y = x * margin, y * margin
    r = np.hypot(x, y)
    cover = np.clip((1 - r) * size / 2 / margin + 0.5, 0, 1)
    k = np.minimum(1, 0.9999 / np.maximum(r, 1e-6))
    x, y = x * k, y * k
    return np.stack([x, y, np.sqrt(1 - x * x - y * y)], -1), cover


# The seas, roughly where they are on the real moon: x, y (from the centre, up is positive), half-width, half-height, tilt.
SEAS = [
    (-0.34, 0.45, 0.27, 0.23, 10), (0.15, 0.42, 0.18, 0.16, 0), (0.32, 0.18, 0.23, 0.15, -25), (0.66, 0.35, 0.09, 0.12, -10),
    (-0.6, 0.1, 0.2, 0.42, -8), (-0.42, -0.1, 0.27, 0.22, 20), (-0.58, -0.32, 0.1, 0.1, 0), (0.38, -0.14, 0.09, 0.09, 0),
    (0.57, 0.0, 0.11, 0.18, 12), (-0.2, -0.28, 0.24, 0.14, -14), (-0.03, 0.2, 0.12, 0.07, 8), (-0.05, 0.77, 0.42, 0.045, 2),
]


def surface(size):
    """The ground: how pale it is, and its height."""
    n, cover = ball(size)
    x, y = n[..., 0], n[..., 1]
    # shores broken up by noise at several sizes, so they read as old lava and not as ovals
    wx = x + 0.16 * (fbm(n * 3.1 + 5) - 0.5) + 0.07 * (fbm(n * 11 + 9) - 0.5)
    wy = y + 0.16 * (fbm(n * 3.1 + 31) - 0.5) + 0.07 * (fbm(n * 11 + 47) - 0.5)
    field = np.zeros_like(x)
    for sx, sy, a, b, tilt in SEAS:
        t = np.radians(tilt)
        dx, dy = wx - sx, wy - sy
        u, v = (dx * np.cos(t) + dy * np.sin(t)) / a, (-dx * np.sin(t) + dy * np.cos(t)) / b
        field = np.maximum(field, 1 - (u * u + v * v))
    sea = smooth(-0.3, 0.42, field + 0.5 * (fbm(n * 6.5 + 3) - 0.5))

    # craters: many small, few large, sparser on the seas
    rng = np.random.default_rng(23)
    height = 0.02 * (fbm(n * 7, 7, 0.62) - 0.5) * (1 - 0.55 * sea)
    bright = np.zeros_like(x)
    spots = rng.normal(size=(5200, 3))
    spots /= np.linalg.norm(spots, axis=1, keepdims=True)
    spots = spots[spots[:, 2] > -0.05]
    radii = np.minimum(0.0085 * rng.random(len(spots)) ** -0.5, 0.085)
    step = 2 * 1.004 / size
    for c, r, luck in zip(spots, radii, rng.random(len(spots))):
        cx, cy = int((c[0] + 1.004) / step), int((1.004 - c[1]) / step)
        if luck < 0.72 * sea[min(max(cy, 0), size - 1), min(max(cx, 0), size - 1)]:
            continue
        reach = int(r * 2.4 / step) + 2
        y0, y1, x0, x1 = max(cy - reach, 0), min(cy + reach, size), max(cx - reach, 0), min(cx + reach, size)
        if y0 >= y1 or x0 >= x1:
            continue
        d = np.linalg.norm(n[y0:y1, x0:x1] - c, axis=-1) / r
        d = d * (1 + 0.22 * (noise(n[y0:y1, x0:x1] * (1.6 / r)) - 0.5))
        bowl = np.where(d < 1, (d * d - 1) * 0.3, 0)
        rim = 0.13 * np.exp(-((d - 1) ** 2) * np.where(d < 1, 60, 9))
        peak = 0.12 * np.exp(-(d**2) * 40) if r > 0.045 else 0
        height[y0:y1, x0:x1] += r * (bowl + rim + peak) * (0.55 + 0.45 * luck)
        if luck > 0.965:  # a young crater, in a splash of paler dust
            bright[y0:y1, x0:x1] += 0.3 * np.exp(-(d**2) * 1.1)

    # Tycho and two smaller ones: long pale rays from the bright crater near the bottom
    for px, py, r, reach, power in [(-0.09, -0.66, 0.045, 0.95, 0.55), (-0.32, 0.08, 0.035, 0.3, 0.4), (-0.56, 0.12, 0.022, 0.2, 0.4)]:
        c = np.array([px, py, np.sqrt(1 - px * px - py * py)])
        e = np.cross([0, 1, 0], c)
        e /= np.linalg.norm(e)
        u = np.cross(c, e)
        d = n - c
        far = np.linalg.norm(d, axis=-1)
        ang = np.arctan2(d @ u, d @ e)
        ring = np.stack([np.cos(ang) * 5, np.sin(ang) * 5, far * 1.4], -1)
        rays = smooth(0.56, 0.85, fbm(ring + 71 * r * 100, 4, 0.7))
        bright += power * (rays * np.exp(-far / (reach * 0.42)) + 0.9 * np.exp(-((far / (r * 1.9)) ** 2)))
        q = far / r
        height += r * (np.where(q < 1, (q * q - 1) * 0.3, 0) + 0.13 * np.exp(-((q - 1) ** 2) * np.where(q < 1, 60, 9)))

    pale = 0.86 + 0.34 * (fbm(n * 4.3 + 60, 6, 0.6) - 0.5) + 0.2 * (fbm(n * 26, 4, 0.7) - 0.5)
    lava = 0.4 + 0.3 * (fbm(n * 3.4 + 80, 6, 0.6) - 0.5)
    albedo = pale * (1 - sea) + lava * sea
    albedo = albedo + (1.03 - albedo) * np.clip(bright, 0, 1) * 0.8
    return n, cover, albedo, height


def ramp(v, stops):
    at = [s[0] for s in stops]
    rgb = np.array([[int(s[1][i : i + 2], 16) for i in (1, 3, 5)] for s in stops], float)
    return np.stack([np.interp(v, at, rgb[:, i]) for i in range(3)], -1)


# Moonlight that passes through the site's plum on its way into the night, and the pink of the contact moon.
MOONLIGHT = [(0, "#0f080d"), (0.1, "#241320"), (0.26, "#5d434f"), (0.46, "#a28f91"), (0.68, "#d8ccc7"), (0.88, "#f3ebe5"), (1.08, "#fffcf8")]
ROSE = [(0, "#0f060b"), (0.12, "#35101f"), (0.36, "#8f3458"), (0.6, "#d95f84"), (0.82, "#f08fa9"), (1.08, "#fde3e8")]


def light(ground, lit, tilt=14, relief=1.35):
    """How bright every point is with the sun placed so that `lit` (0 to 1) of the disc is in daylight, from the right."""
    n, _, albedo, height = ground
    size = n.shape[0]
    step = 2 * 1.004 / size
    gy, gx = np.gradient(height, step)
    g = np.stack([gx, -gy, np.zeros_like(gx)], -1)
    g -= (g * n).sum(-1, keepdims=True) * n
    # (the relief flattens at the very edge, where craters are thinner than a pixel)
    bump = n - g * relief * smooth(0.03, 0.4, n[..., 2])[..., None]
    bump /= np.linalg.norm(bump, axis=-1, keepdims=True)
    a = np.arccos(2 * lit - 1)
    t = np.radians(tilt)
    sun = np.array([np.sin(a) * np.cos(t), -np.sin(a) * np.sin(t), np.cos(a)])
    base = (n * sun).sum(-1)
    slope = np.clip((bump * sun).sum(-1), 0, 1)
    # a moon is nearly as bright at its edge as in its middle: dust scatters light straight back
    dust = 2 * slope / (slope + np.maximum(n[..., 2], 0.05) + 0.08)
    day = (0.66 * np.minimum(dust, 1.25) + 0.5 * slope) * smooth(-0.05, 0.16, base)
    return albedo * day * 1.02 + 0.07 * albedo  # and a little earthlight on the night side


def save(name, rgb, cover, size):
    grain = np.random.default_rng(3).random(rgb.shape[:2])[..., None] - 0.5
    out = np.concatenate([np.clip(rgb + grain * 3, 0, 255), cover[..., None] * 255], -1)
    Image.fromarray(out.round().astype(np.uint8), "RGBA").resize((size, size), Image.LANCZOS).save(OUT / f"{name}.webp", quality=86, alpha_quality=95, method=6)


def giant(name, seed, stops, bands, storm=None):
    """A gas planet: bands of cloud that curl into each other."""
    n, cover = ball(768)
    t = np.radians(-14)
    lat = n[..., 1] * np.cos(t) - n[..., 0] * np.sin(t)
    lon = n[..., 0] * np.cos(t) + n[..., 1] * np.sin(t)
    q = np.stack([lon * 1.6, lat * 7, n[..., 2] * 1.6], -1) + seed
    curl = fbm(q + 2.2 * fbm(q * 1.4, 4)[..., None], 6, 0.58) - 0.5
    lat = lat + 0.13 * curl
    tone = noise(np.stack([lat * bands + seed, np.zeros_like(lat) + 0.3, np.zeros_like(lat) + seed], -1))
    tone = smooth(0.12, 0.88, tone) + 0.42 * curl + 0.12 * (fbm(q * 5, 4, 0.7) - 0.5)
    if storm:
        sx, sy, w, h = storm
        d = np.hypot((lon - sx) / w, (lat - sy) / h)
        tone = tone * (1 - np.exp(-(d**4))) + np.exp(-(d**4)) * (0.3 + 0.16 * curl)
    save(name, ramp(np.clip(tone, 0, 1), stops) * (0.6 + 0.4 * n[..., 2:] ** 0.45), cover, 384)


if __name__ == "__main__":
    ground = surface(2048)
    save("full", ramp(light(ground, 0.985, relief=0.8), MOONLIGHT), ground[1], 1024)
    save("rose", ramp(light(ground, 0.9, relief=1.1), ROSE), ground[1], 640)
    ground = surface(1280)
    for i, lit in enumerate([0.09, 0.3, 0.52, 0.8]):
        save(f"phase-{i + 1}", ramp(light(ground, lit), MOONLIGHT), ground[1], 640)
    # two small worlds for Services share the ground, lit from the front: their shadow is laid over them in CSS
    save("world-1", ramp(light(ground, 1, relief=0.8), MOONLIGHT), ground[1], 384)
    save("world-4", ramp(light(ground, 1, relief=0.8) * 0.86, ROSE), ground[1], 384)
    giant("world-2", 4.0, [(0, "#a8335f"), (0.35, "#d8517a"), (0.62, "#ee86a2"), (1, "#fbd3dc")], 6.4)
    giant("world-3", 21.0, [(0, "#c98a9d"), (0.4, "#e8b9c6"), (0.7, "#f7dfe4"), (1, "#fff6f4")], 6.2)
    giant("world-5", 33.0, [(0, "#4f2540"), (0.4, "#8a4a6a"), (0.7, "#c58aa0"), (1, "#f3d9da")], 7.0, storm=(0.26, -0.3, 0.2, 0.1))
