"""
The bands of the cloth. Each function returns the colour of the stitch at (x, y):
0 empty, R red, K black, G green. The motifs are drawn after Palestinian tatreez:
eight-pointed stars, cypresses, lozenges, amulets and roses.
"""

W = 360  # stitches across
R, K, G = 1, 2, 3


def star(dx, dy, n):
    a, b = abs(dx), abs(dy)

    # eight-pointed star made of eight equal petals
    def petal(u, v):
        return 1 <= v <= n and v <= u <= v + n - 1

    return petal(a, b) or petal(b, a)


def border(x, y, h=9):
    # zigzag
    p = 12
    u = x % p
    t = abs(u - 5.5)
    m = int(t)
    if y in (0, h - 1):
        return K
    if y == 1 or y == h - 2:
        return 0
    yy = y - 2
    H = h - 4
    z = m * (H - 1) // 5
    if yy == z:
        return R
    if yy > z + 1:
        return K
    if yy < z - 1:
        return R if (yy + u) % 2 == 0 else 0
    return 0


def bstar(x, y, h=49, flip=0):
    p = 45 if W % 45 == 0 else 40
    cx = 22
    cy = h // 2
    u = (x + (p // 2 if flip else 0)) % p
    dx, dy = u - cx, y - cy
    d = abs(dx) + abs(dy)
    A, B = (R, K) if not flip else (K, R)
    if star(dx, dy, 9):
        a, b = abs(dx), abs(dy)
        lo = min(a, b)
        hi = max(a, b)
        return A
    if dx == 0 or dy == 0:
        return B if max(abs(dx), abs(dy)) <= 18 else (B if d in (20, 22) else 0)
    if max(abs(dx), abs(dy)) <= 19:
        if d in (23, 24):
            return B
        if 26 <= d <= 33:
            return A if (dx + dy) % 2 == 0 or d % 3 == 0 else B
        if abs(dx) == abs(dy) and d <= 20:
            return 0
        if d < 23:
            return B if (abs(dx) + 2 * abs(dy)) % 3 == 0 and d > 12 else 0
        return 0 if d == 25 else B
    if max(abs(dx), abs(dy)) == 21:
        return B
    if max(abs(dx), abs(dy)) == 23 or abs(dx) == 22:
        return A if (abs(dx) + abs(dy)) % 2 == 0 else 0
    return 0


def cypress(x, y, h=44):
    p = 18
    i = x // p
    u = x % p
    a = int(abs(u - 8.5))
    c = R if i % 4 == 2 else K
    t = y - 3
    if y in (0, h - 1):
        return K
    if t < 0 or y >= h - 2:
        return 0
    prof = [0, 0, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 4, 4, 4, 3, 3, 2]
    if t < len(prof):
        w = prof[t]
        if a <= w:
            if a == 0 and t > 4:
                return (G if c == K else K) if t % 3 else 0
            if a > 0 and (a * 1 + t) % 4 == 0 and a < w:
                return 0
            return c
        if a == w + 1:
            return 0
    elif t < 34 and a <= 0:
        return c
    elif t < 34:
        return 0 if a < 2 else (K if (a + t) % 2 == 0 and t > 30 else 0)
    if t >= 34:
        return (R if (a + t) % 4 == 0 else K) if t < 37 else 0
    e = min(u, p - 1 - u)
    if e <= 1 and 2 <= t <= 27:
        return (R if t % 6 < 3 else 0) if e == 0 else (R if t % 6 == 1 else 0)
    if e + abs(t - 6) <= 3:
        return K
    return 0


def lattice(x, y, h=33):
    p = 24
    u = x % p - 11.5
    v = y - h // 2
    if y in (0, h - 1):
        return R
    if y in (1, h - 2):
        return 0
    d = abs(u) + abs(v)
    k = int(d)
    if k <= 2:
        return R
    if k == 3:
        return 0
    if k <= 6:
        return K
    if k == 7:
        return 0
    if k <= 10:
        return R
    if k == 11:
        return K
    if k == 12:
        return 0
    if k <= 15:
        return K
    if k == 16:
        return G if abs(int(u)) < 2 else 0
    return R if (k % 4) < 3 else K


def amulet(x, y, h=23):
    p = 20
    u = x % p
    a = int(abs(u - 9.5))
    t = y - 2
    if y in (0, h - 1):
        return K
    if t < 0 or y >= h - 2:
        return 0
    H = h - 4
    lim = t * 10 // H
    if a < lim - 1:
        i = t * 2 + a
        if t > H - 5:
            return R
        return R if a % 3 != 2 else 0
    if a == lim or a == lim - 1:
        return 0
    q = 9 - a
    return K if (q + t) % 4 != 3 else 0


def rose(x, y, h=37):
    p = 36
    u = x % p - 17.5
    v = y - h // 2
    a, b = int(abs(u)), abs(v)
    if y in (0, h - 1):
        return K
    if y in (1, h - 2):
        return 0
    r = max(a, b)
    d = a + b
    if d <= 3:
        return G
    if d == 4:
        return 0
    if r <= 11 and d <= 16:
        if a == b:
            return 0
        if d <= 8:
            return R
        if d == 9:
            return K
        return R if not (a in (0,) or b == 0) else K
    if d == 17 and r <= 12:
        return 0
    if 18 <= d <= 20 and r <= 15:
        return K
    if d == 21:
        return 0
    if d <= 24:
        return R if r % 2 == 0 or d == 23 else 0
    if d == 25:
        return 0
    return K if d <= 30 else R


def sw(f):
    return lambda x, y, h: {0: 0, 1: 2, 2: 1, 3: 3}[f(x, y, h)]


def B2(x, y, h):
    c = bstar(x, y, h, 1)
    u = (x + 22) % 45
    dx, dy = abs(u - 22), abs(y - h // 2)
    if c == R and max(dx, dy) >= 20:
        return K
    if c == R and dx + dy >= 26:
        return K if (dx - dy) % 4 != 0 else R
    return c


def L2(x, y, h):
    c = sw(lattice)(x, y, h)
    p = 24
    d = int(abs(x % p - 11.5) + abs(y - h // 2))
    if d <= 2:
        return G
    if c == R and d > 10:
        return K if d <= 15 and d > 12 else c
    return c


def R2(x, y, h):
    c = sw(rose)(x, y, h)
    u = abs(x % 36 - 17.5)
    d = int(u) + abs(y - h // 2)
    if y in (0, h - 1):
        return K
    if c == R and d >= 26:
        return K
    return c


# From top to bottom: motif and height in stitches
BANDS = [
    (border, 9),
    (bstar, 49),
    (border, 9),
    (cypress, 44),
    (L2, 33),
    (border, 9),
    (R2, 37),
    (amulet, 23),
    (B2, 49),
    (border, 9),
    (cypress, 44),
    (L2, 33),
    (border, 9),
    (R2, 37),
    (amulet, 23),
    (border, 9),
]
