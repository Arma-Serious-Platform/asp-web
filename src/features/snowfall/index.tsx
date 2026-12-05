'use client';

import { Snowflake } from 'lucide-react';
import { useEffect, useRef, useSyncExternalStore } from 'react';

import { cn } from '@/shared/utils/cn';

const STORAGE_KEY = 'snowfall-disabled';
const DESKTOP_QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

const CURSOR_RADIUS = 140;
const CURSOR_FORCE = 0.9;
const MAX_FLAKES = 260;
const AREA_PER_FLAKE = 7500;

type Flake = {
  x: number;
  y: number;
  r: number;
  speed: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  vx: number;
  vy: number;
  alpha: number;
};

const storageListeners = new Set<() => void>();

const subscribeStorage = (cb: () => void) => {
  storageListeners.add(cb);
  window.addEventListener('storage', cb);
  return () => {
    storageListeners.delete(cb);
    window.removeEventListener('storage', cb);
  };
};

const readDisabled = () => localStorage.getItem(STORAGE_KEY) === '1';

const setDisabled = (disabled: boolean) => {
  if (disabled) localStorage.setItem(STORAGE_KEY, '1');
  else localStorage.removeItem(STORAGE_KEY);
  storageListeners.forEach(cb => cb());
};

const subscribeDesktop = (cb: () => void) => {
  const mql = window.matchMedia(DESKTOP_QUERY);
  mql.addEventListener('change', cb);
  return () => mql.removeEventListener('change', cb);
};

const readDesktop = () => window.matchMedia(DESKTOP_QUERY).matches;

const createFlake = (width: number, height: number, anywhere: boolean): Flake => {
  const depth = Math.random();
  return {
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : -10 - Math.random() * 40,
    r: 0.8 + depth * 2.4,
    speed: 0.35 + depth * 1.1,
    swayAmp: 0.2 + Math.random() * 0.6,
    swayFreq: 0.004 + Math.random() * 0.01,
    phase: Math.random() * Math.PI * 2,
    vx: 0,
    vy: 0,
    alpha: 0.35 + depth * 0.55,
  };
};

const SnowCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    const mouse = { x: -9999, y: -9999, vx: 0, vy: 0 };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = Math.min(MAX_FLAKES, Math.round((width * height) / AREA_PER_FLAKE));
      if (flakes.length > target) flakes = flakes.slice(0, target);
      while (flakes.length < target) flakes.push(createFlake(width, height, true));
    };

    const onMouseMove = (e: MouseEvent) => {
      if (mouse.x > -9999) {
        mouse.vx = e.clientX - mouse.x;
        mouse.vy = e.clientY - mouse.y;
      }
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const onMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
      mouse.vx = 0;
      mouse.vy = 0;
    };

    let frame = 0;
    let last = performance.now();
    let tick = 0;

    const loop = (now: number) => {
      // Normalise to 60fps steps; clamp so a backgrounded tab doesn't teleport flakes.
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;
      tick += dt;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#fff';

      for (const f of flakes) {
        const dx = f.x - mouse.x;
        const dy = f.y - mouse.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < CURSOR_RADIUS * CURSOR_RADIUS && distSq > 0.01) {
          const dist = Math.sqrt(distSq);
          const falloff = 1 - dist / CURSOR_RADIUS;
          const push = falloff * falloff * CURSOR_FORCE * dt;
          f.vx += (dx / dist) * push + mouse.vx * 0.012 * falloff * dt;
          f.vy += (dy / dist) * push + mouse.vy * 0.012 * falloff * dt;
        }

        const damping = Math.pow(0.94, dt);
        f.vx *= damping;
        f.vy *= damping;

        f.x += (Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp + f.vx) * dt;
        f.y += (f.speed + f.vy) * dt;

        if (f.y > height + 10) {
          Object.assign(f, createFlake(width, height, false));
        } else if (f.y < -60) {
          f.y = height + 5;
        }
        if (f.x > width + 10) f.x = -10;
        else if (f.x < -10) f.x = width + 10;

        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Mouse velocity fades out when the cursor stops.
      mouse.vx *= 0.8;
      mouse.vy *= 0.8;

      frame = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onMouseLeave);
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-40 h-screen w-screen" />;
};

export const Snowfall = () => {
  const isDesktop = useSyncExternalStore(subscribeDesktop, readDesktop, () => false);
  const disabled = useSyncExternalStore(subscribeStorage, readDisabled, () => true);

  if (!isDesktop) return null;

  const label = disabled ? 'Увімкнути сніг' : 'Вимкнути сніг';

  return (
    <>
      {!disabled && <SnowCanvas />}
      <button
        type="button"
        onClick={() => setDisabled(!disabled)}
        title={label}
        aria-label={label}
        aria-pressed={!disabled}
        className={cn(
          'fixed right-4 bottom-4 z-40 flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 backdrop-blur-sm transition-colors hover:border-white/40 hover:bg-black/70',
          disabled ? 'text-white/40' : 'text-white',
        )}>
        <Snowflake className="size-5" />
        {disabled && <span className="absolute h-0.5 w-6 rotate-45 rounded bg-current" />}
      </button>
    </>
  );
};
