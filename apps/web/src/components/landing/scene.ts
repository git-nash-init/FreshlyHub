/**
 * The 3D world behind the landing page: one order followed from the market to a doorstep.
 *
 * Everything is a pure function of two inputs: `progress` (0 to 1, how far the reader has scrolled
 * through the journey) and time (for the idle drift). GSAP owns the scroll and feeds `progress` in;
 * this file never listens to scroll itself, so the scene can be scrubbed backwards and forwards freely.
 *
 *   0.00 to 0.10  market: product photos float around the headline, the camera flies through them
 *   0.10 to 0.58  aisles: a corridor of photos for each category
 *   0.58 to 0.72  packed: the order assembles, then drops into a bag
 *   0.72 to 0.94  on the way: a rider crosses a small city along the route
 *   0.94 to 1.00  at the door: the camera lifts to show the whole route
 */
import * as THREE from 'three';
import { CHAPTERS, rideProgress } from './chapters';

export interface JourneySceneData {
  /** Image addresses for the floating photos around the headline. */
  hero: string[];
  /** One list of image addresses per aisle. */
  aisles: string[][];
  /** The items of the order that gets packed. */
  order: string[];
}

export interface JourneyTheme {
  canvas: string;
  soft: string;
  hairline: string;
  primary: string;
  dark: boolean;
}

const FOV = 45;
const TAN_HALF = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const CAM_START_Z = 8;
const AISLE_IN_Z = -8;
const AISLE_Z0 = -14;
const AISLE_LEN = 16;
const CITY_Y = -6;
/** Street grid pitch in the city, and the size of a block inside one cell. */
const GRID = 2.4;
const BLOCK = 1.6;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeOutQuad = (t: number) => 1 - Math.pow(1 - clamp01(t), 2);
const easeOutBack = (t: number) => {
  const x = clamp01(t) - 1;
  return 1 + 2.2 * x * x * x + 1.2 * x * x;
};
/** A stable pseudo-random number in 0..1 for an index, so the layout is the same on every visit. */
const rand = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Where the photos around the headline sit: x and y as a share of the visible half-width and half-height, then depth. */
const HERO_SLOTS_WIDE: [number, number, number][] = [
  [0.3, 0.44, -2],
  [0.66, 0.1, 0.6],
  [0.92, 0.56, -5],
  [0.42, -0.44, -1],
  [0.8, -0.56, -3.5],
  [0.6, 0.82, -6.5],
  [0.2, -0.12, -7.5],
  [-0.25, 0.88, -6],
  [-0.75, -0.9, -4],
  [-0.95, 0.84, -7],
  [1.02, -0.06, -6],
  [0.18, -0.86, -5.5],
];
const HERO_SLOTS_NARROW: [number, number, number][] = [
  [-0.55, 0.84, -2],
  [0.2, 0.78, -4.5],
  [0.75, 0.9, -1],
  [-0.1, 1.02, -7],
  [-0.62, -0.82, -3],
  [0.12, -0.92, -1.5],
  [0.72, -0.8, -5],
  [0.3, -1.05, -7.5],
];
const AISLE_Y = [-0.55, 0.75, 0.1, -0.9, 0.95, -0.2, 0.5, -0.75];

/** The route through the city, in street-grid units (x east, z south), from the store to the door. */
const ROUTE: [number, number][] = [
  [-4.5, 4.5],
  [-1.5, 4.5],
  [-1.5, 1.5],
  [2.5, 1.5],
  [2.5, -1.5],
  [4.5, -1.5],
  [4.5, -4.5],
];

interface Tile {
  group: THREE.Group;
  shadow: THREE.Mesh;
  base: THREE.Vector3;
  rot: THREE.Euler;
  scale: number;
  phase: number;
}

function roundedTile(size: number, radius: number): THREE.ShapeGeometry {
  const h = size / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-h + radius, -h);
  shape.lineTo(h - radius, -h);
  shape.quadraticCurveTo(h, -h, h, -h + radius);
  shape.lineTo(h, h - radius);
  shape.quadraticCurveTo(h, h, h - radius, h);
  shape.lineTo(-h + radius, h);
  shape.quadraticCurveTo(-h, h, -h, h - radius);
  shape.lineTo(-h, -h + radius);
  shape.quadraticCurveTo(-h, -h, -h + radius, -h);
  const geometry = new THREE.ShapeGeometry(shape, 8);
  const pos = geometry.attributes.position as THREE.BufferAttribute;
  const uv = geometry.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) uv.setXY(i, pos.getX(i) / size + 0.5, pos.getY(i) / size + 0.5);
  return geometry;
}

