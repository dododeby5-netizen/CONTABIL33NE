export const DEFAULT_CAZA_TERRAL_LOGO_URL = '/assets/aistudio/image_b842164c.png';

export interface LoadedLogoResult {
  dataUrl: string;
  aspectRatio: number;
}

const cachedLogoMap = new Map<string, LoadedLogoResult>();

export async function loadCleanLogoDataUrl(
  src: string,
  cleanDefaultBackground = src === DEFAULT_CAZA_TERRAL_LOGO_URL
): Promise<LoadedLogoResult> {
  const cacheKey = `${src}|${cleanDefaultBackground ? 'clean' : 'raw'}`;
  const cached = cachedLogoMap.get(cacheKey);
  if (cached) return cached;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl: src, aspectRatio: w / Math.max(h, 1) });
          return;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        if (cleanDefaultBackground) {
          const imgData = ctx.getImageData(0, 0, w, h);
          const d = imgData.data;

          // Whiten neutral off-white / top-gradient light-gray background while preserving crisp dark & burgundy artwork
          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              const i = (y * w + x) * 4;
              const r = d[i];
              const g = d[i + 1];
              const b = d[i + 2];
              const maxC = Math.max(r, g, b);
              const minC = Math.min(r, g, b);
              const chroma = maxC - minC;

              // Top 12% has a soft gray gradient in the uploaded capture -> whiten slightly more generously there
              const grayThreshold = y < h * 0.12 ? 155 : 188;
              if (minC > grayThreshold && chroma < 24) {
                d[i] = 255;
                d[i + 1] = 255;
                d[i + 2] = 255;
                d[i + 3] = 255;
              }
            }
          }
          ctx.putImageData(imgData, 0, 0);
        }

        const outUrl = canvas.toDataURL('image/png');
        const result: LoadedLogoResult = {
          dataUrl: outUrl,
          aspectRatio: w / Math.max(h, 1),
        };
        cachedLogoMap.set(cacheKey, result);
        resolve(result);
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Falha ao carregar imagem da logo.'));
    img.src = src;
  });
}
