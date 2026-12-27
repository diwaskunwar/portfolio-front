import { buildShape, STRIDE, type ShapeName } from './shapes';

/**
 * The token field: one draw call of character sprites that flow from one
 * shape to the next. Plain WebGL2, no library.
 */
export interface Scene {
    shape: ShapeName;
    /** Resting turn, radians. */
    yaw: number;
    pitch: number;
    /** Wide screens: centre across the frame, -1 to 1, and half-height. */
    x: number;
    y?: number;
    size: number;
    ink: string;
    hot: string;
}

const VERT = `#version 300 es
layout(location=0) in vec3 aFrom; layout(location=1) in vec3 aFromLook;
layout(location=2) in vec3 aTo;   layout(location=3) in vec3 aToLook;
layout(location=4) in vec4 aRand;
uniform float uMix, uTime, uDpr, uCell, uBurst, uMotion, uWave, uPass, uSnow;
uniform vec2 uView, uOff, uMouse, uTurn;
uniform float uSize;
out float vAlpha; out float vHeat; flat out float vGlyph;
void main() {
  float m = clamp(uMix * 1.55 - aRand.x * 0.55, 0.0, 1.0);
  float e = m < 0.5 ? 4.0*m*m*m : 1.0 - pow(-2.0*m + 2.0, 3.0) * 0.5;
  float loose = sin(3.14159 * m) * uMotion;
  vec3 p = mix(aFrom, aTo, e);
  vec3 look = mix(aFromLook, aToLook, e);
  /* On the way, the tokens are carried by a slow swirl. */
  vec3 s = p * 1.6 + aRand.yzw * 1.3 + uTime * 0.25;
  p += loose * 0.62 * vec3(sin(s.y*1.9)+cos(s.z*1.3), sin(s.z*1.7)+cos(s.x*1.5), sin(s.x*1.8)+cos(s.y*1.4));
  p.y *= mix(1.0, 0.62 + 0.5*abs(sin(uTime*2.1 + p.x*4.6)) + 0.2*sin(uTime*3.7 - p.x*8.0), uWave);
  /* Snow: the small tokens fall, and come round again at the top. */
  float flake = uSnow * step(aToLook.z, 0.6);
  p.y = mix(p.y, mod(p.y + 1.7 - uTime * (0.16 + 0.2 * aRand.y), 3.4) - 1.7, flake);
  p.x += flake * 0.08 * sin(uTime * 0.8 + aRand.z * 30.0);
  p += uMotion * 0.006 * sin(uTime * (0.6 + aRand.yzw) + aRand.wyz * 40.0);
  /* A forward pass, plate after plate. */
  float pass = uPass * smoothstep(0.26, 0.0, abs(p.z - (mod(uTime * 0.75, 3.6) - 1.8)));
  float ring = uBurst < 1.0 ? smoothstep(0.22, 0.0, abs(length(p.xy) - uBurst * 2.4)) * (1.0 - uBurst) : 0.0;
  p.z += ring * 0.35;

  float cy = cos(uTurn.x), sy = sin(uTurn.x), cx = cos(uTurn.y), sx = sin(uTurn.y);
  p = vec3(cy*p.x + sy*p.z, p.y, -sy*p.x + cy*p.z);
  p = vec3(p.x, cx*p.y - sx*p.z, sx*p.y + cx*p.z);
  float persp = 4.2 / (4.2 - p.z * 0.9);
  float aspect = uView.x / uView.y;
  vec2 c = p.xy * persp * uSize;
  c.x /= aspect;
  c += uOff;
  /* The cursor pushes tokens aside and heats them. */
  vec2 d = (c - uMouse) * vec2(aspect, 1.0);
  float near = exp(-dot(d, d) * 26.0) * uMotion;
  c += normalize(d + 1e-4) * near * 0.085 / vec2(aspect, 1.0);
  gl_Position = vec4(c, 0.0, 1.0);
  float fog = clamp(0.62 + p.z * 0.42, 0.22, 1.0);
  vAlpha = clamp(look.x * fog + near * 0.6 + pass * 0.7 + ring, 0.0, 1.0);
  vHeat = clamp(look.y + near * 1.3 + pass * 0.55 + ring, 0.0, 1.0);
  gl_PointSize = max(uCell * persp * look.z * (1.0 + near * 0.9 + pass * 0.25), 2.0) * uDpr;
  /* Undecided while moving or touched, then settled on one character. */
  float churn = step(0.04, loose + near * 0.5 + pass * 0.1);
  vGlyph = mod(floor(aRand.y * 64.0) + churn * floor(uTime * 11.0 + aRand.z * 9.0), 64.0);
}`;

