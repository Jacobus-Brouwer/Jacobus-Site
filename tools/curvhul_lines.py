"""Draws the line field at the top of the CurvHul page.

One line, copied again and again. Each copy is drawn from the curvature of
the line before it, plus a few small new bends, so the defects compound
from left to right. Writes quartz/static/curvhul-lines.svg.

    python3 tools/curvhul_lines.py
"""
import math
import random

W, H = 1200, 440  # drawing size; the page crops it to fit
LINES = 62
SEED = 7
STEPS = 230  # points along each line


def main():
    rng = random.Random(SEED)
    ds = (H + 80) / STEPS
    kappa = [0.0] * STEPS  # curvature along the line, per pixel of length
    paths = []
    for i in range(LINES):
        # this copy keeps every earlier defect and adds two new ones: small
        # S-bends (a bend one way, then back), so a line wanders but does not lean
        for _ in range(2):
            centre = rng.uniform(0, STEPS)
            width = rng.uniform(5, 18)
            amp = rng.gauss(0, 0.0021)
            for j in range(STEPS):
                u = (j - centre) / width
                kappa[j] += amp * -2 * u * math.exp(-u * u)
        x0 = 20 + i * (W - 40) / (LINES - 1)
        x, y, theta = x0, -20.0, math.pi / 2
        pts = [(x, y)]
        for j in range(STEPS):
            theta += kappa[j] * ds
            x += math.cos(theta) * ds
            y += math.sin(theta) * ds
            pts.append((x, y))
        d = "M" + " L".join(f"{px:.1f} {py:.1f}" for px, py in pts[::2])
        paths.append(f'<path d="{d}"/>')
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" '
        f'preserveAspectRatio="xMidYMid slice">'
        f'<g fill="none" stroke="#efefef" stroke-width="1.1" stroke-opacity="0.78" '
        f'stroke-linecap="round" stroke-linejoin="round">'
        + "".join(paths)
        + "</g></svg>\n"
    )
    with open("quartz/static/curvhul-lines.svg", "w") as f:
        f.write(svg)
    print(f"{LINES} lines, {len(svg) // 1024} KB")


if __name__ == "__main__":
    main()
