/**
 * What the tokens can stand as. Each builder returns N points of six floats:
 * x, y, z (about -1 to 1), brightness, heat (0 ink, 1 accent) and size.
 */
export type ShapeName =
    | 'terrain' | 'layers' | 'city' | 'cantor' | 'quant' | 'bars' | 'dossier' | 'section' | 'bubble'
    | 'wave' | 'braces' | 'scan' | 'chip' | 'ladder' | 'winter' | 'ball' | 'monitor' | 'seal' | 'field' | 'at';
export const STRIDE = 6;

const seeded = (seed: number) => () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
};

type Put = (x: number, y: number, z: number, shade: number, heat?: number, size?: number) => void;

/* Collects points, then deals exactly n of them out in a shuffled order, so
   a morph sends every token somewhere new instead of sliding in rows. */
const collect = (n: number, seed: number, fill: (put: Put, rand: () => number) => void) => {
    const rand = seeded(seed);
    const pts: number[][] = [];
    fill((x, y, z, shade, heat = 0, size = 1) => void pts.push([x, y, z, shade, heat, size]), rand);
    for (let i = pts.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [pts[i], pts[j]] = [pts[j], pts[i]];
    }
    const out = new Float32Array(n * STRIDE);
    for (let i = 0; i < n; i++) {
        /* Tokens a shape has no place for drift around it, barely lit. */
        const p = pts[i] ?? [(rand() - 0.5) * 5, (rand() - 0.5) * 3, (rand() - 0.5) * 3, 0.06 + rand() * 0.12, 0, 0.8];
        out.set(p, i * STRIDE);
    }
    return out;
};

const raster = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    draw(g);
    return g.getImageData(0, 0, w, h).data;
};

/** A flat drawing given thickness: a lit front, a dim back, solid edges. */
const glyphs = (n: number, seed: number, depth: number, draw: (g: CanvasRenderingContext2D, s: number) => void) => {
    const S = 220;
    const px = raster(S, S, (g) => {
        g.fillStyle = '#fff';
        g.strokeStyle = '#fff';
        draw(g, S);
    });
    const on = (x: number, y: number) => x >= 0 && y >= 0 && x < S && y < S && px[(y * S + x) * 4 + 3] > 120;
    const face: [number, number][] = [];
    const edge: [number, number][] = [];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        if (!on(x, y)) continue;
        face.push([x, y]);
        if (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1)) edge.push([x, y]);
    }
    return collect(n, seed, (put, rand) => {
        const at = (list: [number, number][]) => {
            const [x, y] = list[Math.floor(rand() * list.length)];
            return [((x + rand()) / S) * 2 - 1, 1 - ((y + rand()) / S) * 2] as const;
        };
        for (let i = 0; i < n * 0.95; i++) {
            const r = rand();
            if (r < 0.56) { const [x, y] = at(face); put(x, y, depth / 2, 0.75 + rand() * 0.25); }
            else if (r < 0.9) { const [x, y] = at(edge); put(x, y, (rand() - 0.5) * depth, 0.5 + rand() * 0.2, rand() < 0.35 ? 1 : 0); }
            else { const [x, y] = at(face); put(x, y, -depth / 2, 0.25); }
        }
    });
};

/* Ridges with a valley between them. Used for the range and for the walk
   down it, so the path really is gradient descent on this surface. */
const height = (x: number, z: number) => {
    let sum = 0;
    let amp = 0.62;
    let f = 0.85;
    for (let o = 0; o < 6; o++) {
        const n = Math.sin(x * f + o * 1.7 + Math.sin(z * f * 0.9 + o) * 1.1) * Math.cos(z * f * 1.1 - o * 2.3 + Math.sin(x * f * 0.7) * 0.8);
        sum += amp * (1 - Math.abs(n));
        amp *= 0.47;
        f *= 1.95;
    }
    const back = Math.min(1, Math.max(0, (1.1 - z) / 2.1));
    return (sum - 0.62) * (0.16 + 1.55 * back) + 0.03 * x * x;
};