/** A soft rounded shadow, drawn once and shared by every photo. */
function shadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Draw the shape off-canvas and keep only its blurred shadow: works where canvas filters do not.
    ctx.shadowColor = 'rgba(0,0,0,1)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetX = size * 2;
    ctx.beginPath();
    ctx.roundRect(24 - size * 2, 24, size - 48, size - 48, 14);
    ctx.fill();
  }
  return new THREE.CanvasTexture(canvas);
}

/** The FreshlyHub mark, for the front of the bag. */
function markTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.translate(0, 8);
    ctx.scale(size / 64, size / 64);
    ctx.fillStyle = '#0C8346';
    for (const d of [
      'M29.4 45.2C15.6 44.6 6.4 33.6 7.6 17.6c13.2 1.2 22.6 11.6 21.8 27.6Z',
      'M34.6 45.2c13.8-.6 23-11.6 21.8-27.6-13.2 1.2-22.6 11.6-21.8 27.6Z',
      'M32 33.6c-6.2-8.4-5.6-19.8 0-28.4 5.6 8.6 6.2 20 0 28.4Z',
    ]) {
      ctx.fill(new Path2D(d));
    }
    ctx.fillStyle = '#FFC83D';
    ctx.beginPath();
    ctx.arc(32, 54.4, 4.8, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** A path along straight streets with rounded corners. */
function routeCurve(points: THREE.Vector3[], radius: number): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  let from = points[0]!.clone();
  for (let i = 1; i < points.length; i += 1) {
    const corner = points[i]!;
    const next = points[i + 1];
    if (!next) {
      path.add(new THREE.LineCurve3(from, corner.clone()));
      break;
    }
    const before = corner.clone().add(from.clone().sub(corner).setLength(radius));
    const after = corner.clone().add(next.clone().sub(corner).setLength(radius));
    path.add(new THREE.LineCurve3(from, before));
    path.add(new THREE.QuadraticBezierCurve3(before, corner.clone(), after));
    from = after;
  }
  return path;
}

