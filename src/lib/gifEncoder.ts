// Real client-side animated GIF89a encoder powered by gifenc.
// Handles soft-edge background blending for Discord themes and Nitro size caps.

import { GIFEncoder, quantize, applyPalette } from 'gifenc';
import { hexToRgbTuple } from './iconLibrary';

export interface GifEncodeOptions {
  width: number;
  height: number;
  frameCount: number;
  durationSec: number;
  /** Solid background hex to blend translucent edges against (Discord dark #242429 / light #f2f3f5). */
  bgHex?: string;
  /** Enable 1-bit transparency where pixel alpha < 110 (useful for badges). */
  transparent?: boolean;
  /** Maximum colors per frame palette (2..256). */
  maxColors?: number;
  /** Draw frame t in [0, 1) onto ctx. */
  renderFrame: (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => void;
  /** Optional progress callback (0..1). */
  onProgress?: (p: number) => void;
}

export async function encodeAnimatedGif(opts: GifEncodeOptions): Promise<Uint8Array> {
  const {
    width,
    height,
    frameCount,
    durationSec,
    bgHex,
    transparent = false,
    maxColors = 192,
    renderFrame,
    onProgress,
  } = opts;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return new Uint8Array();

  const encoder = GIFEncoder();
  const delayMs = Math.max(20, Math.round((durationSec * 1000) / Math.max(1, frameCount)));
  const bgRgb = bgHex ? hexToRgbTuple(bgHex) : null;

  for (let i = 0; i < frameCount; i++) {
    const t = i / frameCount;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (bgHex && !transparent) {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, width, height);
    }

    renderFrame(ctx, t, width, height);

    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;

    if (transparent && bgRgb) {
      // Blend semi-transparent edges against preview theme color, keep true transparent pixels transparent.
      for (let p = 0; p < data.length; p += 4) {
        const a = data[p + 3];
        if (a < 96) {
          data[p + 3] = 0;
        } else if (a < 255) {
          const af = a / 255;
          data[p] = Math.round(data[p] * af + bgRgb[0] * (1 - af));
          data[p + 1] = Math.round(data[p + 1] * af + bgRgb[1] * (1 - af));
          data[p + 2] = Math.round(data[p + 2] * af + bgRgb[2] * (1 - af));
          data[p + 3] = 255;
        }
      }
    }

    const format = transparent ? 'rgba4444' : 'rgb565';
    const palette = quantize(data, maxColors, { format });
    const index = applyPalette(data, palette, format);

    let transparentIndex: number | undefined;
    if (transparent) {
      for (let pi = 0; pi < palette.length; pi++) {
        if (palette[pi][3] !== undefined && palette[pi][3] < 128) {
          transparentIndex = pi;
          break;
        }
      }
    }

    encoder.writeFrame(index, width, height, {
      palette,
      delay: delayMs,
      repeat: 0,
      transparent: transparentIndex !== undefined,
      transparentIndex: transparentIndex ?? 0,
      dispose: transparent ? 2 : 1,
    });

    if (onProgress) onProgress((i + 1) / frameCount);
    // Yield occasionally so the browser UI stays responsive while encoding.
    if (i % 4 === 3) {
      await new Promise(r => setTimeout(r, 0));
    }
  }

  encoder.finish();
  return encoder.bytes();
}

/** Slices a single wide animated strip into N square GIFs (one per emoji piece). */
export async function encodeSlicedBadgeGifs(opts: {
  pieces: number;
  pieceSize: number;
  frameCount: number;
  durationSec: number;
  bgHex: string;
  renderStrip: (ctx: CanvasRenderingContext2D, t: number, totalW: number, totalH: number) => void;
  onProgress?: (p: number) => void;
}): Promise<Uint8Array[]> {
  const { pieces, pieceSize, frameCount, durationSec, bgHex, renderStrip, onProgress } = opts;
  const totalW = pieces * pieceSize;
  const totalH = pieceSize;
  const strip = document.createElement('canvas');
  strip.width = totalW;
  strip.height = totalH;
  const sCtx = strip.getContext('2d', { willReadFrequently: true });
  if (!sCtx) return [];

  const cell = document.createElement('canvas');
  cell.width = pieceSize;
  cell.height = pieceSize;
  const cCtx = cell.getContext('2d', { willReadFrequently: true });
  if (!cCtx) return [];

  const encoders = Array.from({ length: pieces }, () => GIFEncoder());
  const delayMs = Math.max(20, Math.round((durationSec * 1000) / Math.max(1, frameCount)));
  const bgRgb = hexToRgbTuple(bgHex);

  for (let i = 0; i < frameCount; i++) {
    const t = i / frameCount;
    sCtx.setTransform(1, 0, 0, 1, 0, 0);
    sCtx.clearRect(0, 0, totalW, totalH);
    renderStrip(sCtx, t, totalW, totalH);

    for (let pi = 0; pi < pieces; pi++) {
      cCtx.clearRect(0, 0, pieceSize, pieceSize);
      cCtx.drawImage(strip, pi * pieceSize, 0, pieceSize, pieceSize, 0, 0, pieceSize, pieceSize);
      const imgData = cCtx.getImageData(0, 0, pieceSize, pieceSize);
      const data = imgData.data;
      for (let p = 0; p < data.length; p += 4) {
        const a = data[p + 3];
        if (a < 90) {
          data[p + 3] = 0;
        } else if (a < 255) {
          const af = a / 255;
          data[p] = Math.round(data[p] * af + bgRgb[0] * (1 - af));
          data[p + 1] = Math.round(data[p + 1] * af + bgRgb[1] * (1 - af));
          data[p + 2] = Math.round(data[p + 2] * af + bgRgb[2] * (1 - af));
          data[p + 3] = 255;
        }
      }
      const palette = quantize(data, 128, { format: 'rgba4444' });
      const index = applyPalette(data, palette, 'rgba4444');
      let tIdx: number | undefined;
      for (let k = 0; k < palette.length; k++) {
        if (palette[k][3] !== undefined && palette[k][3] < 128) {
          tIdx = k;
          break;
        }
      }
      encoders[pi].writeFrame(index, pieceSize, pieceSize, {
        palette,
        delay: delayMs,
        repeat: 0,
        transparent: tIdx !== undefined,
        transparentIndex: tIdx ?? 0,
        dispose: 2,
      });
    }

    if (onProgress) onProgress((i + 1) / frameCount);
    if (i % 3 === 2) await new Promise(r => setTimeout(r, 0));
  }

  return encoders.map(enc => {
    enc.finish();
    return enc.bytes();
  });
}