/** The Himalaya as a loss landscape, and one descent into its minimum. */
const terrain = (n: number) => collect(n, 7, (put, rand) => {
    const rows = Math.floor(Math.sqrt(n * 0.9 / 2.3));
    const cols = Math.floor(rows * 2.3);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = ((c + (r % 2) * 0.5) / cols - 0.5) * 6.4;
        const z = 1.9 - (r / rows) * 3.9;
        const y = height(x, z);
        const lit = (height(x - 0.05, z) - height(x + 0.05, z)) * 5;
        const snow = Math.max(0, Math.min(1, (y - 0.42) * 2.4));
        const front = Math.min(1, Math.max(0.12, (1.5 - z) / 1.6));
        put(x, y - 0.35, z, Math.min(1, Math.max(0.12, 0.5 + lit * 0.75 + snow * 0.7)) * front, 0, 0.9 + snow * 0.4);
    }
    let x = 0.15;
    let z = -0.75;
    /* Start from the highest ground nearby, then follow the slope down. */
    for (let i = 0; i < 80; i++) {
        const gx = height(x + 0.02, z) - height(x - 0.02, z);
        const gz = height(x, z + 0.02) - height(x, z - 0.02);
        x += gx * 0.5; z += gz * 0.5;
    }
    let vx = 0.004;
    let vz = 0.012;
    const steps = 420;
    const each = Math.max(2, Math.floor((n * 0.07) / steps));
    for (let i = 0; i < steps; i++) {
        const gx = height(x + 0.02, z) - height(x - 0.02, z);
        const gz = height(x, z + 0.02) - height(x, z - 0.02);
        vx = vx * 0.88 - gx * 0.0035;
        vz = vz * 0.88 - gz * 0.0035 + 0.00025;
        x += vx; z += vz;
        for (let k = 0; k < each; k++) put(x + (rand() - 0.5) * 0.022, height(x, z) - 0.32 + (rand() - 0.5) * 0.02, z, 1, 1, 1.15);
    }
});

/* The surface of a box, evenly covered, with its edges drawn brighter. */
const box = (put: Put, rand: () => number, c: number[], h: number[], count: number, shade: number, hot = 0) => {
    for (let i = 0; i < count; i++) {
        const p = [rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1];
        const a = Math.floor(rand() * 3);
        p[a] = rand() < 0.5 ? -1 : 1;
        const edge = rand() < 0.62;
        if (edge) {
            /* Along one axis only, the longer ones more often. */
            let pick = rand() * (h[0] + h[1] + h[2]);
            const free = (pick -= h[0]) < 0 ? 0 : (pick -= h[1]) < 0 ? 1 : 2;
            for (let k = 0; k < 3; k++) p[k] = k === free ? rand() * 2 - 1 : rand() < 0.5 ? -1 : 1;
        }
        put(c[0] + p[0] * h[0], c[1] + p[1] * h[1], c[2] + p[2] * h[2], shade * (edge ? 1 : 0.42), rand() < hot ? 1 : 0, edge ? 1 : 0.85);
    }
};

/** A company of many buildings, one of them lit. */
const city = (n: number) => collect(n, 43, (put, rand) => {
    const side = 7;
    const each = Math.floor((n * 0.95) / (side * side));
    for (let i = 0; i < side; i++) for (let j = 0; j < side; j++) {
        const x = (i - 3) * 0.3;
        const z = (j - 3) * 0.3;
        const tall = 0.14 + Math.pow(rand(), 1.7) * 0.62 * (1.25 - Math.hypot(x, z) * 0.7);
        const lit = i === 4 && j === 4;
        box(put, rand, [x, -0.75 + (lit ? 0.9 : tall), z], [0.1, lit ? 0.9 : tall, 0.1], lit ? each * 2 : each * 0.98, lit ? 1 : 0.8, lit ? 1 : 0.03);
    }
});

/** Cantor dust itself: cubes with the middle third taken out, three times. */
const cantor = (n: number) => collect(n, 47, (put, rand) => {
    const each = Math.floor((n * 0.96) / 512);
    const at = [-1, 1];
    for (const a of at) for (const b of at) for (const c of at)
        for (const d of at) for (const e of at) for (const f of at)
            for (const g of at) for (const h of at) for (const k of at) {
                const p = [a * 2 / 3 + d * 2 / 9 + g * 2 / 27, b * 2 / 3 + e * 2 / 9 + h * 2 / 27, c * 2 / 3 + f * 2 / 9 + k * 2 / 27].map((v) => v * 0.86);
                box(put, rand, p, [0.032, 0.032, 0.032], each, 1, a === 1 && b === 1 && c === 1 && d === 1 ? 0.8 : 0);
            }
});

