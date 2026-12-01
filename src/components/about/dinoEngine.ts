export type DinoGameState = 'idle' | 'running' | 'gameover' | 'paused';

export interface DinoEngineOptions {
  /** Called if score or state changes (optional) */
  onStateChange?: (state: DinoGameState) => void;
  /** Desktop height in CSS px (default: 168) */
  desktopHeight?: number;
  /** Mobile (<900px viewport) height in CSS px (default: 140) */
  mobileHeight?: number;
}

interface Cloud {
  xFrac: number; // initial x fraction (used in static reduced-motion)
  yFrac: number;
  x: number;
  y: number;
  speedScale: number;
  scale: number;
}

interface SceneryItem {
  x: number;
  type: 'saguaro' | 'rock';
  sprite: HTMLCanvasElement;
}

interface Obstacle {
  x: number;
  width: number;
  height: number;
  sprite: HTMLCanvasElement;
}

interface DustParticle {
  x: number;
  y: number;
  age: number;
  life: number;
  startR: number;
}

const HIGH_SCORE_KEY = 'portfolio_dino_hi';
const PIXEL_SCALE = 2;

const COLOR_INK = '#1a1a1a';
const COLOR_SUN_DUST = '#FFD60A';
const COLOR_MOUNTAIN = '#b9b6ad';
const COLOR_CLOUD_FILL = '#fcfbf7';
const COLOR_TOAST_PINK = '#FF2E7E';

const DASH_PATTERN = [14, 5, 4, 5, 22, 6, 3, 5, 18, 5, 6, 4];
const DASH_PATTERN_SUM = DASH_PATTERN.reduce((a, b) => a + b, 0);

// Original 22x25 Pixel-Art T-Rex Character Matrix (~50px tall at PIXEL_SCALE = 2)
// '.' = transparent, '#' = ink, 'E' = dead eye box background
const DINO_HEAD_NORMAL = [
  '...........#########..',
  '..........###########.',
  '..........###..######.',
  '..........###########.',
  '..........###########.',
  '..........#####.......',
  '..........#########...',
  '.........######.......',
];

const DINO_HEAD_DEAD = [
  '...........#########..',
  '..........##EEE######.',
  '..........##EEE######.',
  '..........##EEE######.',
  '..........###########.',
  '..........#####.......',
  '..........#########...',
  '.........######.......',
];

const DINO_TORSO = [
  '#.......########......',
  '#......###########....',
  '##....############.#..',
  '###..###########......',
  '################......',
  '.###############......',
  '..#############.......',
  '...###########........',
  '....#########.........',
  '.....#######..........',
];

const DINO_LEGS_IDLE = [
  '.....###..##..........',
  '.....##....#..........',
  '.....##....#..........',
  '.....##....#..........',
  '.....##....#..........',
  '.....##....#..........',
  '.....###...##.........',
];

const DINO_LEGS_RUN1 = [
  '.....###..##..........',
  '.....##....##.........',
  '.....##.....##........',
  '.....##...............',
  '.....##...............',
  '.....##...............',
  '.....###..............',
];

const DINO_LEGS_RUN2 = [
  '.....###..##..........',
  '.....##....#..........',
  '......##...#..........',
  '...........#..........',
  '...........#..........',
  '...........#..........',
  '...........##.........',
];

const DINO_LEGS_JUMP = [
  '.....###..##..........',
  '.....##....#..........',
  '......##...##.........',
  '.......##.............',
  '......................',
  '......................',
  '......................',
];

// Idle & Tall 2-arm Saguaro (13 cols x 23 rows -> 26x46 px)
const CACTUS_SAGUARO = [
  '.....###.....',
  '.....###.....',
  '.##..###.....',
  '###..###.....',
  '###..###..##.',
  '###..###..###',
  '###..###..###',
  '#####.##..###',
  '.####.##..###',
  '.....########',
  '.....#######.',
  '.....###.....',
  '.....###.....',
  '.....###.....',
  '.....###.....',
  '.....###.....',
  '.....###.....',
  '.....###.....',
  '.....###.....',
  '.....###.....',
  '.....###.....',
  '.....###.....',
  '.....###.....',
];

// Small Cactus (9 cols x 15 rows -> 18x30 px)
const CACTUS_SMALL = [
  '...###...',
  '...###...',
  '#..###...',
  '##.###.#.',
  '##.###.##',
  '######.##',
  '.#####.##',
  '...######',
  '...###...',
  '...###...',
  '...###...',
  '...###...',
  '...###...',
  '...###...',
  '...###...',
];

// Double Cactus (21 cols x 20 rows -> 42x40 px)
const CACTUS_DOUBLE = [
  '...###.........###...',
  '...###.........###...',
  '#..###..#......###...',
  '##.###.##...#..###.#.',
  '##.###.##..##..###.##',
  '######.##..#######.##',
  '.########...######.##',
  '...###.........######',
  '...###.........###...',
  '...###.........###...',
  '...###.........###...',
  '...###.........###...',
  '...###.........###...',
  '...###.........###...',
  '...###.........###...',
  '...###.........###...',
  '...###.........###...',
  '...###.........###...',
  '...###.........###...',
  '...###.........###...',
];