export class JourneyScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 160);
  private readonly fog = new THREE.Fog(0xffffff, 8, 32);
  private readonly clock = new THREE.Clock();

  private readonly heroGroup = new THREE.Group();
  private readonly aisleGroup = new THREE.Group();
  private readonly packGroup = new THREE.Group();
  private readonly cityGroup = new THREE.Group();

  private readonly heroTiles: Tile[] = [];
  private readonly aisleTiles: { tile: Tile; aisle: number; index: number; count: number }[] = [];
  private readonly packTiles: Tile[] = [];
  private readonly materials = new Map<string, THREE.MeshBasicMaterial>();
  private readonly tileGeometry = roundedTile(1.5, 0.16);
  private readonly shadowGeometry = new THREE.PlaneGeometry(1.5 * 1.3, 1.5 * 1.3);
  private readonly shadowMaterial: THREE.MeshBasicMaterial;

  private readonly bag = new THREE.Group();
  private readonly bike = new THREE.Group();
  private readonly bikeLean = new THREE.Group();
  private readonly pins: THREE.Group[] = [];
  private readonly curve: THREE.CurvePath<THREE.Vector3>;
  private routeProgress!: THREE.Mesh;
  private routeSegments = 0;
  private ground!: THREE.Mesh;
  private river!: THREE.Mesh;
  private blocks!: THREE.InstancedMesh;
  private blockTones: number[] = [];

  private readonly aisleCount: number;
  private readonly aisleOutZ: number;
  private readonly packZ: number;
  private readonly cityCentre: THREE.Vector3;
  private readonly routeCentre = new THREE.Vector3();

  private aspect = 1;
  private mobile: boolean;
  private progress = 0;
  private intro = 0;
  private pointer = new THREE.Vector2();
  private pointerEased = new THREE.Vector2();
  private theme: JourneyTheme;
  private frame = 0;
  private running = false;
  private disposed = false;

  // Layout values that depend on the shape of the window.
  private wideness = 1;
  private packDistance = 6.5;
  private packGridCentre = new THREE.Vector2(-0.6, 0.75);
  private packCell = 1.35;
  private packScale = 0.8;
  private bagPos = new THREE.Vector3();
  private bagScale = 1;
  private follow = new THREE.Vector3(2.2, 11, 6.5);
  /** How far south of the rider the camera aims, so the rider sits above the caption on phones. */
  private aimSouth = 0;
  /** How far the last shot drifts from the rider towards the middle of the route. A tall screen cannot fit the whole route, so it stays with the rider. */
  private liftShare = 0.55;

  private readonly v1 = new THREE.Vector3();
  private readonly v2 = new THREE.Vector3();
  private readonly camPos = new THREE.Vector3();
  private readonly camTarget = new THREE.Vector3();

  constructor(canvas: HTMLCanvasElement, data: JourneySceneData, theme: JourneyTheme, options: { mobile: boolean }) {
    this.mobile = options.mobile;
    this.theme = theme;
    this.aisleCount = data.aisles.length;
    this.aisleOutZ = AISLE_Z0 - this.aisleCount * AISLE_LEN - 2;
    this.packZ = this.aisleOutZ - 12;
    this.cityCentre = new THREE.Vector3(0, CITY_Y, this.packZ - 40);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.mobile ? 1.5 : 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = !this.mobile;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene.fog = this.fog;

    this.shadowMaterial = new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, opacity: 0.2, depthWrite: false });

    const maxTexture = this.mobile ? 384 : 640;
    data.hero.forEach((src, i) => {
      const tile = this.makeTile(src, maxTexture, i);
      this.heroTiles.push(tile);
      this.heroGroup.add(tile.group);
    });
    data.aisles.forEach((list, aisle) => {
      list.forEach((src, index) => {
        const tile = this.makeTile(src, maxTexture, aisle * 31 + index + 100);
        this.aisleTiles.push({ tile, aisle, index, count: list.length });
        this.aisleGroup.add(tile.group);
      });
    });
    data.order.forEach((src, i) => {
      const tile = this.makeTile(src, maxTexture, i + 400);
      this.packTiles.push(tile);
      this.packGroup.add(tile.group);
    });

    this.buildBag();
    this.packGroup.add(this.bag);

    this.curve = routeCurve(
      ROUTE.map(([x, z]) => new THREE.Vector3(x * GRID, 0, z * GRID)),
      0.55,
    );
    this.buildCity();

    this.scene.add(this.heroGroup, this.aisleGroup, this.packGroup, this.cityGroup);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xcfd6d1, 2.1));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4);
    sun.position.copy(this.cityCentre).add(new THREE.Vector3(-9, 16, 7));
    sun.target.position.copy(this.cityCentre);
    if (!this.mobile) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.camera.left = -26;
      sun.shadow.camera.right = 26;
      sun.shadow.camera.top = 26;
      sun.shadow.camera.bottom = -26;
      sun.shadow.camera.near = 1;
      sun.shadow.camera.far = 60;
      sun.shadow.bias = -0.0006;
      sun.shadow.normalBias = 0.03;
    }
    this.scene.add(sun, sun.target);

    this.setTheme(theme);
  }

  // ---------------------------------------------------------------- building

  private material(src: string, maxSize: number): THREE.MeshBasicMaterial {
    const existing = this.materials.get(src);
    if (existing) return existing;
    const material = new THREE.MeshBasicMaterial({ color: this.theme.soft });
    this.materials.set(src, material);
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      if (this.disposed) return;
      let source: HTMLImageElement | HTMLCanvasElement = image;
      if (image.naturalWidth > maxSize) {
        // Smaller photos on phones: a quarter of the memory, and they are never shown larger than this.
        const canvas = document.createElement('canvas');
        canvas.width = maxSize;
        canvas.height = maxSize;
        canvas.getContext('2d')?.drawImage(image, 0, 0, maxSize, maxSize);
        source = canvas;
      }
      const texture = new THREE.Texture(source);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
      texture.needsUpdate = true;
      material.map = texture;
      material.color.set(0xffffff);
      material.needsUpdate = true;
    };
    image.src = src;
    return material;
  }

  private makeTile(src: string, maxSize: number, seed: number): Tile {
    const group = new THREE.Group();
    const shadow = new THREE.Mesh(this.shadowGeometry, this.shadowMaterial);
    shadow.position.set(0, -0.1, -0.05);
    shadow.renderOrder = -1;
    const photo = new THREE.Mesh(this.tileGeometry, this.material(src, maxSize));
    group.add(shadow, photo);
    return { group, shadow, base: new THREE.Vector3(), rot: new THREE.Euler(), scale: 1, phase: rand(seed) * Math.PI * 2 };
  }

  private buildBag() {
    const paper = new THREE.MeshLambertMaterial({ color: 0xcaa671 });
    const inside = new THREE.MeshLambertMaterial({ color: 0x7d5f38 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.9, 0.9), [paper, paper, inside, paper, paper, paper]);
    this.bag.add(body);
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), new THREE.MeshBasicMaterial({ map: markTexture(), transparent: true }));
    mark.position.set(0, -0.12, 0.455);
    this.bag.add(mark);
    const handleMaterial = new THREE.MeshLambertMaterial({ color: 0x9a7a4b });
    for (const z of [0.3, -0.3]) {
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 20, Math.PI), handleMaterial);
      handle.position.set(0, 0.95, z);
      this.bag.add(handle);
    }
    this.bag.rotation.y = -0.38;
  }

  private buildCity() {
    const city = this.cityGroup;
    city.position.copy(this.cityCentre);

    // The floor starts just behind where the camera stops for the packing, so it rolls into view from the last aisle.
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 100), new THREE.MeshBasicMaterial());
    this.ground.rotation.x = -Math.PI / 2;
    city.add(this.ground);
    if (!this.mobile) {
      const shade = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), new THREE.ShadowMaterial({ opacity: 0.16 }));
      shade.rotation.x = -Math.PI / 2;
      shade.position.y = 0.02;
      shade.receiveShadow = true;
      city.add(shade);
    }

    // The Brahmaputra, along the north edge of the city.
    this.river = new THREE.Mesh(new THREE.PlaneGeometry(220, GRID * 3.4), new THREE.MeshBasicMaterial());
    this.river.rotation.x = -Math.PI / 2;
    this.river.rotation.z = 0.045;
    this.river.position.set(0, 0.015, -GRID * 8.3);
    city.add(this.river);

    // City blocks: one mesh drawn many times.
    const cells: { x: number; z: number; h: number; tone: number }[] = [];
    for (let i = -9; i <= 9; i += 1) {
      for (let j = -4; j <= 7; j += 1) {
        const seed = i * 17 + j * 53;
        if (rand(seed, 3) < 0.06) continue; // a few empty plots
        cells.push({ x: i * GRID, z: j * GRID, h: 0.18 + rand(seed, 1) * rand(seed, 2) * 0.95, tone: rand(seed, 4) });
      }
    }
    this.blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(BLOCK, 1, BLOCK), new THREE.MeshLambertMaterial(), cells.length);
    const matrix = new THREE.Matrix4();
    cells.forEach((cell, n) => {
      matrix.makeScale(1, cell.h, 1).setPosition(cell.x, cell.h / 2, cell.z);
      this.blocks.setMatrixAt(n, matrix);
      this.blockTones.push(cell.tone);
    });
    this.blocks.castShadow = true;
    this.blocks.receiveShadow = true;
    city.add(this.blocks);

    // A line of trees on the river bank.
    const treeMaterial = new THREE.MeshLambertMaterial({ color: 0x3f9c63 });
    const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(0.42, 1.1, 7), treeMaterial, 44);
    for (let n = 0; n < 44; n += 1) {
      const s = 0.7 + rand(n, 9) * 0.7;
      matrix.makeScale(s, s, s).setPosition((n - 22) * 1.05 + rand(n, 5) * 0.5, 0.55 * s, -GRID * 5.55 - rand(n, 6) * 1.6);
      trees.setMatrixAt(n, matrix);
    }
    trees.castShadow = true;
    city.add(trees);

    // The route, as a flat ribbon on the road: the whole way in a pale line, and the part ridden in green.
    const samples = 360;
    this.routeSegments = samples - 1;
    const positions = new Float32Array(samples * 2 * 3);
    const index: number[] = [];
    const point = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    for (let n = 0; n < samples; n += 1) {
      const u = n / (samples - 1);
      this.curve.getPointAt(u, point);
      this.curve.getTangentAt(u, tangent);
      const nx = -tangent.z * 0.11;
      const nz = tangent.x * 0.11;
      positions.set([point.x + nx, 0, point.z + nz, point.x - nx, 0, point.z - nz], n * 6);
      if (n < samples - 1) index.push(n * 2, n * 2 + 1, n * 2 + 2, n * 2 + 1, n * 2 + 3, n * 2 + 2);
    }
    const ribbon = new THREE.BufferGeometry();
    ribbon.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    ribbon.setIndex(index);
    const whole = new THREE.Mesh(ribbon, new THREE.MeshBasicMaterial({ color: 0x0c8346, transparent: true, opacity: 0.22, side: THREE.DoubleSide }));
    whole.position.y = 0.035;
    this.routeProgress = new THREE.Mesh(ribbon.clone(), new THREE.MeshBasicMaterial({ color: 0x0c8346, side: THREE.DoubleSide }));
    this.routeProgress.position.y = 0.05;
    city.add(whole, this.routeProgress);

    // Pins for the store and the door.
    const makePin = (color: number) => {
      const pin = new THREE.Group();
      const material = new THREE.MeshLambertMaterial({ color });
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 16), material);
      tip.rotation.x = Math.PI;
      tip.position.y = 0.25;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 16), material);
      head.position.y = 0.66;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      dot.position.set(0, 0.72, 0.24);
      pin.add(tip, head, dot);
      pin.scale.setScalar(1.7);
      pin.traverse((o) => {
        o.castShadow = true;
      });
      city.add(pin);
      this.pins.push(pin);
      return pin;
    };
    const start = this.curve.getPointAt(0);
    const end = this.curve.getPointAt(1);
    makePin(0x1f2421).position.set(start.x - 0.75, 0, start.z);
    makePin(0x0c8346).position.set(end.x + 0.85, 0, end.z - 0.2);
    this.routeCentre.copy(start).add(end).multiplyScalar(0.5).add(this.cityCentre);

    this.buildBike();
    city.add(this.bike);
  }

  private buildBike() {
    const dark = new THREE.MeshLambertMaterial({ color: 0x2b302d });
    const tyre = new THREE.MeshLambertMaterial({ color: 0x161a18 });
    const jacket = new THREE.MeshLambertMaterial({ color: 0x0c8346 });
    const helmet = new THREE.MeshLambertMaterial({ color: 0xffc83d });
    const white = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, rx = 0, rz = 0) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.rotation.set(rx, 0, rz);
      mesh.castShadow = true;
      this.bikeLean.add(mesh);
      return mesh;
    };
    const wheel = new THREE.CylinderGeometry(0.2, 0.2, 0.11, 18);
    add(wheel, tyre, 0, 0.2, -0.44, 0, Math.PI / 2);
    add(wheel, tyre, 0, 0.2, 0.46, 0, Math.PI / 2);
    add(new THREE.BoxGeometry(0.26, 0.2, 0.82), dark, 0, 0.34, 0);
    add(new THREE.BoxGeometry(0.28, 0.44, 0.08), dark, 0, 0.5, 0.42, -0.25);
    add(new THREE.BoxGeometry(0.58, 0.05, 0.05), tyre, 0, 0.75, 0.38);
    add(new THREE.BoxGeometry(0.24, 0.08, 0.42), tyre, 0, 0.48, -0.12);
    add(new THREE.CapsuleGeometry(0.13, 0.26, 4, 10), jacket, 0, 0.82, -0.04, 0.28);
    add(new THREE.SphereGeometry(0.145, 18, 14), helmet, 0, 1.13, 0.07);
    add(new THREE.BoxGeometry(0.44, 0.4, 0.38), white, 0, 0.74, -0.5);
    add(new THREE.BoxGeometry(0.2, 0.2, 0.02), jacket, 0, 0.76, -0.7);
    add(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe9a8 }), 0, 0.56, 0.48);
    this.bike.add(this.bikeLean);
    this.bike.scale.setScalar(1.2);
  }

  // ------------------------------------------------------------------ inputs

  setSize(width: number, height: number) {
    if (width < 2 || height < 2) return;
    this.renderer.setSize(width, height, false);
    this.aspect = width / height;
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
    this.layout();
    this.render();
  }

  setProgress(progress: number) {
    this.progress = clamp01(progress);
  }

  /** 0 before the opening animation, 1 once the photos have flown in. */
  setIntro(value: number) {
    this.intro = value;
  }

  /** Pointer position across the stage, each axis from -1 to 1. */
  setPointer(x: number, y: number) {
    this.pointer.set(x, y);
  }

  setTheme(theme: JourneyTheme) {
    this.theme = theme;
    const canvas = new THREE.Color(theme.canvas);
    const soft = new THREE.Color(theme.soft);
    const hairline = new THREE.Color(theme.hairline);
    this.renderer.setClearColor(canvas);
    this.fog.color.copy(canvas);
    (this.ground.material as THREE.MeshBasicMaterial).color.copy(theme.dark ? canvas : soft);
    (this.river.material as THREE.MeshBasicMaterial).color.set(theme.dark ? 0x16303a : 0xcfe5ee);
    const tone = new THREE.Color();
    this.blockTones.forEach((t, n) => {
      tone.copy(theme.dark ? soft : canvas).lerp(hairline, t * (theme.dark ? 0.9 : 0.45));
      this.blocks.setColorAt(n, tone);
    });
    if (this.blocks.instanceColor) this.blocks.instanceColor.needsUpdate = true;
    this.shadowMaterial.opacity = theme.dark ? 0 : 0.2;
    for (const material of this.materials.values()) if (!material.map) material.color.copy(soft);
  }

  // ------------------------------------------------------------------ layout

  /** Places everything whose position depends on the shape of the window. */
  private layout() {
    const narrow = this.aspect < 0.8;
    const t = clamp01((this.aspect - 0.5) / 1.1);
    this.wideness = t;

    // Below this shape the headline runs the width of the stage, so the photos keep to bands above and below it.
    const stacked = this.aspect < 1.15;
    const slots = stacked ? HERO_SLOTS_NARROW : HERO_SLOTS_WIDE;
    this.heroTiles.forEach((tile, i) => {
      const slot = slots[i];
      tile.group.visible = slot !== undefined;
      if (!slot) return;
      const halfH = TAN_HALF * (CAM_START_Z - slot[2]);
      tile.base.set(slot[0] * halfH * this.aspect, slot[1] * halfH, slot[2]);
      tile.rot.set((rand(i, 1) - 0.5) * 0.3, (rand(i, 2) - 0.5) * 0.7 - slot[0] * 0.25, (rand(i, 3) - 0.5) * 0.16);
      tile.scale = stacked ? lerp(0.78, 1.1, t) : 1.45;
    });

    const wallX = lerp(0.95, 2.7, t);
    const spread = lerp(2.0, 1.35, t);
    for (const { tile, aisle, index, count } of this.aisleTiles) {
      const side = index % 2 === 0 ? -1 : 1;
      const zStart = AISLE_Z0 - aisle * AISLE_LEN;
      // Each aisle fills 10 of its 16 units, which leaves a clear gap before the next one.
      const step = 10 / Math.max(1, count - 1);
      tile.base.set(side * (wallX + (index % 3) * 0.4 * t), AISLE_Y[index % AISLE_Y.length]! * spread + (narrow ? 0.6 : 0.15), zStart - index * step);
      tile.rot.set(0, -side * lerp(0.28, 0.5, t), (rand(index + aisle * 9, 7) - 0.5) * 0.1);
      tile.scale = lerp(0.78, 1.15, t);
    }

    this.packDistance = lerp(11.5, 6.5, t);
    if (narrow) {
      this.packCell = 0.92;
      this.packScale = 0.55;
      this.packGridCentre.set(0, 2.3);
      this.bagPos.set(0, -0.15, this.packZ);
      this.bagScale = 0.85;
      this.follow.set(1, 13, 7.5);
      this.aimSouth = 3.2;
      this.liftShare = 0.12;
    } else {
      this.packCell = 1.35;
      this.packScale = 0.8;
      this.packGridCentre.set(lerp(-0.9, -1.5, t), 0.8);
      this.bagPos.set(lerp(1.9, 2.5, t), -0.5, this.packZ);
      this.bagScale = 1;
      this.follow.set(2.2, 11, 6.5);
      this.aimSouth = lerp(1.6, 0.6, t);
      this.liftShare = lerp(0.3, 0.55, t);
    }
  }

  // ------------------------------------------------------------------- frame

  private cameraAt(p: number) {
    const pos = this.camPos;
    const tgt = this.camTarget;
    const packPos = this.v1.set(0, 0.6, this.packZ + this.packDistance);
    if (p <= CHAPTERS.heroEnd) {
      const u = Math.pow(p / CHAPTERS.heroEnd, 1.4);
      const z = lerp(CAM_START_Z, AISLE_IN_Z, u);
      pos.set(0, 0.2 * (1 - u), z);
      tgt.set(0, 0, z - 14);
    } else if (p <= CHAPTERS.aislesEnd) {
      const u = (p - CHAPTERS.heroEnd) / (CHAPTERS.aislesEnd - CHAPTERS.heroEnd);
      const z = lerp(AISLE_IN_Z, this.aisleOutZ, u);
      const x = Math.sin(u * this.aisleCount * Math.PI) * 0.35 * this.wideness;
      pos.set(x, Math.sin(u * this.aisleCount * Math.PI * 2) * 0.1, z);
      tgt.set(x * 0.3, 0, z - 14);
    } else if (p <= CHAPTERS.packStop) {
      const u = easeOutQuad((p - CHAPTERS.aislesEnd) / (CHAPTERS.packStop - CHAPTERS.aislesEnd));
      pos.set(0, 0, this.aisleOutZ).lerp(packPos, u);
      tgt.set(0, lerp(0, -0.2, u), lerp(this.aisleOutZ - 14, this.packZ, u));
    } else if (p <= CHAPTERS.packEnd) {
      const u = (p - CHAPTERS.packStop) / (CHAPTERS.packEnd - CHAPTERS.packStop);
      pos.copy(packPos);
      pos.y += 0.15 * u;
      pos.z -= 0.4 * u;
      tgt.set(0, -0.2, this.packZ);
    } else {
      const r = rideProgress(p);
      const bike = this.curve.getPointAt(r, this.v2).add(this.cityCentre);
      const lift = smooth((p - CHAPTERS.rideEnd) / (1 - CHAPTERS.rideEnd));
      const rideTarget = bike.lerp(this.routeCentre, lift * this.liftShare);
      rideTarget.z += this.aimSouth;
      const leave = smooth((p - CHAPTERS.packEnd) / (CHAPTERS.rideStart - CHAPTERS.packEnd));
      // From in front of the bag, up and over to the rider.
      pos.copy(packPos);
      pos.y += 0.15;
      pos.z -= 0.4;
      tgt.set(0, -0.2, this.packZ);
      const ridePos = packPos.copy(rideTarget).addScaledVector(this.follow, 1 + (0.15 + 0.8 * this.liftShare) * lift);
      pos.lerp(ridePos, leave);
      pos.y += Math.sin(leave * Math.PI) * 2.5;
      tgt.lerp(rideTarget, leave);
    }
  }

  private placeTile(tile: Tile, time: number, drift: number) {
    const g = tile.group;
    g.position.copy(tile.base);
    g.position.y += Math.sin(time * 0.7 + tile.phase) * drift;
    g.rotation.set(tile.rot.x + Math.sin(time * 0.5 + tile.phase) * 0.03, tile.rot.y + Math.cos(time * 0.4 + tile.phase) * 0.05, tile.rot.z);
    g.scale.setScalar(tile.scale);
  }

  private update(time: number) {
    const p = this.progress;

    // Only draw the part of the world the camera can see.
    this.heroGroup.visible = p < 0.2;
    this.aisleGroup.visible = p > 0.02 && p < 0.66;
    this.packGroup.visible = p > 0.5 && p < 0.79;
    this.cityGroup.visible = p > 0.46;

    const toRide = smooth((p - CHAPTERS.packEnd) / 0.06);
    this.fog.near = lerp(8, 22, toRide);
    this.fog.far = lerp(32, 75, toRide);

    if (this.heroGroup.visible) {
      this.heroTiles.forEach((tile, i) => {
        if (!tile.group.visible) return;
        this.placeTile(tile, time, 0.14);
        // Opening: each photo arrives from deep in the scene, one after another.
        const arrive = easeOutCubic(this.intro * 1.7 - i * 0.06);
        tile.group.position.z -= (1 - arrive) * 26;
        tile.group.position.y -= (1 - arrive) * 2;
        tile.group.scale.setScalar(tile.scale * lerp(0.5, 1, arrive));
      });
    }

    if (this.aisleGroup.visible) {
      for (const { tile } of this.aisleTiles) this.placeTile(tile, time, 0.08);
    }

    if (this.packGroup.visible) this.updatePack(p, time);
    if (this.cityGroup.visible) this.updateCity(p, time);

    this.cameraAt(p);
    // The scene leans a little towards the pointer, most at the start and not at all in the city.
    this.pointerEased.lerp(this.pointer, 0.06);
    const sway = (1 - toRide) * (this.mobile ? 0 : 1);
    this.camera.position.copy(this.camPos);
    this.camera.position.x += this.pointerEased.x * 0.45 * sway;
    this.camera.position.y -= this.pointerEased.y * 0.3 * sway;
    this.camera.lookAt(this.camTarget);
  }

  private updatePack(p: number, time: number) {
    const early = (p - CHAPTERS.aislesEnd) / (CHAPTERS.packEnd - CHAPTERS.aislesEnd);
    const q = clamp01(early);
    const leaving = smooth((p - CHAPTERS.packEnd) / 0.04);
    const bagIn = easeOutBack((q - 0.42) / 0.1);
    const bagTop = this.bagPos.y + 0.95 * this.bagScale;

    this.bag.position.copy(this.bagPos);
    this.bag.position.y += Math.sin(time * 0.8) * 0.03 - leaving * 3;
    this.bag.position.z -= leaving * 6;
    this.bag.scale.setScalar(Math.max(0.0001, this.bagScale * bagIn * (1 - leaving)));
    this.bag.visible = q > 0.42 && leaving < 1;

    const columns = 4;
    this.packTiles.forEach((tile, i) => {
      const col = i % columns;
      const row = Math.floor(i / columns);
      const slotX = this.packGridCentre.x + (col - (columns - 1) / 2) * this.packCell;
      const slotY = this.packGridCentre.y + (0.5 - row) * this.packCell;

      // 1. Fly in from outside the view to a place in the grid.
      // They start gathering while the camera is still leaving the last aisle, so the way ahead is never empty.
      const arrive = easeOutCubic((early + 0.2 - i * 0.035) / 0.32);
      const angle = (i / this.packTiles.length) * Math.PI * 2 + 0.4;
      let x = slotX + Math.cos(angle) * 9 * (1 - arrive);
      let y = slotY + Math.sin(angle) * 6 * (1 - arrive);
      let z = this.packZ + 5 * (1 - arrive);
      let scale = this.packScale;
      let spin = (1 - arrive) * (rand(i, 11) - 0.5) * 4;

      // 2. Lift over the bag, then drop in.
      const drop = clamp01((q - 0.52 - i * 0.04) / 0.14);
      if (drop > 0) {
        const over = smooth(drop / 0.55);
        const down = smooth((drop - 0.55) / 0.45);
        x = lerp(x, this.bagPos.x, over);
        y = lerp(y, bagTop + 0.85, over) + Math.sin(over * Math.PI) * 0.5;
        y = lerp(y, this.bagPos.y, down);
        z = lerp(z, this.bagPos.z, over);
        scale = lerp(scale, 0.42 * this.bagScale, over);
        spin = Math.sin(over * Math.PI) * 0.35;
      }

      tile.group.position.set(x, y + Math.sin(time * 0.9 + tile.phase) * 0.03 * (1 - drop), z);
      tile.group.rotation.set(0, spin * 0.6, spin);
      tile.group.scale.setScalar(scale);
      tile.shadow.visible = drop < 0.5;
      tile.group.visible = arrive > 0 && drop < 1;
    });
  }

  private updateCity(p: number, time: number) {
    const r = rideProgress(p);
    const here = this.curve.getPointAt(r, this.v1);
    const ahead = this.curve.getPointAt(Math.min(1, r + 0.004), this.v2);
    this.bike.position.set(here.x, 0, here.z);
    if (ahead.distanceToSquared(here) > 1e-8) {
      const heading = Math.atan2(ahead.x - here.x, ahead.z - here.z);
      // Lean into the bend: compare the heading a little way back with a little way ahead.
      const back = this.curve.getTangentAt(Math.max(0, r - 0.012), this.v2);
      const before = Math.atan2(back.x, back.z);
      const front = this.curve.getTangentAt(Math.min(1, r + 0.012), this.v2);
      let turn = Math.atan2(front.x, front.z) - before;
      if (turn > Math.PI) turn -= Math.PI * 2;
      if (turn < -Math.PI) turn += Math.PI * 2;
      this.bike.rotation.y = heading;
      const moving = r > 0.001 && r < 0.999 ? 1 : 0;
      this.bikeLean.rotation.z = lerp(this.bikeLean.rotation.z, -turn * 0.35 * moving, 0.2);
    }
    this.routeProgress.geometry.setDrawRange(0, Math.floor(r * this.routeSegments) * 6);
    this.pins.forEach((pin, i) => {
      pin.position.y = 0.12 + Math.sin(time * 2 + i * 1.7) * 0.06;
    });
  }

  private render() {
    if (this.disposed) return;
    this.update(this.clock.getElapsedTime());
    this.renderer.render(this.scene, this.camera);
  }

  private readonly tick = () => {
    if (!this.running) return;
    this.render();
    this.frame = requestAnimationFrame(this.tick);
  };

  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.frame = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.frame);
  }

  dispose() {
    this.stop();
    this.disposed = true;
    this.scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
      for (const m of Array.isArray(material) ? material : material ? [material] : []) {
        const map = (m as THREE.MeshBasicMaterial).map;
        if (map) map.dispose();
        m.dispose();
      }
    });
    this.renderer.dispose();
  }
}