/** Quantization: the same model, made smaller three times. */
const quant = (n: number) => collect(n, 53, (put, rand) => {
    let x = -0.94;
    [0.56, 0.36, 0.23, 0.14].forEach((h, i) => {
        x += i ? h + 0.14 : 0;
        const cells = 3;
        const cell = h / cells;
        for (let a = 0; a < cells; a++) for (let b = 0; b < cells; b++) for (let c = 0; c < cells; c++) {
            if (a === 1 && b === 1 && c === 1) continue;
            box(put, rand, [x + (a * 2 - 2) * cell, -0.5 + h + (b * 2 - 2) * cell, (c * 2 - 2) * cell], [cell * 0.84, cell * 0.84, cell * 0.84], (n * [0.5, 0.25, 0.13, 0.08][i]) / 26, 1, i === 3 ? 1 : 0.02);
        }
        x += h;
    });
});

/** A dashboard: rows of bars, the last row rising. */
const bars = (n: number) => collect(n, 59, (put, rand) => {
    const cols = 11;
    const rows = 4;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const h = r === 3 ? 0.08 + (c / 10) ** 1.6 * 0.72 : 0.1 + 0.3 * Math.abs(Math.sin(c * 1.3 + r * 2.1)) + rand() * 0.1;
        box(put, rand, [(c - 5) * 0.19, -0.7 + h, (r - 1.5) * 0.36], [0.062, h, 0.062], (n * 0.95) / (cols * rows), r === 3 ? 1 : 0.72, r === 3 ? 0.9 : 0);
    }
});

/** The ladder in the joke: rungs in the wrong order, some not there yet. */
const ladder = (n: number) => collect(n, 61, (put, rand) => {
    for (const x of [-0.34, 0.34]) box(put, rand, [x, 0, 0], [0.045, 1.05, 0.045], n * 0.15, 1);
    for (let i = 0; i < 9; i++) {
        const off = [2, 5, 7].includes(i);
        box(put, rand, [off ? (i % 2 ? 0.75 : -0.7) : 0, -0.88 + i * 0.22, off ? 0.35 : 0], [0.32, 0.032, 0.045], n * 0.05, 1, off ? 1 : 0);
    }
    for (let i = 0; i < n * 0.2; i++) {
        const a = rand() * 6.283;
        const r = 0.75 + rand() * 0.9;
        put(Math.cos(a) * r, (rand() - 0.5) * 2.5, Math.sin(a) * r, 0.2 + rand() * 0.3, 0, 0.9);
    }
});

/** A snowflake, and the winter it came with. Small tokens fall. */
const winter = (n: number) => {
    const flake = glyphs(Math.floor(n * 0.7), 79, 0.16, (g, s) => {
        g.lineWidth = s * 0.042;
        g.lineCap = 'round';
        for (let k = 0; k < 6; k++) {
            g.save();
            g.translate(s / 2, s / 2);
            g.rotate((k * Math.PI) / 3);
            g.beginPath();
            g.moveTo(0, 0); g.lineTo(0, -s * 0.46);
            for (const [at, len] of [[0.17, 0.09], [0.28, 0.12], [0.39, 0.07]]) {
                g.moveTo(-s * len, -s * (at + len * 0.75)); g.lineTo(0, -s * at); g.lineTo(s * len, -s * (at + len * 0.75));
            }
            g.stroke();
            g.restore();
        }
    });
    const snow = collect(n - Math.floor(n * 0.7), 83, (put, rand) => {
        for (let i = 0; i < n * 0.3; i++) put((rand() - 0.5) * 6, (rand() - 0.5) * 3.2, (rand() - 0.5) * 3, 0.35 + rand() * 0.65, 0, 0.5);
    });
    const all = new Float32Array(n * STRIDE);
    all.set(flake);
    all.set(snow, flake.length);
    return all;
};