const FRAG = `#version 300 es
precision mediump float;
uniform sampler2D uAtlas; uniform vec3 uInk, uHot;
in float vAlpha; in float vHeat; flat in float vGlyph;
out vec4 o;
void main() {
  vec2 cell = vec2(mod(vGlyph, 8.0), floor(vGlyph / 8.0));
  float a = texture(uAtlas, (cell + gl_PointCoord) / 8.0).a * 1.7;
  a = min(a, 1.0) * vAlpha;
  if (a < 0.02) discard;
  o = vec4(mix(uInk, uHot, vHeat) * a, a);
}`;

/* Latin, digits, code, and the Devanagari his legal search reads. */
const CHARS = Array.from('ABCDEFGHKLMNRSTXYZ0123456789{}[]()<>/=+*#%&$@?!:;~|^_कखगघचजटडतदनपबमरल');

const atlas = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '800 58px "Archivo Variable", "Noto Sans Devanagari", sans-serif';
    for (let i = 0; i < 64; i++) g.fillText(CHARS[i % CHARS.length], (i % 8) * 64 + 32, Math.floor(i / 8) * 64 + 35);
    return c;
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export interface Engine {
    show(scene: Scene): void;
    burst(): void;
    /** How far through the current scene the page is, 0 to 1. */
    travel(at: number): void;
    destroy(): void;
}