function createBitmapCanvas(rows: string[], isDead = false): HTMLCanvasElement {
  const oc = document.createElement('canvas');
  const rCount = rows.length;
  const cCount = rows[0].length;
  oc.width = cCount * PIXEL_SCALE;
  oc.height = rCount * PIXEL_SCALE;
  const octx = oc.getContext('2d');
  if (!octx) return oc;

  let eyeMinX = Infinity;
  let eyeMinY = Infinity;
  let eyeMaxX = -Infinity;
  let eyeMaxY = -Infinity;

  for (let r = 0; r < rCount; r++) {
    for (let c = 0; c < cCount; c++) {
      const ch = rows[r][c];
      if (ch === '#') {
        octx.fillStyle = COLOR_INK;
        octx.fillRect(c * PIXEL_SCALE, r * PIXEL_SCALE, PIXEL_SCALE, PIXEL_SCALE);
      } else if (ch === 'E') {
        octx.fillStyle = COLOR_CLOUD_FILL;
        const px = c * PIXEL_SCALE;
        const py = r * PIXEL_SCALE;
        octx.fillRect(px, py, PIXEL_SCALE, PIXEL_SCALE);
        eyeMinX = Math.min(eyeMinX, px);
        eyeMinY = Math.min(eyeMinY, py);
        eyeMaxX = Math.max(eyeMaxX, px + PIXEL_SCALE);
        eyeMaxY = Math.max(eyeMaxY, py + PIXEL_SCALE);
      }
    }
  }

  if (isDead && eyeMinX < eyeMaxX) {
    octx.strokeStyle = COLOR_INK;
    octx.lineWidth = 1.6;
    octx.lineCap = 'square';
    octx.beginPath();
    octx.moveTo(eyeMinX + 1, eyeMinY + 1);
    octx.lineTo(eyeMaxX - 1, eyeMaxY - 1);
    octx.moveTo(eyeMaxX - 1, eyeMinY + 1);
    octx.lineTo(eyeMinX + 1, eyeMaxY - 1);
    octx.stroke();
  }

  return oc;
}

function createRockSprite(): HTMLCanvasElement {
  const oc = document.createElement('canvas');
  oc.width = 30;
  oc.height = 16;
  const octx = oc.getContext('2d');
  if (!octx) return oc;

  octx.fillStyle = COLOR_CLOUD_FILL;
  octx.strokeStyle = COLOR_INK;
  octx.lineWidth = 1.8;
  octx.lineJoin = 'round';
  octx.lineCap = 'round';

  octx.beginPath();
  octx.moveTo(2, 15);
  octx.quadraticCurveTo(2, 9, 7, 9);
  octx.quadraticCurveTo(9, 3, 15, 4);
  octx.quadraticCurveTo(20, 4, 21, 9);
  octx.quadraticCurveTo(27, 9, 28, 15);
  octx.closePath();
  octx.fill();
  octx.stroke();

  // Subtle inner texture dots
  octx.fillStyle = 'rgba(26, 26, 26, 0.35)';
  octx.beginPath();
  octx.arc(10, 12, 0.9, 0, Math.PI * 2);
  octx.arc(15, 10, 0.9, 0, Math.PI * 2);
  octx.arc(20, 12, 0.9, 0, Math.PI * 2);
  octx.fill();

  return oc;
}