/** A football: a sphere, with its twelve dark patches picked out. */
const ball = (n: number) => collect(n, 89, (put) => {
    const g = (1 + Math.sqrt(5)) / 2;
    const l = Math.hypot(1, g);
    const patches: number[][] = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) patches.push([0, a / l, (b * g) / l], [a / l, (b * g) / l, 0], [(b * g) / l, 0, a / l]);
    const count = n * 0.95;
    for (let i = 0; i < count; i++) {
        const y = 1 - (2 * (i + 0.5)) / count;
        const r = Math.sqrt(1 - y * y);
        const a = i * 2.399963;
        const v = [Math.cos(a) * r, y, Math.sin(a) * r];
        const near = patches.map((p) => p[0] * v[0] + p[1] * v[1] + p[2] * v[2]).sort((c, d) => d - c);
        const patch = near[0] > 0.925;
        const seam = !patch && near[0] - near[1] < 0.022;
        put(v[0] * 0.95, v[1] * 0.95, v[2] * 0.95, patch ? 1 : seam ? 0.95 : 0.3, patch ? 1 : 0, 0.9);
    }
});

/** A model, layer by layer: plates of weights with a pass running through. */
const layers = (n: number) => collect(n, 11, (put, rand) => {
    const plates = 7;
    const side = Math.floor(Math.sqrt((n * 0.96) / plates));
    for (let k = 0; k < plates; k++) {
        const px = rand() * 9;
        const py = rand() * 9;
        const z = (k / (plates - 1)) * 2.3 - 1.15;
        const size = 1.5 - Math.abs(k - 3) * 0.06;
        for (let i = 0; i < side; i++) for (let j = 0; j < side; j++) {
            const u = i / (side - 1);
            const v = j / (side - 1);
            const block = Math.sin(Math.floor(u * 8) * 2.1 + px) * Math.cos(Math.floor(v * 8) * 1.7 + py);
            const rim = i === 0 || j === 0 || i === side - 1 || j === side - 1;
            put((u - 0.5) * size, (v - 0.5) * size, z, rim ? 1 : 0.14 + 0.75 * Math.max(0, block) + rand() * 0.08, block > 0.82 ? 1 : 0, rim ? 1 : 0.8);
        }
    }
});

/** The processor it all runs on. Lies in the x, y plane; the pose tilts it. */
const chip = (n: number) => {
    const mark = raster(90, 90, (g) => {
        g.fillStyle = '#fff';
        g.font = '800 58px "Archivo Variable", sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('AI', 45, 49);
    });
    return collect(n, 13, (put, rand) => {
        const slab = (half: number, z: number, count: number, shade: () => number) => {
            const side = Math.floor(Math.sqrt(count));
            for (let i = 0; i < side; i++) for (let j = 0; j < side; j++) {
                put((i / (side - 1) * 2 - 1) * half, (j / (side - 1) * 2 - 1) * half, z, shade(), 0, 0.85);
            }
        };
        const wall = (half: number, z1: number, z2: number, count: number, heat: number) => {
            for (let i = 0; i < count; i++) {
                const t = rand() * 2 - 1;
                const s = rand() < 0.5 ? half : -half;
                const z = z1 + (z2 - z1) * rand();
                if (rand() < 0.5) put(t * half, s, z, 0.9, heat); else put(s, t * half, z, 0.9, heat);
            }
        };
        slab(0.78, 0, n * 0.26, () => 0.2 + rand() * 0.15);
        wall(0.78, -0.09, 0, n * 0.07, 0);
        const side = Math.floor(Math.sqrt(n * 0.3));
        for (let i = 0; i < side; i++) for (let j = 0; j < side; j++) {
            const u = i / (side - 1);
            const v = j / (side - 1);
            const lit = mark[(Math.floor((1 - v) * 89) * 90 + Math.floor(u * 89)) * 4 + 3] > 120;
            put((u - 0.5) * 0.9, (v - 0.5) * 0.9, 0.2, lit ? 1 : 0.22, lit ? 1 : 0, lit ? 1.1 : 0.8);
        }
        wall(0.45, 0, 0.2, n * 0.08, 0);
        const pins = 14;
        const each = Math.floor((n * 0.2) / (pins * 4));
        for (let s = 0; s < 4; s++) for (let k = 0; k < pins; k++) for (let i = 0; i < each; i++) {
            const a = ((k + 0.5) / pins) * 1.4 - 0.7 + (rand() - 0.5) * 0.035;
            const out = 0.78 + (i / each) * 0.3;
            const z = i / each > 0.6 ? -0.16 : -0.05;
            const [x, y] = s === 0 ? [a, out] : s === 1 ? [a, -out] : s === 2 ? [out, a] : [-out, a];
            put(x, y, z, 0.85, k % 5 === 0 ? 1 : 0);
        }
    });
};

