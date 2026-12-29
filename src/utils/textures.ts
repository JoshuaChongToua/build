import * as THREE from 'three';
import { FloorType } from '../types';

const textureCache = new Map<string, THREE.CanvasTexture>();

function createWoodParquetTexture(
  baseHex: string,
  grainHex: string,
  seamHex: string,
  key: string
): THREE.CanvasTexture {
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const plankRows = 8;
  const plankH = size / plankRows;

  // Deterministic pseudo-random helper
  let seed = key.length * 997;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let row = 0; row < plankRows; row++) {
    const y = row * plankH;
    const offset = (row % 2) * (size * 0.35) + (row % 3) * 45;
    const cols = 2;
    const plankW = size / cols;

    for (let c = -1; c <= cols; c++) {
      const x = c * plankW + (offset % plankW);
      const shade = (rand() - 0.5) * 14;
      ctx.fillStyle = baseHex;
      ctx.fillRect(x, y, plankW, plankH);

      // Slight tonal variation per plank
      ctx.fillStyle =
        shade > 0
          ? `rgba(255,255,255,${Math.abs(shade) / 220})`
          : `rgba(0,0,0,${Math.abs(shade) / 220})`;
      ctx.fillRect(x, y, plankW, plankH);

      // Subtle wood grain lines
      ctx.strokeStyle = grainHex;
      ctx.globalAlpha = 0.14;
      ctx.lineWidth = 1;
      for (let g = 0; g < 9; g++) {
        const gy = y + rand() * plankH;
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.bezierCurveTo(
          x + plankW * 0.33,
          gy + (rand() - 0.5) * 6,
          x + plankW * 0.66,
          gy + (rand() - 0.5) * 6,
          x + plankW,
          gy + (rand() - 0.5) * 3
        );
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Vertical plank joint
      ctx.strokeStyle = seamHex;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + plankH);
      ctx.stroke();
    }

    // Horizontal plank joint
    ctx.strokeStyle = seamHex;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  textureCache.set(key, texture);
  return texture;
}

function createTileTexture(
  baseHex: string,
  groutHex: string,
  speckleHex: string,
  key: string
): THREE.CanvasTexture {
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const tiles = 4;
  const step = size / tiles;
  let seed = key.length * 421;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let r = 0; r < tiles; r++) {
    for (let c = 0; c < tiles; c++) {
      const shade = (rand() - 0.5) * 10;
      ctx.fillStyle =
        shade > 0
          ? `rgba(255,255,255,${Math.abs(shade) / 240})`
          : `rgba(0,0,0,${Math.abs(shade) / 240})`;
      ctx.fillRect(c * step, r * step, step, step);
    }
  }

  // Subtle mineral speckles
  ctx.fillStyle = speckleHex;
  for (let i = 0; i < 650; i++) {
    ctx.globalAlpha = rand() * 0.08;
    ctx.fillRect(rand() * size, rand() * size, 2 + rand() * 3, 2 + rand() * 3);
  }
  ctx.globalAlpha = 1;

  // Grout lines
  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 3;
  for (let i = 0; i <= tiles; i++) {
    const pos = i * step;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  textureCache.set(key, texture);
  return texture;
}

export function getFloorTexture(
  floorType: FloorType,
  roomWidth: number,
  roomLength: number
): THREE.CanvasTexture {
  let baseTexture: THREE.CanvasTexture;
  switch (floorType) {
    case 'parquet_light':
      baseTexture = createWoodParquetTexture(
        '#d7be9d',
        '#9c7a52',
        'rgba(105, 78, 48, 0.45)',
        'parquet_light'
      );
      break;
    case 'parquet_dark':
      baseTexture = createWoodParquetTexture(
        '#75533b',
        '#3d2718',
        'rgba(32, 18, 10, 0.55)',
        'parquet_dark'
      );
      break;
    case 'tile_light':
      baseTexture = createTileTexture(
        '#e5e3dd',
        '#c4c1b8',
        '#9c988f',
        'tile_light'
      );
      break;
    case 'tile_slate':
      baseTexture = createTileTexture(
        '#5b626c',
        '#3e444d',
        '#2c3138',
        'tile_slate'
      );
      break;
  }

  const repeatScale = floorType.startsWith('tile') ? 0.65 : 0.72;
  baseTexture.repeat.set(
    Math.max(1, roomWidth * repeatScale),
    Math.max(1, roomLength * repeatScale)
  );
  baseTexture.needsUpdate = true;
  return baseTexture;
}
