import * as THREE from 'three';

export interface BarrioTextures {
  atlas: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  bodegaSign: THREE.CanvasTexture;
  cartSign: THREE.CanvasTexture;
  plotSign: THREE.CanvasTexture;
  solarPanel: THREE.CanvasTexture;
  roadTile: THREE.CanvasTexture;
  sidewalkTile: THREE.CanvasTexture;
  dispose: () => void;
}

function makeAnisotropic(tex: THREE.CanvasTexture, maxAniso: number): THREE.CanvasTexture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

function buildStuccoNoise(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, baseHex: string, grainHex: string, count = 420): void {
  ctx.fillStyle = baseHex;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = grainHex;
  for (let i = 0; i < count; i++) {
    const px = x + Math.random() * w;
    const py = y + Math.random() * h;
    const sz = 2 + Math.random() * 6;
    ctx.globalAlpha = 0.04 + Math.random() * 0.08;
    ctx.fillRect(px, py, sz, sz * 0.7);
  }
  ctx.globalAlpha = 1;
}

/**
 * Generates one primary 1024x1024 procedural texture atlas for low draw calls
 * plus crisp signage and contact shadow maps (zero external files).
 */
export function createBarrioTextures(maxAnisotropy: number): BarrioTextures {
  // Single 1024x1024 swatch atlas (4x4 grid of 256px cells)
  const atlasCanvas = document.createElement('canvas');
  atlasCanvas.width = 1024;
  atlasCanvas.height = 1024;
  const ctx = atlasCanvas.getContext('2d')!;

  const palette: Array<[string, string]> = [
    ['#e0b35e', '#8e6526'], // 0: Bodega ochre stucco
    ['#4a9ca1', '#22585c'], // 1: Havana turquoise
    ['#cc6a51', '#7d3625'], // 2: Terracotta coral
    ['#efe4cf', '#b5a489'], // 3: Warm colonial cream
    ['#c95c48', '#732c20'], // 4: Red shutter/awning
    ['#366e72', '#1e4245'], // 5: Deep teal shutters
    ['#8b6d52', '#523b28'], // 6: Weathered wood
    ['#9ea3a4', '#5c6163'], // 7: Concrete block/slab
    ['#45474a', '#232426'], // 8: Asphalt road
    ['#b8b0a1', '#7e7669'], // 9: Sidewalk tile
    ['#4c6b3a', '#2d4520'], // 10: Palm frond / grass
    ['#d7d2c8', '#8c867a'], // 11: Curb stone
    ['#a65a3f', '#5c2d1c'], // 12: Clay brick / roof
    ['#5d7a64', '#374c3c'], // 13: Solar lot dirt/weeds
    ['#f5ecd7', '#d8cdb5'], // 14: Awning cream stripe
    ['#2a333c', '#14191e'], // 15: Iron / dark metal
  ];

  palette.forEach(([base, grain], idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    buildStuccoNoise(ctx, col * 256, row * 256, 256, 256, base, grain, 460);
  });

  const atlas = makeAnisotropic(new THREE.CanvasTexture(atlasCanvas), maxAnisotropy);
  atlas.wrapS = THREE.ClampToEdgeWrapping;
  atlas.wrapT = THREE.ClampToEdgeWrapping;

  // Road tile with subtle painted dashed lane & aggregate
  const roadCanvas = document.createElement('canvas');
  roadCanvas.width = 512;
  roadCanvas.height = 512;
  const rctx = roadCanvas.getContext('2d')!;
  buildStuccoNoise(rctx, 0, 0, 512, 512, '#3d3f44', '#1d1e22', 1400);
  // Cracks
  rctx.strokeStyle = 'rgba(20,20,24,0.35)';
  rctx.lineWidth = 2;
  rctx.beginPath();
  rctx.moveTo(40, 120);
  rctx.lineTo(130, 160);
  rctx.lineTo(185, 145);
  rctx.stroke();
  // Warm faded yellow center dashed line
  rctx.fillStyle = '#d9b55c';
  rctx.globalAlpha = 0.85;
  rctx.fillRect(0, 246, 175, 20);
  rctx.fillRect(280, 246, 175, 20);
  rctx.globalAlpha = 1;
  const roadTile = makeAnisotropic(new THREE.CanvasTexture(roadCanvas), maxAnisotropy);
  roadTile.wrapS = THREE.RepeatWrapping;
  roadTile.wrapT = THREE.RepeatWrapping;
  roadTile.repeat.set(5, 1);

  // Sidewalk tile with concrete expansion joints
  const swCanvas = document.createElement('canvas');
  swCanvas.width = 512;
  swCanvas.height = 512;
  const swCtx = swCanvas.getContext('2d')!;
  buildStuccoNoise(swCtx, 0, 0, 512, 512, '#c0b8a8', '#7d7567', 900);
  swCtx.strokeStyle = 'rgba(65,58,48,0.45)';
  swCtx.lineWidth = 5;
  for (let i = 0; i <= 512; i += 128) {
    swCtx.beginPath();
    swCtx.moveTo(i, 0);
    swCtx.lineTo(i, 512);
    swCtx.stroke();
    swCtx.beginPath();
    swCtx.moveTo(0, i);
    swCtx.lineTo(512, i);
    swCtx.stroke();
  }
  const sidewalkTile = makeAnisotropic(new THREE.CanvasTexture(swCanvas), maxAnisotropy);
  sidewalkTile.wrapS = THREE.RepeatWrapping;
  sidewalkTile.wrapT = THREE.RepeatWrapping;
  sidewalkTile.repeat.set(8, 3);

  // Soft radial contact shadow
  const shCanvas = document.createElement('canvas');
  shCanvas.width = 128;
  shCanvas.height = 128;
  const shCtx = shCanvas.getContext('2d')!;
  const grad = shCtx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(15, 12, 10, 0.52)');
  grad.addColorStop(0.55, 'rgba(15, 12, 10, 0.22)');
  grad.addColorStop(1, 'rgba(15, 12, 10, 0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(shCanvas);
  contactShadow.needsUpdate = true;

  // Hand-painted Cuban Bodega sign
  const bCanvas = document.createElement('canvas');
  bCanvas.width = 512;
  bCanvas.height = 128;
  const bCtx = bCanvas.getContext('2d')!;
  bCtx.fillStyle = '#244b52';
  bCtx.fillRect(0, 0, 512, 128);
  bCtx.strokeStyle = '#f2c76b';
  bCtx.lineWidth = 8;
  bCtx.strokeRect(10, 10, 492, 108);
  bCtx.fillStyle = '#f9edd6';
  bCtx.font = 'bold 54px Georgia, serif';
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.fillText('LA BODEGA', 256, 54);
  bCtx.fillStyle = '#f2c76b';
  bCtx.font = 'bold 21px sans-serif';
  bCtx.fillText('VÍVERES · CAFÉ · RECARGA', 256, 98);
  const bodegaSign = makeAnisotropic(new THREE.CanvasTexture(bCanvas), maxAnisotropy);

  // Cart awning / front sign
  const cCanvas = document.createElement('canvas');
  cCanvas.width = 512;
  cCanvas.height = 128;
  const cCtx = cCanvas.getContext('2d')!;
  cCtx.fillStyle = '#8b2f24';
  cCtx.fillRect(0, 0, 512, 128);
  cCtx.strokeStyle = '#f5e1b5';
  cCtx.lineWidth = 6;
  cCtx.strokeRect(8, 8, 496, 112);
  cCtx.fillStyle = '#fff3d8';
  cCtx.font = 'bold 52px sans-serif';
  cCtx.textAlign = 'center';
  cCtx.textBaseline = 'middle';
  cCtx.fillText('CAFÉ Y PAN', 256, 50);
  cCtx.fillStyle = '#f4cb70';
  cCtx.font = 'bold 22px sans-serif';
  cCtx.fillText('30 CUP  ·  CALIENTICO', 256, 95);
  const cartSign = makeAnisotropic(new THREE.CanvasTexture(cCanvas), maxAnisotropy);

  // Solar plot sign
  const pCanvas = document.createElement('canvas');
  pCanvas.width = 512;
  pCanvas.height = 192;
  const pCtx = pCanvas.getContext('2d')!;
  pCtx.fillStyle = '#f1e4cb';
  pCtx.fillRect(0, 0, 512, 192);
  pCtx.strokeStyle = '#6f422b';
  pCtx.lineWidth = 10;
  pCtx.strokeRect(10, 10, 492, 172);
  pCtx.fillStyle = '#8c3123';
  pCtx.font = 'bold 46px sans-serif';
  pCtx.textAlign = 'center';
  pCtx.fillText('SOLAR #01', 256, 72);
  pCtx.fillStyle = '#2d2925';
  pCtx.font = 'bold 28px sans-serif';
  pCtx.fillText('CONSTRUCCIÓN EN 3 FASES', 256, 126);
  const plotSign = makeAnisotropic(new THREE.CanvasTexture(pCanvas), maxAnisotropy);

  // Monocrystalline solar panel grid
  const sCanvas = document.createElement('canvas');
  sCanvas.width = 256;
  sCanvas.height = 256;
  const sCtx = sCanvas.getContext('2d')!;
  sCtx.fillStyle = '#14294a';
  sCtx.fillRect(0, 0, 256, 256);
  sCtx.strokeStyle = '#89b4e0';
  sCtx.lineWidth = 4;
  for (let i = 0; i <= 256; i += 64) {
    sCtx.beginPath();
    sCtx.moveTo(i, 0);
    sCtx.lineTo(i, 256);
    sCtx.stroke();
    sCtx.beginPath();
    sCtx.moveTo(0, i);
    sCtx.lineTo(256, i);
    sCtx.stroke();
  }
  sCtx.strokeStyle = 'rgba(200,225,255,0.28)';
  sCtx.lineWidth = 1;
  for (let i = 32; i < 256; i += 64) {
    sCtx.beginPath();
    sCtx.moveTo(0, i);
    sCtx.lineTo(256, i);
    sCtx.stroke();
  }
  const solarPanel = makeAnisotropic(new THREE.CanvasTexture(sCanvas), maxAnisotropy);

  return {
    atlas,
    contactShadow,
    bodegaSign,
    cartSign,
    plotSign,
    solarPanel,
    roadTile,
    sidewalkTile,
    dispose: () => {
      atlas.dispose();
      contactShadow.dispose();
      bodegaSign.dispose();
      cartSign.dispose();
      plotSign.dispose();
      solarPanel.dispose();
      roadTile.dispose();
      sidewalkTile.dispose();
    },
  };
}
