import { getTT } from '../platform/douyin';

export const LOGICAL_W = 390;

export interface InputHandlers {
  onDown: (lx: number, ly: number) => void;
  onMove: (lx: number, ly: number) => void;
  onUp: (lx: number, ly: number) => void;
  onWheel?: (deltaY: number) => void;
}

export interface RuntimeSurface {
  isDouyin: boolean;
  canvas: any;
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  safeTop: number;
  loadImage: (src: string) => any | null;
  subscribeInput: (handlers: InputHandlers) => () => void;
  scheduleFrame: (cb: (now: number) => void) => number;
  cancelFrame: (id: number) => void;
}

interface ImageEntry {
  img: any;
  status: 'loading' | 'loaded' | 'error';
}

function normalizeAssetPath(src: string): string {
  return src.replace(/^\.\//, '').replace(/^\/+/, '');
}

function createImageCache(isDouyin: boolean, onLoaded: () => void) {
  const cache = new Map<string, ImageEntry>();
  const tt = getTT();

  return (rawSrc: string): any | null => {
    if (!rawSrc) return null;
    const src = normalizeAssetPath(rawSrc);
    if (src.toLowerCase().endsWith('.svg')) {
      return null;
    }

    const existing = cache.get(src);
    if (existing) {
      return existing.status === 'loaded' ? existing.img : null;
    }

    let img: any = null;
    try {
      if (isDouyin && tt?.createImage) {
        img = tt.createImage();
      } else if (typeof Image !== 'undefined') {
        img = new Image();
      }
    } catch {
      return null;
    }

    if (!img) return null;

    const entry: ImageEntry = { img, status: 'loading' };
    cache.set(src, entry);

    img.onload = () => {
      entry.status = 'loaded';
      onLoaded();
    };
    img.onerror = () => {
      entry.status = 'error';
    };
    img.src = src;

    return null;
  };
}

export function createDouyinSurface(onAssetReady: () => void): RuntimeSurface {
  const tt = getTT();
  if (!tt || !tt.createCanvas) {
    throw new Error('Douyin runtime (tt.createCanvas) is not available');
  }

  const sys = tt.getSystemInfoSync
    ? tt.getSystemInfoSync()
    : { windowWidth: 390, windowHeight: 844, pixelRatio: 2, statusBarHeight: 0 };

  const screenW = Math.max(320, sys.windowWidth || sys.screenWidth || 390);
  const screenH = Math.max(568, sys.windowHeight || sys.screenHeight || 844);
  const dpr = Math.min(3, Math.max(1, sys.pixelRatio || 2));

  const logicalH = Math.max(667, Math.round((LOGICAL_W * screenH) / screenW));
  const safeTop = Math.min(42, Math.max(0, Math.round(((sys.statusBarHeight || 0) * LOGICAL_W) / screenW)));

  const canvas = tt.createCanvas();
  canvas.width = Math.round(screenW * dpr);
  canvas.height = Math.round(screenH * dpr);

  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const scaleX = (screenW * dpr) / LOGICAL_W;
  const scaleY = (screenH * dpr) / logicalH;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

  const loadImage = createImageCache(true, onAssetReady);

  const toLogical = (clientX: number, clientY: number): [number, number] => [
    (clientX / screenW) * LOGICAL_W,
    (clientY / screenH) * logicalH,
  ];

  const subscribeInput = (handlers: InputHandlers) => {
    let lastX = 0;
    let lastY = 0;

    const handleStart = (e: any) => {
      const touch = e?.touches?.[0] || e?.changedTouches?.[0];
      if (!touch) return;
      const [lx, ly] = toLogical(touch.clientX ?? touch.x ?? 0, touch.clientY ?? touch.y ?? 0);
      lastX = lx;
      lastY = ly;
      handlers.onDown(lx, ly);
    };

    const handleMove = (e: any) => {
      const touch = e?.touches?.[0] || e?.changedTouches?.[0];
      if (!touch) return;
      const [lx, ly] = toLogical(touch.clientX ?? touch.x ?? 0, touch.clientY ?? touch.y ?? 0);
      lastX = lx;
      lastY = ly;
      handlers.onMove(lx, ly);
    };

    const handleEnd = (e: any) => {
      const touch = e?.changedTouches?.[0] || e?.touches?.[0];
      if (touch) {
        const [lx, ly] = toLogical(touch.clientX ?? touch.x ?? 0, touch.clientY ?? touch.y ?? 0);
        lastX = lx;
        lastY = ly;
      }
      handlers.onUp(lastX, lastY);
    };

    tt.onTouchStart?.(handleStart);
    tt.onTouchMove?.(handleMove);
    tt.onTouchEnd?.(handleEnd);
    tt.onTouchCancel?.(handleEnd);

    return () => {
      // Douyin global touch listeners live for app lifetime
    };
  };

  return {
    isDouyin: true,
    canvas,
    ctx,
    width: LOGICAL_W,
    height: logicalH,
    safeTop,
    loadImage,
    subscribeInput,
    scheduleFrame: (cb) =>
      typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame(cb)
        : (setTimeout(() => cb(Date.now()), 16) as unknown as number),
    cancelFrame: (id) => {
      if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id);
      else clearTimeout(id);
    },
  };
}

export function createBrowserCanvasSurface(
  canvas: HTMLCanvasElement,
  onAssetReady: () => void
): RuntimeSurface {
  const rect = canvas.getBoundingClientRect();
  const cssW = Math.max(320, rect.width || 390);
  const cssH = Math.max(568, rect.height || 844);
  const dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
  const logicalH = Math.max(667, Math.round((LOGICAL_W * cssH) / cssW));

  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);

  const ctx = canvas.getContext('2d')!;
  const scaleX = canvas.width / LOGICAL_W;
  const scaleY = canvas.height / logicalH;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

  const loadImage = createImageCache(false, onAssetReady);

  const toLogical = (clientX: number, clientY: number): [number, number] => {
    const r = canvas.getBoundingClientRect();
    return [
      ((clientX - r.left) / Math.max(1, r.width)) * LOGICAL_W,
      ((clientY - r.top) / Math.max(1, r.height)) * logicalH,
    ];
  };

  const subscribeInput = (handlers: InputHandlers) => {
    let active = false;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      active = true;
      const [lx, ly] = toLogical(e.clientX, e.clientY);
      lastX = lx;
      lastY = ly;
      handlers.onDown(lx, ly);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!active) return;
      const [lx, ly] = toLogical(e.clientX, e.clientY);
      lastX = lx;
      lastY = ly;
      handlers.onMove(lx, ly);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!active) return;
      active = false;
      const [lx, ly] = toLogical(e.clientX, e.clientY);
      lastX = lx;
      lastY = ly;
      handlers.onUp(lastX, lastY);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      handlers.onWheel?.(e.deltaY);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
    };
  };

  return {
    isDouyin: false,
    canvas,
    ctx,
    width: LOGICAL_W,
    height: logicalH,
    safeTop: 0,
    loadImage,
    subscribeInput,
    scheduleFrame: (cb) => requestAnimationFrame(cb),
    cancelFrame: (id) => cancelAnimationFrame(id),
  };
}