/** A regulatory file: sheets of text, one verified figure on each. */
const dossier = (n: number) => collect(n, 17, (put, rand) => {
    const sheets = 8;
    const rows = 26;
    const cols = Math.floor((n * 0.9) / (sheets * (rows + 6)));
    for (let k = 0; k < sheets; k++) {
        const z = 0.75 - k * 0.22;
        const dx = k * 0.075 - 0.26;
        const dy = k * 0.05 - 0.17;
        const dim = 1 - k * 0.085;
        for (let r = 0; r < rows; r++) {
            const y = 0.88 - (r / (rows - 1)) * 1.76;
            const edge = r === 0 || r === rows - 1;
            const end = edge ? 1 : r % 6 === 5 ? 0 : 0.55 + rand() * 0.36;
            const hot = !edge && (r * 7 + k * 5) % 19 === 0;
            for (let c = 0; c < cols; c++) {
                const u = c / (cols - 1);
                const margin = !edge && (u < 0.09 || u > 0.92);
                if (!edge && (u > end || margin)) continue;
                put((u - 0.5) * 1.3 + dx, y + dy, z, (edge ? 1 : hot ? 1 : 0.62) * dim, hot ? 1 : 0, hot ? 1.1 : 0.9);
            }
        }
        for (let i = 0; i < cols * 2; i++) put((i % 2 ? 0.65 : -0.65) + dx, 0.88 - ((i >> 1) / cols) * 1.76 + dy, z, dim, 0);
    }
});

/** Speech. The shader moves it; here it only gets its columns. */
const wave = (n: number) => collect(n, 19, (put, rand) => {
    const cols = 74;
    const rows = 5;
    const each = Math.floor((n * 0.95) / (cols * rows));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const envelope = Math.sin(Math.PI * u) ** 0.7;
        const h = (0.16 + 0.74 * Math.abs(Math.sin(u * 23 + r * 0.6) * Math.cos(u * 9.1 + r))) * envelope + 0.03;
        for (let i = 0; i < each; i++) {
            const y = ((i + 0.5) / each) * 2 - 1;
            put((u - 0.5) * 2.5, y * h, (r - 2) * 0.3, (1 - Math.abs(r - 2) * 0.27) * (0.55 + 0.45 * Math.abs(y)), r === 2 && rand() < 0.3 ? 1 : 0, 0.95);
        }
    }
});

const field = (n: number) => collect(n, 23, (put, rand) => {
    for (let i = 0; i < n; i++) put((rand() - 0.5) * 7, (rand() - 0.5) * 3.6, (rand() - 0.5) * 4, 0.05 + rand() * 0.16, rand() < 0.03 ? 1 : 0);
});

