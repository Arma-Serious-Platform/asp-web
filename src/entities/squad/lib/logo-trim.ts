import { observable, runInAction } from 'mobx';
import { CSSProperties } from 'react';

const SAMPLE_SIZE = 256;
const MIN_ALPHA = 40;
/** Сильніше логотип не збільшуємо, щоб він не став розмитим. */
const MAX_SCALE = 2;

/** Видима частина логотипа в частках квадрата, в який вписано файл. */
type LogoBounds = { left: number; top: number; width: number; height: number };

const FULL_BOUNDS: LogoBounds = { left: 0, top: 0, width: 1, height: 1 };

const findBounds = (image: HTMLImageElement): LogoBounds => {
  const { naturalWidth, naturalHeight } = image;
  const canvas = document.createElement('canvas');
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;

  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context || !naturalWidth || !naturalHeight) return FULL_BOUNDS;

  try {
    const ratio = SAMPLE_SIZE / Math.max(naturalWidth, naturalHeight);
    const width = naturalWidth * ratio;
    const height = naturalHeight * ratio;
    context.drawImage(image, (SAMPLE_SIZE - width) / 2, (SAMPLE_SIZE - height) / 2, width, height);

    const { data } = context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    let left = SAMPLE_SIZE;
    let top = SAMPLE_SIZE;
    let right = -1;
    let bottom = -1;

    for (let index = 3; index < data.length; index += 4) {
      if (data[index] < MIN_ALPHA) continue;

      const pixel = (index - 3) / 4;
      const x = pixel % SAMPLE_SIZE;
      const y = Math.floor(pixel / SAMPLE_SIZE);
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }

    if (right < 0) return FULL_BOUNDS;

    return {
      left: left / SAMPLE_SIZE,
      top: top / SAMPLE_SIZE,
      width: (right - left + 1) / SAMPLE_SIZE,
      height: (bottom - top + 1) / SAMPLE_SIZE,
    };
  } catch {
    // Файл з іншого домену без CORS прочитати не можна, показуємо логотип як є.
    return FULL_BOUNDS;
  }
};

const logoBounds = observable.map<string, LogoBounds>({}, { deep: false });

/** `undefined`, поки файл не завантажився. */
export const getLogoBounds = (src: string) => logoBounds.get(src);

/** Без `image` логотип лишається як є: файл не завантажився. */
export const checkLogoBounds = (src: string, image?: HTMLImageElement) => {
  if (logoBounds.has(src)) return;

  const bounds = image ? findBounds(image) : FULL_BOUNDS;
  runInAction(() => logoBounds.set(src, bounds));
};

export const getTrimScale = ({ width, height }: LogoBounds) => Math.min(1 / width, 1 / height, MAX_SCALE);

/** Зсув і масштаб, з якими видима частина заповнює квадрат: по центру на телефоні, біля краю на комп'ютері. */
export const getTrimStyle = (bounds: LogoBounds, side: 'left' | 'right') => {
  const scale = getTrimScale(bounds);
  const freeWidth = 1 - bounds.width * scale;
  const freeHeight = 1 - bounds.height * scale;
  const x = -bounds.left * scale;
  const y = -bounds.top * scale;

  return {
    '--trim-scale': scale,
    '--trim-center': `${(freeWidth / 2 + x) * 100}%`,
    '--trim-middle': `${(freeHeight / 2 + y) * 100}%`,
    '--trim-side': `${((side === 'right' ? freeWidth : 0) + x) * 100}%`,
    '--trim-top': `${y * 100}%`,
  } as CSSProperties;
};

export const TRIM_CLASS_NAME =
  'origin-top-left translate-x-(--trim-center) translate-y-(--trim-middle) scale-(--trim-scale) lg:translate-x-(--trim-side) lg:translate-y-(--trim-top)';
