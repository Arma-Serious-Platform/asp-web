import { observable, runInAction } from 'mobx';

const SAMPLE_SIZE = 32;
const MAX_DARK_CHANNEL = 70;

/** Чи круглий логотип лежить на суцільному темному тлі: перевіряємо все, що поза вписаним колом. */
const hasDarkBackground = (image: HTMLImageElement) => {
  const canvas = document.createElement('canvas');
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;

  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return false;

  try {
    context.drawImage(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    const { data } = context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    const center = (SAMPLE_SIZE - 1) / 2;

    for (let index = 0; index < data.length; index += 4) {
      const pixel = index / 4;
      const x = pixel % SAMPLE_SIZE;
      const y = Math.floor(pixel / SAMPLE_SIZE);

      if (Math.hypot(x - center, y - center) <= SAMPLE_SIZE / 2) continue;
      if (data[index + 3] < 250) return false;
      if (Math.max(data[index], data[index + 1], data[index + 2]) > MAX_DARK_CHANNEL) return false;
    }

    return true;
  } catch {
    // Файл з іншого домену без CORS прочитати не можна, показуємо логотип як є.
    return false;
  }
};

const darkLogos = observable.map<string, boolean>();

export const isDarkLogo = (src: string) => darkLogos.get(src) ?? false;

export const checkDarkLogo = (src: string, image: HTMLImageElement) => {
  if (darkLogos.has(src)) return;

  const isDark = hasDarkBackground(image);
  runInAction(() => darkLogos.set(src, isDark));
};
