import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import letters from './letters';

/**
 * His name in polished black metal, in a dark studio.
 *
 * There is almost no light on the metal itself. What you see is the studio
 * reflected in it: a few long soft lamps in an otherwise black room, moving
 * slowly round.
 */
export const createName = (canvas: HTMLCanvasElement, onReady: () => void, through: () => number) => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    /* The room: black, with lamps. */
    const room = new THREE.Scene();
    const lamps: THREE.Mesh[] = [];
    const lamp = (w: number, h: number, x: number, y: number, z: number, power: number) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power * 1.02), side: THREE.DoubleSide }));
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        room.add(m);
        lamps.push(m);
    };
    lamp(15, 1.5, 0, 8.5, 3.5, 15);
    lamp(1.5, 11, -9, 1.5, 5.5, 9);
    lamp(0.7, 9, 9.5, 2, 3, 13);
    /* Behind the camera: what the flat faces see. Tall strips with black
       between them, so light runs across the word instead of filling it. */
    lamp(3.6, 9, -5.4, 2.6, 11, 1.5);
    lamp(1.1, 9, -0.6, 2.6, 12.4, 3.2);
    lamp(5, 7, 5.6, 3.4, 10.6, 0.75);
    lamp(12, 3, 0, 9, 9, 1.6);
    lamp(9, 5, 0, 3, -10, 1.3);
    const shell = new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: '#050506', side: THREE.BackSide }));
    room.add(shell);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(room, 0.012, 0.1, 40);
    pmrem.dispose();
    [...lamps, shell].forEach((m) => { m.geometry.dispose(); (m.material as THREE.Material).dispose(); });

    const scene = new THREE.Scene();
    scene.environment = env.texture;
    const camera = new THREE.PerspectiveCamera(26, 1, 0.02, 100);
    const metal = new THREE.MeshPhysicalMaterial({ color: '#b4b6ba', metalness: 1, roughness: 0.27, clearcoat: 0.35, clearcoatRoughness: 0.16 });

    /* TextGeometry sizes by the em, so advance widths scale the same way. */
    const SCALE = 1000 / (letters as unknown as { resolution: number }).resolution;
    const font = new FontLoader().parse(letters);
    const geometries: THREE.BufferGeometry[] = [];
    interface Letter { up: THREE.Mesh; at: number }
    let word = new THREE.Group();
    let all: Letter[] = [];
    let span = 1;
    let rise = 1;
    let gap = 0;
    let stacked: boolean | null = null;

    const cut = (narrow: boolean) => {
        if (stacked === narrow) return;
        stacked = narrow;
        scene.remove(word);
        geometries.splice(0).forEach((g) => g.dispose());
        word = new THREE.Group();
        all = [];
        const rows = narrow ? ['Diwas', 'Kunwar'] : ['Diwas Kunwar'];
        const lead = 0.84;
        const widths = rows.map((row, r) => {
            const base = (rows.length - 1 - r) * lead;
            let x = 0;
            const made: Letter[] = [];
            for (const c of row) {
                const ha = ((letters as unknown as { glyphs: Record<string, { ha: number }> }).glyphs[c].ha / 1000) * 1;
                if (c === ' ') gap = x + (ha * 0.72 * SCALE) / 2;
                if (c !== ' ') {
                    const g = new TextGeometry(c, { font, size: 0.72, depth: 0.13, curveSegments: 18, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 5 });
                    geometries.push(g);
                    const up = new THREE.Mesh(g, metal);
                    up.position.set(x, base, -0.1);
                    const letter: Letter = { up, at: x };
                    word.add(up);
                    made.push(letter);
                }
                x += ha * 0.72 * SCALE - 0.02;
            }
            all.push(...made);
            return x;
        });
        span = Math.max(...widths);
        rise = (rows.length - 1) * lead + 0.55;
        word.position.x = -span / 2;
        scene.add(word);
    };
    let width = 1;
    let height = 1;
    let far = 10;
    const resize = () => {
        width = canvas.clientWidth || 1;
        height = canvas.clientHeight || 1;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        cut(camera.aspect < 1);
        const half = Math.tan((camera.fov * Math.PI) / 360);
        far = Math.max(span / (2 * half * camera.aspect * 0.88), (rise + 1) / (2 * half * 0.86));
        camera.updateProjectionMatrix();
        if (still) draw(0);
    };

    const want = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let time = 0;
    let open = still ? 1 : 0;
    const draw = (dt: number) => {
        time += dt;
        open = Math.min(1, open + dt / 2.4);
        const o = 1 - (1 - open) ** 4;
        now.x += (want.x - now.x) * (1 - Math.exp(-dt * 3));
        now.y += (want.y - now.y) * (1 - Math.exp(-dt * 3));
        /* Lamps come round as the shot opens, then keep a slow drift. */
        scene.environmentRotation.set(now.y * 0.35, -1.9 * (1 - o) + Math.sin(time * 0.22) * 0.42 + now.x * 0.9, 0);
        scene.environmentIntensity = 0.15 + o * 1.15;
        /* Scrolling flies the camera in, through the gap in the name. */
        const p = still ? 0 : Math.min(1, through() / 0.9);
        const fly = p * p * (3 - 2 * p);
        const gx = stacked ? 0 : gap - span / 2;
        const gy = stacked ? 0.7 : 0.26;
        const free = 1 - fly;
        camera.position.set((now.x * 0.75 - (1 - o) * 0.9) * free + gx * fly, (rise * 0.47 + 0.12 + now.y * 0.18) * free + gy * fly, far * (1.1 - 0.1 * o) * (1 - p ** 1.6) - 0.5 * fly);
        camera.lookAt(gx * fly, rise * 0.47 * free + gy * fly, -40 * fly);
        /* Each letter turns a little towards whoever is looking. */
        all.forEach((l, i) => {
            const t = Math.min(1, Math.max(0, open * 1.7 - (l.at / span) * 0.7));
            const e = 1 - (1 - t) ** 4;
            const near = Math.exp(-(((l.at - span / 2) / (span / 2) - now.x) ** 2) * 5);
            const turn = still ? 0 : (1 - e) * -1.1 + now.x * 0.22 * near + Math.sin(time * 0.5 + i) * 0.006;
            l.up.rotation.y = turn;
        });
        renderer.render(scene, camera);
    };

    let frame = 0;
    let last = 0;
    let visible = true;
    const tick = (t: number) => {
        frame = requestAnimationFrame(tick);
        const dt = Math.min(0.05, (t - (last || t)) / 1000);
        last = t;
        draw(dt);
    };
    const run = () => {
        cancelAnimationFrame(frame);
        last = 0;
        if (!still && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
        want.x = (e.clientX / window.innerWidth) * 2 - 1;
        want.y = 1 - (e.clientY / window.innerHeight) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', run);
    const sizes = new ResizeObserver(resize);
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
    resize();
    sizes.observe(canvas);
    seen.observe(canvas);
    draw(0);
    onReady();
    run();

    return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener('pointermove', onMove);
        document.removeEventListener('visibilitychange', run);
        sizes.disconnect();
        seen.disconnect();
        geometries.forEach((g) => g.dispose());
        metal.dispose();
        env.dispose();
        renderer.dispose();
    };
};