const glyph = (n: number, seed: number, text: string, size: number, dy = 0) => glyphs(n, seed, 0.34, (g, s) => {
    g.font = `800 ${s * size}px "Archivo Variable", sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, s / 2, s * (0.5 + dy));
});

export const buildShape = (name: ShapeName, n: number): Float32Array => {
    switch (name) {
        case 'terrain': return terrain(n);
        case 'city': return city(n);
        case 'cantor': return cantor(n);
        case 'quant': return quant(n);
        case 'bars': return bars(n);
        case 'ladder': return ladder(n);
        case 'winter': return winter(n);
        case 'ball': return ball(n);
        /* The school computer, and the first program anyone writes on one. */
        case 'monitor': return glyphs(n, 67, 0.34, (g, s) => {
            g.lineWidth = s * 0.055;
            g.beginPath(); g.roundRect(s * 0.06, s * 0.1, s * 0.88, s * 0.62, s * 0.06); g.stroke();
            g.fillRect(s * 0.42, s * 0.74, s * 0.16, s * 0.1);
            g.beginPath(); g.roundRect(s * 0.24, s * 0.84, s * 0.52, s * 0.06, s * 0.02); g.fill();
            g.font = `800 ${s * 0.17}px "Archivo Variable", sans-serif`;
            g.textAlign = 'center';
            g.fillText('HELLO', s / 2, s * 0.39);
            g.fillText('WORLD', s / 2, s * 0.58);
        });
        /* A photo check: a frame's corners round the usual figure. */
        case 'scan': return glyphs(n, 71, 0.3, (g, s) => {
            g.lineWidth = s * 0.05;
            for (const [x, y, a, b] of [[0.1, 0.06, 1, 1], [0.9, 0.06, -1, 1], [0.1, 0.94, 1, -1], [0.9, 0.94, -1, -1]]) {
                g.beginPath();
                g.moveTo(s * x, s * (y + 0.2 * b)); g.lineTo(s * x, s * y); g.lineTo(s * (x + 0.2 * a), s * y);
                g.stroke();
            }
            g.beginPath(); g.ellipse(s * 0.5, s * 0.36, s * 0.13, s * 0.16, 0, 0, 7); g.fill();
            g.beginPath(); g.moveTo(s * 0.22, s * 0.84); g.quadraticCurveTo(s * 0.24, s * 0.58, s * 0.5, s * 0.58); g.quadraticCurveTo(s * 0.76, s * 0.58, s * 0.78, s * 0.84); g.fill();
        });
        case 'seal': return glyphs(n, 73, 0.24, (g, s) => {
            g.beginPath();
            for (let i = 0; i < 48; i++) {
                const a = (i / 48) * Math.PI * 2;
                const r = s * (i % 2 ? 0.33 : 0.39);
                g.lineTo(s * 0.5 + Math.cos(a) * r, s * 0.42 + Math.sin(a) * r);
            }
            g.closePath(); g.fill();
            g.beginPath(); g.moveTo(s * 0.28, s * 0.7); g.lineTo(s * 0.2, s * 0.99); g.lineTo(s * 0.35, s * 0.93); g.lineTo(s * 0.45, s * 0.99); g.lineTo(s * 0.47, s * 0.78); g.fill();
            g.beginPath(); g.moveTo(s * 0.72, s * 0.7); g.lineTo(s * 0.8, s * 0.99); g.lineTo(s * 0.65, s * 0.93); g.lineTo(s * 0.55, s * 0.99); g.lineTo(s * 0.53, s * 0.78); g.fill();
            g.globalCompositeOperation = 'destination-out';
            g.lineWidth = s * 0.075; g.lineCap = g.lineJoin = 'round';
            g.beginPath(); g.moveTo(s * 0.35, s * 0.43); g.lineTo(s * 0.46, s * 0.54); g.lineTo(s * 0.66, s * 0.31); g.stroke();
        });
        case 'layers': return layers(n);
        case 'chip': return chip(n);
        case 'dossier': return dossier(n);
        case 'wave': return wave(n);
        case 'section': return glyph(n, 29, '§', 0.98, 0.02);
        case 'braces': return glyph(n, 31, '{ }', 0.8, 0.02);
        case 'at': return glyph(n, 37, '@', 0.95, 0.02);
        case 'bubble': return glyphs(n, 41, 0.34, (g, s) => {
            g.lineWidth = s * 0.075;
            g.lineJoin = 'round';
            g.beginPath();
            g.roundRect(s * 0.07, s * 0.15, s * 0.86, s * 0.56, s * 0.13);
            g.stroke();
            g.beginPath();
            g.moveTo(s * 0.23, s * 0.68); g.lineTo(s * 0.23, s * 0.92); g.lineTo(s * 0.47, s * 0.7);
            g.closePath();
            g.fill();
            for (const x of [0.3, 0.5, 0.7]) { g.beginPath(); g.arc(s * x, s * 0.43, s * 0.055, 0, 7); g.fill(); }
        });
        default: return field(n);
    }
};