function hash2D(col: number, row: number): number {
  const n = Math.sin(col * 127.1 + row * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function pointInTriangle(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number
): boolean {
  const v0x = cx - ax;
  const v0y = cy - ay;
  const v1x = bx - ax;
  const v1y = by - ay;
  const v2x = px - ax;
  const v2y = py - ay;

  const dot00 = v0x * v0x + v0y * v0y;
  const dot01 = v0x * v1x + v0y * v1y;
  const dot02 = v0x * v2x + v0y * v2y;
  const dot11 = v1x * v1x + v1y * v1y;
  const dot12 = v1x * v2x + v1y * v2y;

  const invDenom = 1 / (dot00 * dot11 - dot01 * dot01);
  const u = (dot11 * dot02 - dot01 * dot12) * invDenom;
  const v = (dot00 * dot12 - dot01 * dot02) * invDenom;
  return u >= 0 && v >= 0 && u + v <= 1;
}

export class DinoEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private opts: DinoEngineOptions = {};

  private state: DinoGameState = 'idle';
  private destroyed = false;

  // Dimensions & DPR
  private width = 600;
  private height = 168;
  private dpr = 1;
  private groundY = 158;
  private artTop = 44;
  private artHeight = 114;
  private runwayStartX = 60;
  private isNarrowViewport = false;

  // Sprites
  private dinoSprites!: {
    idle: HTMLCanvasElement;
    run1: HTMLCanvasElement;
    run2: HTMLCanvasElement;
    jump: HTMLCanvasElement;
    dead: HTMLCanvasElement;
  };
  private saguaroSprite!: HTMLCanvasElement;
  private smallCactusSprite!: HTMLCanvasElement;
  private doubleCactusSprite!: HTMLCanvasElement;
  private rockSprite!: HTMLCanvasElement;
  private mountainCanvas: HTMLCanvasElement | null = null;
  private mountainSpanWidth = 0;

  // Game State
  private hasPlayedOnce = false;
  private score = 0;
  private highScore = 0;
  private distancePx = 0;
  private speed = 300;
  private runElapsed = 0;
  private gameoverAt = 0;
  private milestoneBlinkTimer = 0;
  private milestoneBlinkScore = 0;
  private lastMilestoneHundred = 0;
  private milestoneToastTimer = 0;
  private milestone300Shown = false;

  // Dino Physics
  private dinoX = 120;
  private dinoOffsetY = 0; // <= 0 when airborne (above ground)
  private dinoVy = 0;
  private isGrounded = true;
  private isJumpHeld = false;
  private isFastFallHeld = false;
  private runAnimTimer = 0;
  private runFrameToggle = false;
  private hintBobTimer = 0;

  // World Objects
  private clouds: Cloud[] = [];
  private idleScenery: SceneryItem[] = [];
  private obstacles: Obstacle[] = [];
  private dustParticles: DustParticle[] = [];
  private dustSpawnTimer = 0;
  private groundDashOffset = 0;
  private mountainOffset = 0;
  private spawnDelayTimer = 0;
  private nextGapPx = 280;

  // Lifecycle & Input
  private rafId: number | null = null;
  private lastTime = 0;
  private isInView = true;
  private isHovered = false;
  private isFocused = false;
  private prefersReducedMotion = false;
  private debugHitbox = false;

  private resizeObserver: ResizeObserver | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private motionMediaQuery: MediaQueryList | null = null;

  // Bound handlers for clean removal
  private boundKeyDown = (e: KeyboardEvent) => this.handleKeyDown(e);
  private boundKeyUp = (e: KeyboardEvent) => this.handleKeyUp(e);
  private boundPointerDown = (e: PointerEvent) => this.handlePointerDown(e);
  private boundPointerUp = () => this.handlePointerUp();
  private boundPointerEnter = () => {
    this.isHovered = true;
  };
  private boundPointerLeave = () => {
    this.isHovered = false;
  };
  private boundFocus = () => {
    this.isFocused = true;
    if (this.state === 'idle') {
      this.draw();
    }
  };
  private boundBlur = () => {
    this.isFocused = false;
    this.isJumpHeld = false;
    this.isFastFallHeld = false;
    if (this.state === 'running') {
      this.pauseGame();
    } else if (this.state === 'idle') {
      this.draw();
    }
  };
  private boundVisibilityChange = () => {
    if (document.hidden && this.state === 'running') {
      this.pauseGame();
    }
  };
  private boundMotionChange = (e: MediaQueryListEvent) => {
    this.prefersReducedMotion = e.matches;
    if (this.prefersReducedMotion && this.state === 'idle') {
      this.stopLoop();
      this.draw();
    } else if (!this.prefersReducedMotion && this.isInView) {
      this.startLoop();
    }
  };

  public init(canvas: HTMLCanvasElement, opts: DinoEngineOptions = {}): void {
    this.destroy();
    this.destroyed = false;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.opts = opts;

    try {
      const saved = localStorage.getItem(HIGH_SCORE_KEY);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed > 0) {
          this.highScore = parsed;
        }
      }
    } catch {
      // Ignore storage failures
    }

    try {
      this.debugHitbox = new URLSearchParams(window.location.search).get('hitbox') === '1';
    } catch {
      this.debugHitbox = false;
    }

    this.motionMediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.prefersReducedMotion = this.motionMediaQuery.matches;

    this.dinoSprites = {
      idle: createBitmapCanvas([...DINO_HEAD_NORMAL, ...DINO_TORSO, ...DINO_LEGS_IDLE]),
      run1: createBitmapCanvas([...DINO_HEAD_NORMAL, ...DINO_TORSO, ...DINO_LEGS_RUN1]),
      run2: createBitmapCanvas([...DINO_HEAD_NORMAL, ...DINO_TORSO, ...DINO_LEGS_RUN2]),
      jump: createBitmapCanvas([...DINO_HEAD_NORMAL, ...DINO_TORSO, ...DINO_LEGS_JUMP]),
      dead: createBitmapCanvas([...DINO_HEAD_DEAD, ...DINO_TORSO, ...DINO_LEGS_IDLE], true),
    };

    this.saguaroSprite = createBitmapCanvas(CACTUS_SAGUARO);
    this.smallCactusSprite = createBitmapCanvas(CACTUS_SMALL);
    this.doubleCactusSprite = createBitmapCanvas(CACTUS_DOUBLE);
    this.rockSprite = createRockSprite();

    this.measureAndResize();
    this.setupIdleScene();
    this.syncDataset();

    // Listeners
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    canvas.addEventListener('pointerdown', this.boundPointerDown);
    window.addEventListener('pointerup', this.boundPointerUp);
    window.addEventListener('pointercancel', this.boundPointerUp);
    canvas.addEventListener('pointerenter', this.boundPointerEnter);
    canvas.addEventListener('pointerleave', this.boundPointerLeave);
    canvas.addEventListener('focus', this.boundFocus);
    canvas.addEventListener('blur', this.boundBlur);
    document.addEventListener('visibilitychange', this.boundVisibilityChange);
    this.motionMediaQuery.addEventListener('change', this.boundMotionChange);

    // ResizeObserver on wrapper / parent
    this.resizeObserver = new ResizeObserver(() => {
      if (this.destroyed) return;
      this.measureAndResize();
      if (this.state === 'idle') {
        this.positionIdleObjects();
      }
      this.draw();
    });
    if (canvas.parentElement) {
      this.resizeObserver.observe(canvas.parentElement);
    } else {
      this.resizeObserver.observe(canvas);
    }

    // IntersectionObserver (threshold 0.2 per spec)
    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        if (this.destroyed) return;
        const entry = entries[0];
        const nowInView = entry.isIntersecting && entry.intersectionRatio >= 0.2;
        this.isInView = nowInView;
        if (!nowInView) {
          if (this.state === 'running') {
            this.pauseGame();
          }
          this.stopLoop();
        } else {
          if (this.shouldAnimate()) {
            this.startLoop();
          } else {
            this.draw();
          }
        }
      },
      { threshold: [0, 0.2, 0.5] }
    );
    this.intersectionObserver.observe(canvas);

    // Await fonts before first crisp text draw, then redraw
    this.draw();
    if (document.fonts && document.fonts.load) {
      Promise.all([
        document.fonts.load('18px "Caveat Brush"'),
        document.fonts.load('700 14px "Space Mono"'),
      ])
        .then(() => {
          if (!this.destroyed) {
            this.draw();
          }
        })
        .catch(() => {
          // Ignore font load errors
        });
    }

    if (this.shouldAnimate()) {
      this.startLoop();
    }
  }

  public destroy(): void {
    this.destroyed = true;
    this.stopLoop();

    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('pointerup', this.boundPointerUp);
    window.removeEventListener('pointercancel', this.boundPointerUp);
    document.removeEventListener('visibilitychange', this.boundVisibilityChange);

    if (this.canvas) {
      this.canvas.removeEventListener('pointerdown', this.boundPointerDown);
      this.canvas.removeEventListener('pointerenter', this.boundPointerEnter);
      this.canvas.removeEventListener('pointerleave', this.boundPointerLeave);
      this.canvas.removeEventListener('focus', this.boundFocus);
      this.canvas.removeEventListener('blur', this.boundBlur);
    }

    if (this.motionMediaQuery) {
      this.motionMediaQuery.removeEventListener('change', this.boundMotionChange);
      this.motionMediaQuery = null;
    }

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    if (this.intersectionObserver) {
      this.intersectionObserver.disconnect();
      this.intersectionObserver = null;
    }

    this.canvas = null;
    this.ctx = null;
  }

  private shouldAnimate(): boolean {
    if (!this.isInView) return false;
    if (this.state === 'running') return true;
    if (this.state === 'idle' && !this.prefersReducedMotion) return true;
    return false;
  }

  private measureAndResize(): void {
    if (!this.canvas || !this.ctx) return;
    const container = this.canvas.parentElement;
    const vw = window.innerWidth;
    this.isNarrowViewport = vw < 900;

    const targetH = this.isNarrowViewport
      ? (this.opts.mobileHeight ?? 140)
      : (this.opts.desktopHeight ?? 168);

    const measuredW = container ? container.clientWidth : this.canvas.clientWidth;
    this.width = Math.max(260, measuredW || 600);
    this.height = targetH;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Artwork geometry
    this.groundY = this.height - 10;
    this.artHeight = this.isNarrowViewport ? 96 : 114;
    this.artTop = this.groundY - this.artHeight;
    this.runwayStartX = this.isNarrowViewport ? this.width * 0.04 : this.width * 0.1;
    this.dinoX = this.isNarrowViewport ? this.width * 0.14 : this.width * 0.21;

    this.canvas.dataset.groundOffsetBottom = String(this.height - this.groundY);
    this.buildMountainSprite();
  }

  private buildMountainSprite(): void {
    // Two overlapping peaks between x = 46% and 85% of canvas width -> span 0.39 * width
    const spanW = Math.max(120, Math.round(this.width * 0.42));
    const spanH = this.artHeight;
    this.mountainSpanWidth = spanW;

    const mc = document.createElement('canvas');
    mc.width = Math.ceil(spanW * this.dpr);
    mc.height = Math.ceil(spanH * this.dpr);
    const mctx = mc.getContext('2d');
    if (!mctx) return;
    mctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Relative coordinates inside mountain sprite starting at 0.46 * width
    // Left peak: 0 -> 0.26 * W (peak at 0.12 * W -> ~30% of spanW, y = 0.56 * artHeight)
    // Right peak: 0.13 * W -> 0.39 * W (peak at 0.28 * W -> ~69% of spanW, y = 0.36 * artHeight)
    const p1Ax = 0;
    const p1Ay = spanH;
    const p1Px = spanW * 0.29;
    const p1Py = spanH * 0.55;
    const p1Bx = spanW * 0.62;
    const p1By = spanH;

    const p2Ax = spanW * 0.31;
    const p2Ay = spanH;
    const p2Px = spanW * 0.68;
    const p2Py = spanH * 0.35;
    const p2Bx = spanW * 0.94;
    const p2By = spanH;

    // Halftone dot grid: r = 1.2px, spacing = 4px, sparser toward the peak
    mctx.fillStyle = COLOR_MOUNTAIN;
    const step = 4;
    for (let gy = 2; gy < spanH - 1; gy += step) {
      for (let gx = 2; gx < spanW; gx += step) {
        const inLeft = pointInTriangle(gx, gy, p1Ax, p1Ay, p1Px, p1Py, p1Bx, p1By);
        const inRight = pointInTriangle(gx, gy, p2Ax, p2Ay, p2Px, p2Py, p2Bx, p2By);
        if (!inLeft && !inRight) continue;

        let hNorm = 0;
        if (inRight && !inLeft) {
          hNorm = Math.max(0, Math.min(1, (spanH - gy) / (spanH - p2Py)));
        } else if (inLeft) {
          hNorm = Math.max(0, Math.min(1, (spanH - gy) / (spanH - p1Py)));
        }

        // Sparser toward the peak
        const threshold = Math.pow(hNorm, 1.15) * 0.78;
        const h = hash2D(Math.round(gx / step), Math.round(gy / step));
        if (h < threshold) continue;

        mctx.beginPath();
        mctx.arc(gx, gy, 1.2, 0, Math.PI * 2);
        mctx.fill();
      }
    }

    // Thin dark ink outline on ridges only (1px)
    mctx.strokeStyle = 'rgba(26, 26, 26, 0.52)';
    mctx.lineWidth = 1;
    mctx.lineJoin = 'round';
    mctx.lineCap = 'round';

    // Back (right) peak ridge (left slope up to peak, right slope down)
    // Intersection of p1 right slope and p2 left slope
    mctx.beginPath();
    mctx.moveTo(p2Ax + (p2Px - p2Ax) * 0.28, spanH - (spanH - p2Py) * 0.28);
    mctx.lineTo(p2Px, p2Py);
    mctx.lineTo(p2Bx, p2By - 1);
    mctx.stroke();

    // Front (left) peak ridge
    mctx.beginPath();
    mctx.moveTo(p1Ax, p1By - 1);
    mctx.lineTo(p1Px, p1Py);
    mctx.lineTo(p1Bx * 0.88, spanH - (spanH - p1Py) * 0.12);
    mctx.stroke();

    this.mountainCanvas = mc;
  }

  private setupIdleScene(): void {
    this.state = 'idle';
    this.score = 0;
    this.distancePx = 0;
    this.speed = 300;
    this.runElapsed = 0;
    this.dinoOffsetY = 0;
    this.dinoVy = 0;
    this.isGrounded = true;
    this.obstacles = [];
    this.dustParticles = [];
    this.milestoneBlinkTimer = 0;
    this.lastMilestoneHundred = 0;
    this.milestoneToastTimer = 0;
    this.milestone300Shown = false;

    this.positionIdleObjects();
    this.syncDataset();
  }

  private positionIdleObjects(): void {
    // Fewer clouds below 900px (kept right of the idle hint over the dino)
    const cloudDefs = this.isNarrowViewport
      ? [
          { xFrac: 0.48, yFrac: 0.14, speedScale: 0.24, scale: 0.88 },
          { xFrac: 0.64, yFrac: 0.34, speedScale: 0.26, scale: 0.84 },
        ]
      : [
          { xFrac: 0.06, yFrac: 0.12, speedScale: 0.23, scale: 1.0 },
          { xFrac: 0.34, yFrac: 0.30, speedScale: 0.25, scale: 0.92 },
          { xFrac: 0.64, yFrac: 0.20, speedScale: 0.24, scale: 0.96 },
          { xFrac: 0.89, yFrac: 0.34, speedScale: 0.26, scale: 0.92 },
        ];

    this.clouds = cloudDefs.map((d) => ({
      xFrac: d.xFrac,
      yFrac: d.yFrac,
      x: this.width * d.xFrac,
      y: this.artTop + this.artHeight * d.yFrac,
      speedScale: d.speedScale,
      scale: d.scale,
    }));

    this.idleScenery = [
      { x: this.width * 0.44, type: 'saguaro', sprite: this.saguaroSprite },
      { x: this.width * 0.59, type: 'rock', sprite: this.rockSprite },
      { x: this.width * 0.84, type: 'saguaro', sprite: this.saguaroSprite },
    ];

    this.mountainOffset = 0;
  }

  private startNewRun(triggerJump = true): void {
    this.hasPlayedOnce = true;
    this.state = 'running';
    this.score = 0;
    this.distancePx = 0;
    this.speed = 300;
    this.runElapsed = 0;
    this.obstacles = [];
    this.dustParticles = [];
    this.dustSpawnTimer = 0;
    this.milestoneBlinkTimer = 0;
    this.lastMilestoneHundred = 0;
    this.milestoneToastTimer = 0;
    this.milestone300Shown = false;

    // First real obstacle spawns after >= 1.2s
    this.spawnDelayTimer = 1.25;
    this.nextGapPx = this.computeRandomGapPx();

    if (triggerJump) {
      this.performJump();
    }

    this.syncDataset();
    this.opts.onStateChange?.(this.state);
    this.startLoop();
  }

  private performJump(): void {
    if (!this.isGrounded) return;
    this.dinoVy = -580; // gravity 2400 -> apex ~70px, air-time ~0.483s
    this.isGrounded = false;
    this.isJumpHeld = true;
  }

  private pauseGame(): void {
    if (this.state !== 'running') return;
    this.state = 'paused';
    this.persistHighScore();
    this.syncDataset();
    this.opts.onStateChange?.(this.state);
    this.draw();
  }

  private resumeGame(): void {
    if (this.state !== 'paused') return;
    this.state = 'running';
    this.lastTime = performance.now();
    this.syncDataset();
    this.opts.onStateChange?.(this.state);
    this.startLoop();
  }

  private triggerGameOver(): void {
    this.state = 'gameover';
    this.gameoverAt = performance.now();
    this.isJumpHeld = false;
    this.isFastFallHeld = false;
    if (this.score > this.highScore) {
      this.highScore = this.score;
    }
    this.persistHighScore();
    this.syncDataset();
    this.opts.onStateChange?.(this.state);
    this.draw();
  }

  private persistHighScore(): void {
    try {
      localStorage.setItem(HIGH_SCORE_KEY, String(this.highScore));
    } catch {
      // Ignore storage errors
    }
  }

  private syncDataset(): void {
    if (!this.canvas) return;
    this.canvas.dataset.gameState = this.state;
    this.canvas.dataset.score = String(this.score);
    this.canvas.dataset.highScore = String(this.highScore);
    this.canvas.dataset.hasPlayed = String(this.hasPlayedOnce);
  }

  private computeRandomGapPx(): number {
    const airTime = (2 * 580) / 2400; // ~0.4833s
    const currentJumpDist = this.speed * airTime;
    const minGap = currentJumpDist * 1.45;
    return minGap + Math.random() * 160;
  }

  private spawnObstacle(): void {
    const r = Math.random();
    let sprite = this.smallCactusSprite;
    if (r > 0.65) {
      sprite = this.doubleCactusSprite;
    } else if (r > 0.3) {
      sprite = this.saguaroSprite;
    }

    this.obstacles.push({
      x: this.width + 24,
      width: sprite.width,
      height: sprite.height,
      sprite,
    });
    this.nextGapPx = this.computeRandomGapPx();
  }

  private handleJumpInput(focusCanvas = false): void {
    if (focusCanvas && this.canvas) {
      this.canvas.focus({ preventScroll: true });
      this.isFocused = true;
    }

    if (this.state === 'idle') {
      this.startNewRun(true);
      return;
    }

    if (this.state === 'paused') {
      this.resumeGame();
      return;
    }

    if (this.state === 'gameover') {
      if (performance.now() - this.gameoverAt >= 300) {
        this.startNewRun(true);
      }
      return;
    }

    if (this.state === 'running') {
      this.performJump();
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    const isJumpKey = e.code === 'Space' || e.key === ' ' || e.code === 'ArrowUp' || e.code === 'KeyW';
    const isDownKey = e.code === 'ArrowDown';
    if (!isJumpKey && !isDownKey) return;

    const canvasFocused = document.activeElement === this.canvas || this.isFocused;
    const active = canvasFocused || this.isHovered || (this.state === 'running' && this.isInView);
    if (!active) return;

    e.preventDefault();
    if (e.repeat) return;

    if (isJumpKey) {
      this.handleJumpInput(true);
    } else if (isDownKey && this.state === 'running') {
      this.isFastFallHeld = true;
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    const isJumpKey = e.code === 'Space' || e.key === ' ' || e.code === 'ArrowUp' || e.code === 'KeyW';
    const isDownKey = e.code === 'ArrowDown';

    if (isJumpKey) {
      this.isJumpHeld = false;
      if (this.state === 'running' && !this.isGrounded && this.dinoVy < -190) {
        this.dinoVy = -190;
      }
    } else if (isDownKey) {
      this.isFastFallHeld = false;
    }
  }

  private handlePointerDown(e: PointerEvent): void {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.handleJumpInput(true);
  }

  private handlePointerUp(): void {
    this.isJumpHeld = false;
    if (this.state === 'running' && !this.isGrounded && this.dinoVy < -190) {
      this.dinoVy = -190;
    }
  }

  private startLoop(): void {
    if (this.rafId !== null || this.destroyed) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      if (this.destroyed) {
        this.rafId = null;
        return;
      }
      if (!this.shouldAnimate()) {
        this.rafId = null;
        return;
      }
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(0.05, Math.max(0, rawDt));

      this.update(dt);
      this.draw();

      if (this.shouldAnimate()) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private update(dt: number): void {
    if (this.state === 'idle') {
      // Ambient animation: dino runs in place, ground dashes & clouds drift slowly, cacti sit still
      this.runAnimTimer += dt;
      if (this.runAnimTimer >= 0.16) {
        this.runFrameToggle = !this.runFrameToggle;
        this.runAnimTimer = 0;
      }
      this.hintBobTimer += dt;
      this.groundDashOffset = (this.groundDashOffset + 38 * dt) % DASH_PATTERN_SUM;
      for (const c of this.clouds) {
        c.x -= 10 * dt;
        if (c.x < -60) {
          c.x = this.width + 40;
        }
      }
      return;
    }

    if (this.state !== 'running') return;

    // Speed ramp: 300 px/s easing up to 620 px/s
    this.runElapsed += dt;
    const progress = Math.min(1, this.runElapsed / 45);
    const eased = 1 - Math.pow(1 - progress, 2);
    this.speed = 300 + (620 - 300) * eased;

    // Scrolling layers
    this.groundDashOffset = (this.groundDashOffset + this.speed * dt) % DASH_PATTERN_SUM;
    const mountainWrap = Math.max(this.width, this.mountainSpanWidth + 80);
    this.mountainOffset = (this.mountainOffset + this.speed * 0.1 * dt) % mountainWrap;

    for (const c of this.clouds) {
      c.x -= this.speed * 0.25 * dt;
      if (c.x < -65) {
        c.x = this.width + 30 + Math.random() * 50;
      }
    }

    // Idle scenery scrolls off once with NO collision
    for (let i = this.idleScenery.length - 1; i >= 0; i--) {
      this.idleScenery[i].x -= this.speed * dt;
      if (this.idleScenery[i].x < -60) {
        this.idleScenery.splice(i, 1);
      }
    }

    // Dino leg cycle
    this.runAnimTimer += dt;
    if (this.runAnimTimer >= 0.1) {
      this.runFrameToggle = !this.runFrameToggle;
      this.runAnimTimer = 0;
    }

    // Jump physics
    if (!this.isGrounded) {
      const g = this.isFastFallHeld ? 4800 : 2400;
      this.dinoVy += g * dt;
      this.dinoOffsetY += this.dinoVy * dt;

      // Never clip canvas top
      const dinoH = this.dinoSprites.idle.height;
      const minOffsetY = -(this.groundY - dinoH - 2);
      if (this.dinoOffsetY < minOffsetY) {
        this.dinoOffsetY = minOffsetY;
        if (this.dinoVy < 0) this.dinoVy = 0;
      }

      if (this.dinoOffsetY >= 0) {
        this.dinoOffsetY = 0;
        this.dinoVy = 0;
        this.isGrounded = true;
      }
    }

    // Live dust trail every ~0.12s while grounded, shrinking & fading over 0.4s
    if (this.isGrounded) {
      this.dustSpawnTimer += dt;
      if (this.dustSpawnTimer >= 0.12) {
        this.dustSpawnTimer = 0;
        this.dustParticles.push({
          x: this.dinoX + 6,
          y: this.groundY - 4,
          age: 0,
          life: 0.4,
          startR: 3.5,
        });
      }
    }

    for (let i = this.dustParticles.length - 1; i >= 0; i--) {
      const p = this.dustParticles[i];
      p.age += dt;
      p.x -= this.speed * 0.35 * dt;
      if (p.age >= p.life) {
        this.dustParticles.splice(i, 1);
      }
    }

    // Obstacles
    if (this.spawnDelayTimer > 0) {
      this.spawnDelayTimer -= dt;
      if (this.spawnDelayTimer <= 0) {
        this.spawnObstacle();
      }
    } else {
      const last = this.obstacles[this.obstacles.length - 1];
      if (!last || this.width - (last.x + last.width) >= this.nextGapPx) {
        this.spawnObstacle();
      }
    }

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      this.obstacles[i].x -= this.speed * dt;
      if (this.obstacles[i].x + this.obstacles[i].width < -40) {
        this.obstacles.splice(i, 1);
      }
    }

    // Score & milestones
    this.distancePx += this.speed * dt;
    const prevScore = this.score;
    this.score = Math.floor(this.distancePx / 25);

    if (this.score > this.highScore) {
      this.highScore = this.score;
    }

    const currHundred = Math.floor(this.score / 100);
    if (currHundred > this.lastMilestoneHundred && this.score >= 100) {
      this.lastMilestoneHundred = currHundred;
      this.milestoneBlinkTimer = 0.9;
      this.milestoneBlinkScore = currHundred * 100;
      this.persistHighScore();
    }

    if (this.milestoneBlinkTimer > 0) {
      this.milestoneBlinkTimer = Math.max(0, this.milestoneBlinkTimer - dt);
    }

    if (this.score >= 300 && !this.milestone300Shown) {
      this.milestone300Shown = true;
      this.milestoneToastTimer = 2.5;
    }
    if (this.milestoneToastTimer > 0) {
      this.milestoneToastTimer = Math.max(0, this.milestoneToastTimer - dt);
    }

    if (this.score !== prevScore && this.score % 10 === 0) {
      this.syncDataset();
    }

    // Collision (AABB shrunk by 18%)
    const dSprite = this.getCurrentDinoSprite();
    const dw = dSprite.width;
    const dh = dSprite.height;
    const dx = this.dinoX;
    const dy = this.groundY - dh + this.dinoOffsetY;

    const dInsetX = dw * 0.09;
    const dInsetY = dh * 0.09;
    const dBox = {
      x: dx + dInsetX,
      y: dy + dInsetY,
      w: dw * 0.82,
      h: dh * 0.82,
    };

    for (const obs of this.obstacles) {
      const oy = this.groundY - obs.height;
      const oInsetX = obs.width * 0.09;
      const oInsetY = obs.height * 0.09;
      const oBox = {
        x: obs.x + oInsetX,
        y: oy + oInsetY,
        w: obs.width * 0.82,
        h: obs.height * 0.82,
      };

      const overlap =
        dBox.x < oBox.x + oBox.w &&
        dBox.x + dBox.w > oBox.x &&
        dBox.y < oBox.y + oBox.h &&
        dBox.y + dBox.h > oBox.y;

      if (overlap) {
        this.triggerGameOver();
        return;
      }
    }
  }

  private getCurrentDinoSprite(): HTMLCanvasElement {
    if (this.state === 'gameover') return this.dinoSprites.dead;
    if (!this.isGrounded) return this.dinoSprites.jump;
    if (this.state === 'idle' && this.prefersReducedMotion) return this.dinoSprites.idle;
    return this.runFrameToggle ? this.dinoSprites.run1 : this.dinoSprites.run2;
  }

  private drawCloud(ctx: CanvasRenderingContext2D, cx: number, topY: number, scale: number): void {
    ctx.save();
    ctx.translate(cx, topY);
    ctx.scale(scale, scale);

    ctx.fillStyle = COLOR_CLOUD_FILL;
    ctx.strokeStyle = COLOR_INK;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 3 bumps + flat bottom (~46px wide, ~16px tall)
    ctx.beginPath();
    ctx.moveTo(-22, 15);
    ctx.quadraticCurveTo(-24, 9, -17, 9);
    ctx.quadraticCurveTo(-15, 5, -9, 6);
    ctx.quadraticCurveTo(-6, 0, 1, 0);
    ctx.quadraticCurveTo(8, 0, 10, 6);
    ctx.quadraticCurveTo(16, 5, 19, 9);
    ctx.quadraticCurveTo(23, 10, 22, 15);
    ctx.closePath();

    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Clouds (full canvas width)
    for (const c of this.clouds) {
      this.drawCloud(ctx, c.x, c.y, c.scale);
    }

    // 2. Solid Yellow Sun (r ~14px, no outline) at x 78%, y 18%
    const sunX = this.width * 0.78;
    const sunY = this.artTop + this.artHeight * 0.18;
    const sunR = this.isNarrowViewport ? 11 : 14;
    ctx.fillStyle = COLOR_SUN_DUST;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    // Clip ground, mountains, and cacti to runwayStartX so ground/obstacles never leak left of runway
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.runwayStartX, 0, this.width - this.runwayStartX, this.height);
    ctx.clip();

    // 3. Halftone Mountains (scrolling at 0.1x, wrapping)
    if (this.mountainCanvas) {
      const baseStartX = this.width * 0.46;
      const mountainWrap = Math.max(this.width, this.mountainSpanWidth + 80);
      const mx1 = baseStartX - this.mountainOffset;
      ctx.drawImage(
        this.mountainCanvas,
        mx1,
        this.artTop,
        this.mountainSpanWidth,
        this.artHeight
      );
      if (mx1 + this.mountainSpanWidth < this.width) {
        ctx.drawImage(
          this.mountainCanvas,
          mx1 + mountainWrap,
          this.artTop,
          this.mountainSpanWidth,
          this.artHeight
        );
      } else if (mx1 > this.runwayStartX && mx1 + mountainWrap < this.width + this.mountainSpanWidth) {
        ctx.drawImage(
          this.mountainCanvas,
          mx1 - mountainWrap,
          this.artTop,
          this.mountainSpanWidth,
          this.artHeight
        );
      }
    }

    // 4. Ground: 2px dashed ink line with mixed dash lengths from runwayStartX to right edge
    ctx.save();
    ctx.strokeStyle = COLOR_INK;
    ctx.lineWidth = 2;
    ctx.setLineDash(DASH_PATTERN);
    ctx.lineDashOffset = this.groundDashOffset;
    ctx.beginPath();
    ctx.moveTo(this.runwayStartX, this.groundY);
    ctx.lineTo(this.width, this.groundY);
    ctx.stroke();
    ctx.restore();

    // 5. Idle Scenery (saguaros & rock)
    for (const item of this.idleScenery) {
      const sy = this.groundY - item.sprite.height;
      ctx.drawImage(item.sprite, Math.round(item.x), Math.round(sy));
    }

    // 6. Real Game Obstacles
    for (const obs of this.obstacles) {
      const oy = this.groundY - obs.height;
      ctx.drawImage(obs.sprite, Math.round(obs.x), Math.round(oy));

      if (this.debugHitbox) {
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.85)';
        ctx.lineWidth = 1;
        ctx.strokeRect(
          obs.x + obs.width * 0.09,
          oy + obs.height * 0.09,
          obs.width * 0.82,
          obs.height * 0.82
        );
      }
    }

    ctx.restore(); // End runway clip

    // 7. Dust Dots
    if (this.state === 'idle') {
      // Static 3 yellow dust dots (r 3.5, 3, 2.2) just behind dino's feet, spaced 14px apart
      const dustY = this.groundY - 5;
      const feetLeft = this.dinoX - 6;
      const dots = [
        { x: feetLeft, r: 3.5 },
        { x: feetLeft - 14, r: 3.0 },
        { x: feetLeft - 28, r: 2.2 },
      ];
      ctx.fillStyle = COLOR_SUN_DUST;
      for (const d of dots) {
        ctx.beginPath();
        ctx.arc(d.x, dustY, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      for (const p of this.dustParticles) {
        const t = Math.min(1, p.age / p.life);
        const r = Math.max(0.2, p.startR * (1 - t));
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.fillStyle = COLOR_SUN_DUST;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 8. Dino
    const dSprite = this.getCurrentDinoSprite();
    const dy = this.groundY - dSprite.height + this.dinoOffsetY;
    ctx.drawImage(dSprite, Math.round(this.dinoX), Math.round(dy));

    if (this.debugHitbox) {
      ctx.strokeStyle = 'rgba(255, 0, 0, 0.85)';
      ctx.lineWidth = 1;
      ctx.strokeRect(
        this.dinoX + dSprite.width * 0.09,
        dy + dSprite.height * 0.09,
        dSprite.width * 0.82,
        dSprite.height * 0.82
      );
    }

    // 9. UI Overlays (Hint / Score / Toast / GameOver / Paused)
    const handFont = '"Caveat Brush", cursive';
    const monoFont = '"Space Mono", monospace';

    // Idle Hint: keyboard Tab focus-visible cue ("press space to play" at full opacity) or initial pre-play cue
    if (this.state === 'idle') {
      let isKeyboardFocused = false;
      try {
        isKeyboardFocused = !!(this.canvas && this.canvas.matches(':focus-visible'));
      } catch {
        isKeyboardFocused = false;
      }

      if (isKeyboardFocused || !this.hasPlayedOnce) {
        const bob = this.prefersReducedMotion ? 0 : Math.sin(this.hintBobTimer * 4) * 3;
        const hintX = Math.max(this.runwayStartX + 75, this.dinoX + 22);
        const hintY = Math.max(22, dy - 42 + bob);
        const hintText = isKeyboardFocused ? 'press space to play' : 'press space or tap to play';
        const textColor = isKeyboardFocused ? COLOR_INK : 'rgba(26, 26, 26, 0.55)';
        const arrowColor = isKeyboardFocused ? COLOR_INK : 'rgba(26, 26, 26, 0.5)';

        ctx.save();
        ctx.font = `400 18px ${handFont}`;
        ctx.fillStyle = textColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(hintText, hintX, hintY);

        // Small bobbing arrow beneath hint pointing to dino
        const arrowY = hintY + 5;
        ctx.strokeStyle = arrowColor;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(hintX, arrowY);
        ctx.lineTo(hintX, arrowY + 10);
        ctx.moveTo(hintX - 4, arrowY + 6);
        ctx.lineTo(hintX, arrowY + 10);
        ctx.lineTo(hintX + 4, arrowY + 6);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Score top-right (visible when running, paused, gameover, or if persisted highScore > 0)
    if (this.state !== 'idle' || this.highScore > 0) {
      const hiStr = String(Math.min(99999, this.highScore)).padStart(5, '0');
      const isBlinking = this.milestoneBlinkTimer > 0;
      const blinkVisible = !isBlinking || Math.floor(this.milestoneBlinkTimer / 0.15) % 2 === 0;
      const shownScore = isBlinking ? this.milestoneBlinkScore : this.score;
      const scStr = String(Math.min(99999, shownScore)).padStart(5, '0');

      ctx.save();
      ctx.font = `700 13px ${monoFont}`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      const rightEdge = this.width - 6;
      const topY = 8;

      if (blinkVisible) {
        ctx.fillStyle = COLOR_INK;
        ctx.fillText(scStr, rightEdge, topY);
      }

      const scoreMetrics = ctx.measureText('00000');
      ctx.fillStyle = 'rgba(26, 26, 26, 0.55)';
      ctx.fillText(`HI ${hiStr}`, rightEdge - scoreMetrics.width - 14, topY);
      ctx.restore();
    }

    // 300-point Pink Handwritten Toast
    if (this.milestoneToastTimer > 0 && this.state === 'running') {
      const alpha = this.milestoneToastTimer < 0.5 ? this.milestoneToastTimer / 0.5 : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `400 19px ${handFont}`;
      ctx.fillStyle = COLOR_TOAST_PINK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('nice! now check my work ↓', this.dinoX + 95, Math.max(24, dy - 16));
      ctx.restore();
    }

    // Game Over Overlay
    if (this.state === 'gameover') {
      const centerX = Math.max(this.width * 0.54, this.dinoX + 120);
      const centerY = this.artTop + this.artHeight * 0.34;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.font = `700 15px ${monoFont}`;
      ctx.fillStyle = COLOR_INK;
      ctx.fillText('G A M E   O V E R', centerX, centerY);

      ctx.font = `400 19px ${handFont}`;
      ctx.fillStyle = 'rgba(26, 26, 26, 0.72)';
      ctx.fillText('tap or press space to retry', centerX, centerY + 24);
      ctx.restore();
    }

    // Paused Overlay (placed at 55% of artwork height with paper halo)
    if (this.state === 'paused') {
      const centerX = Math.max(this.width * 0.54, this.dinoX + 120);
      const centerY = this.artTop + this.artHeight * 0.55;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `400 20px ${handFont}`;
      ctx.lineJoin = 'round';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#f4f2ed';
      ctx.strokeText('paused: tap to resume', centerX, centerY);
      ctx.fillStyle = COLOR_INK;
      ctx.fillText('paused: tap to resume', centerX, centerY);
      ctx.restore();
    }
  }
}