export const createEngine = (canvas: HTMLCanvasElement, still: boolean): Engine => {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 is not available');
    const touch = window.matchMedia('(pointer: coarse)').matches;
    const N = touch || window.innerWidth < 768 ? 12000 : 32000;

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, source);
        gl.compileShader(s);
        gl.attachShader(program, s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link');
    gl.useProgram(program);
    const places = new Map<string, WebGLUniformLocation | null>();
    const u = (name: string) => {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
        return places.get(name)!;
    };

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

    const cache = new Map<ShapeName, Float32Array>();
    const shapeOf = (name: ShapeName) => {
        let s = cache.get(name);
        if (!s) cache.set(name, (s = buildShape(name, N)));
        return s;
    };

    const random = new Float32Array(N * 4).map(() => Math.random());
    const from = new Float32Array(shapeOf('field'));
    let to = from;
    const buffers = [gl.createBuffer(), gl.createBuffer(), gl.createBuffer()];
    const bytes = STRIDE * 4;
    buffers.slice(0, 2).forEach((b, k) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, from, gl.DYNAMIC_DRAW);
        for (let j = 0; j < 2; j++) {
            gl.enableVertexAttribArray(k * 2 + j);
            gl.vertexAttribPointer(k * 2 + j, 3, gl.FLOAT, false, bytes, j * 12);
        }
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[2]);
    gl.bufferData(gl.ARRAY_BUFFER, random, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let scene: Scene | null = null;
    let mix = 1;
    let time = 0;
    let burst = 1;
    let reel = 0.5;
    let width = 1;
    let height = 1;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const now = { x: 0, y: 0, size: 0.6, yaw: 0, pitch: 0, reel: 0.5, wave: 0, pass: 0, snow: 0, cell: 6, ink: [1, 1, 1], hot: [1, 1, 1], mx: 9, my: 9, lean: 0, nod: 0 };
    const mouse = { x: 9, y: 9, inside: false };
    let first = true;

    const target = (s: Scene) => {
        const narrow = width < 1024;
        const aspect = width / height;
        const full = s.shape === 'field' || s.shape === 'terrain';
        const size = narrow ? Math.min(aspect * 0.8, 0.46) : Math.min(s.size, aspect * 0.62);
        return {
            /* The descent is right of centre; a tall screen has to look at it. */
            x: narrow ? (s.shape === 'terrain' ? -0.5 : 0) : s.x,
            y: narrow ? (full ? s.y ?? 0 : 0.4) : s.y ?? 0,
            size: narrow && s.shape === 'terrain' ? 0.66 : full ? s.size : size,
        };
    };

    const draw = (dt: number) => {
        if (!scene) return;
        const k = (rate: number) => (still || first ? 1 : 1 - Math.exp(-dt * rate));
        const go = target(scene);
        const step = k(3.2);
        now.x += (go.x - now.x) * step;
        now.y += (go.y - now.y) * step;
        now.size += (go.size - now.size) * step;
        now.yaw += (scene.yaw - now.yaw) * step;
        now.pitch += (scene.pitch - now.pitch) * step;
        now.reel += (reel - now.reel) * k(4);
        now.wave += ((scene.shape === 'wave' && !still ? 1 : 0) - now.wave) * k(4);
        now.snow = scene.shape === 'winter' && !still ? 1 : 0;
        now.pass += ((scene.shape === 'layers' && !still ? 1 : 0) - now.pass) * k(4);
        const ink = rgb(scene.ink);
        const hot = rgb(scene.hot);
        now.ink = now.ink.map((v, i) => v + (ink[i] - v) * k(5));
        now.hot = now.hot.map((v, i) => v + (hot[i] - v) * k(5));
        now.mx += (mouse.x - now.mx) * k(mouse.inside && now.mx < 5 ? 14 : 1000);
        now.my += (mouse.y - now.my) * k(mouse.inside && now.my < 5 ? 14 : 1000);
        const lean = mouse.inside ? mouse.x * 0.42 : Math.sin(time * 0.35) * 0.22;
        const nod = mouse.inside ? -mouse.y * 0.2 : Math.sin(time * 0.27) * 0.05;
        now.lean += ((still ? 0 : lean) - now.lean) * k(3);
        now.nod += ((still ? 0 : nod) - now.nod) * k(3);
        /* One cell of the portrait's grid at the size it is shown. */
        const cell = ((Math.min(now.size, 0.7) * height) / Math.sqrt(N / 0.6)) * 1.75;
        first = false;

        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(u('uMix'), mix);
        gl.uniform1f(u('uTime'), time);
        gl.uniform1f(u('uDpr'), dpr);
        gl.uniform1f(u('uCell'), Math.max(cell, 4.5));
        gl.uniform1f(u('uBurst'), burst);
        gl.uniform1f(u('uMotion'), still ? 0 : 1);
        gl.uniform1f(u('uWave'), now.wave);
        gl.uniform1f(u('uPass'), now.pass);
        gl.uniform1f(u('uSnow'), now.snow);
        /* The camera pushes in through a cut, and creeps in through a scene. */
        const push = still ? 1 : 1 + 0.22 * Math.sin(Math.PI * Math.min(1, mix * 1.1)) * (mix < 1 ? 1 : 0) + (now.reel - 0.5) * 0.14;
        gl.uniform1f(u('uSize'), now.size * push);
        gl.uniform2f(u('uView'), width, height);
        gl.uniform2f(u('uOff'), now.x, now.y);
        gl.uniform2f(u('uMouse'), now.mx, now.my);
        gl.uniform2f(u('uTurn'), now.yaw + now.lean + (still ? 0 : (now.reel - 0.5) * (scene.shape === 'terrain' ? 0.25 : 0.7)), now.pitch + now.nod);
        gl.uniform3fv(u('uInk'), now.ink);
        gl.uniform3fv(u('uHot'), now.hot);
        gl.drawArrays(gl.POINTS, 0, N);
    };

    let frame = 0;
    let last = 0;
    const tick = (t: number) => {
        frame = requestAnimationFrame(tick);
        /* At rest, a phone needs half the frames. */
        if (touch && mix >= 1 && t - last < 30) return;
        const dt = Math.min(0.05, (t - (last || t)) / 1000);
        last = t;
        time += dt;
        mix = Math.min(1, mix + dt / 1.7);
        burst = Math.min(1, burst + dt / 1.1);
        draw(dt);
    };
    const wake = () => {
        if (still) { mix = burst = 1; draw(0); return; }
        if (!frame && !document.hidden) { last = 0; frame = requestAnimationFrame(tick); }
    };
    const rest = () => { cancelAnimationFrame(frame); frame = 0; };

    const resize = () => {
        width = canvas.clientWidth || 1;
        height = canvas.clientHeight || 1;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        draw(0);
    };
    const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        mouse.x = (e.clientX / width) * 2 - 1;
        mouse.y = 1 - (e.clientY / height) * 2;
        mouse.inside = true;
    };
    const onLeave = () => { mouse.inside = false; mouse.x = mouse.y = 9; };
    const onHide = () => (document.hidden ? rest() : wake());
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onHide);
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    resize();

    return {
        show(next) {
            const changed = next.shape !== scene?.shape;
            scene = next;
            if (changed) {
                /* Leave from wherever each token is now, even mid-flight. */
                for (let i = 0; i < N; i++) {
                    const m = Math.min(1, Math.max(0, mix * 1.55 - random[i * 4] * 0.55));
                    const e = m < 0.5 ? 4 * m * m * m : 1 - (-2 * m + 2) ** 3 / 2;
                    for (let j = i * STRIDE; j < (i + 1) * STRIDE; j++) from[j] += (to[j] - from[j]) * e;
                }
                to = shapeOf(next.shape);
                gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
                gl.bufferSubData(gl.ARRAY_BUFFER, 0, from);
                gl.bindBuffer(gl.ARRAY_BUFFER, buffers[1]);
                gl.bufferSubData(gl.ARRAY_BUFFER, 0, to);
                mix = 0;
            }
            wake();
        },
        burst() { burst = 0; wake(); },
        travel(at) { reel = at; },
        destroy() {
            rest();
            sizes.disconnect();
            window.removeEventListener('pointermove', onMove);
            document.documentElement.removeEventListener('pointerleave', onLeave);
            document.removeEventListener('visibilitychange', onHide);
            buffers.forEach((b) => gl.deleteBuffer(b));
            gl.deleteTexture(texture);
            gl.deleteProgram(program);
        },
    };
};
