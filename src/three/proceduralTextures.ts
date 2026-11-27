import * as THREE from 'three';

export interface ProceduralTextureSet {
  cedarAlbedo: THREE.CanvasTexture;
  cedarBump: THREE.CanvasTexture;
  stoneAlbedo: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  pavingAlbedo: THREE.CanvasTexture;
  soilAlbedo: THREE.CanvasTexture;
  soilBump: THREE.CanvasTexture;
  drainageBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const rand = seededRandom(4217);

  // 1. Western Red Cedar Vertical Cladding (Albedo + Bump)
  const cedarCanvas = document.createElement('canvas');
  cedarCanvas.width = 512;
  cedarCanvas.height = 512;
  const cCtx = cedarCanvas.getContext('2d')!;

  const cedarBumpCanvas = document.createElement('canvas');
  cedarBumpCanvas.width = 512;
  cedarBumpCanvas.height = 512;
  const cbCtx = cedarBumpCanvas.getContext('2d')!;

  const plankCount = 14;
  const plankW = cedarCanvas.width / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const x = i * plankW;
    const toneShift = (rand() - 0.5) * 26;
    const r = Math.round(158 + toneShift);
    const g = Math.round(108 + toneShift * 0.72);
    const b = Math.round(72 + toneShift * 0.45);
    cCtx.fillStyle = `rgb(${r},${g},${b})`;
    cCtx.fillRect(x, 0, plankW - 2, 512);

    cbCtx.fillStyle = 'rgb(195,195,195)';
    cbCtx.fillRect(x, 0, plankW - 2, 512);

    // Wood grain streaks
    for (let s = 0; s < 14; s++) {
      const gx = x + rand() * (plankW - 4);
      const alpha = 0.06 + rand() * 0.1;
      cCtx.fillStyle = rand() > 0.5 ? `rgba(75,42,22,${alpha})` : `rgba(210,165,120,${alpha * 0.7})`;
      cCtx.fillRect(gx, 0, 1 + rand() * 1.5, 512);
    }

    // Shadow gap groove between slats
    cCtx.fillStyle = '#3b2416';
    cCtx.fillRect(x + plankW - 2.5, 0, 2.5, 512);
    cbCtx.fillStyle = 'rgb(28,28,28)';
    cbCtx.fillRect(x + plankW - 2.5, 0, 2.5, 512);
  }

  // 2. Cotswold Dry-Stone Walling (Albedo + Bump)
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = 512;
  stoneCanvas.height = 512;
  const sCtx = stoneCanvas.getContext('2d')!;
  sCtx.fillStyle = '#5f5646';
  sCtx.fillRect(0, 0, 512, 512);

  const stoneBumpCanvas = document.createElement('canvas');
  stoneBumpCanvas.width = 512;
  stoneBumpCanvas.height = 512;
  const sbCtx = stoneBumpCanvas.getContext('2d')!;
  sbCtx.fillStyle = 'rgb(30,30,30)';
  sbCtx.fillRect(0, 0, 512, 512);

  let yCursor = 0;
  let rowIdx = 0;
  while (yCursor < 512) {
    const rowH = 18 + Math.round(rand() * 16);
    let xCursor = (rowIdx % 2) * -28;
    while (xCursor < 512) {
      const blockW = 46 + Math.round(rand() * 68);
      const shade = (rand() - 0.5) * 32;
      const sr = Math.min(245, Math.max(130, Math.round(196 + shade)));
      const sg = Math.min(235, Math.max(120, Math.round(180 + shade * 0.92)));
      const sb = Math.min(210, Math.max(98, Math.round(145 + shade * 0.8)));

      sCtx.fillStyle = `rgb(${sr},${sg},${sb})`;
      sCtx.fillRect(xCursor + 2, yCursor + 2, blockW - 4, rowH - 3);

      // Subtle mineral speckle
      for (let d = 0; d < 12; d++) {
        sCtx.fillStyle = rand() > 0.5 ? 'rgba(90,78,60,0.14)' : 'rgba(245,236,216,0.16)';
        sCtx.fillRect(
          xCursor + 3 + rand() * Math.max(4, blockW - 8),
          yCursor + 3 + rand() * Math.max(4, rowH - 6),
          3,
          2,
        );
      }

      const bVal = Math.round(165 + rand() * 75);
      sbCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      sbCtx.fillRect(xCursor + 2, yCursor + 2, blockW - 4, rowH - 3);

      xCursor += blockW;
    }
    yCursor += rowH;
    rowIdx++;
  }

  // 3. Large-Format Honed Limestone Paving
  const pavingCanvas = document.createElement('canvas');
  pavingCanvas.width = 512;
  pavingCanvas.height = 512;
  const pCtx = pavingCanvas.getContext('2d')!;
  pCtx.fillStyle = '#d9d2c2';
  pCtx.fillRect(0, 0, 512, 512);

  const cols = 4;
  const rows = 4;
  const cellW = 512 / cols;
  const cellH = 512 / rows;
  for (let ry = 0; ry < rows; ry++) {
    for (let cx = 0; cx < cols; cx++) {
      const offset = (ry % 2) * (cellW * 0.5);
      const px = (cx * cellW + offset) % 512;
      const py = ry * cellH;
      const v = (rand() - 0.5) * 14;
      pCtx.fillStyle = `rgb(${Math.round(221 + v)},${Math.round(215 + v)},${Math.round(200 + v)})`;
      pCtx.fillRect(px + 2, py + 2, cellW - 4, cellH - 4);
      if (px + cellW > 512) {
        pCtx.fillRect(px - 512 + 2, py + 2, cellW - 4, cellH - 4);
      }
      // Subtle fossil limestone texture
      for (let g = 0; g < 22; g++) {
        pCtx.fillStyle = rand() > 0.5 ? 'rgba(155,146,128,0.12)' : 'rgba(255,252,245,0.16)';
        pCtx.fillRect(
          (px + 4 + rand() * (cellW - 8)) % 512,
          py + 4 + rand() * (cellH - 8),
          4 + rand() * 8,
          2,
        );
      }
    }
  }
  // Hairline mortar grid
  pCtx.strokeStyle = 'rgba(130, 124, 112, 0.45)';
  pCtx.lineWidth = 2;
  for (let ry = 0; ry <= rows; ry++) {
    pCtx.beginPath();
    pCtx.moveTo(0, ry * cellH);
    pCtx.lineTo(512, ry * cellH);
    pCtx.stroke();
  }

  // 4. Engineered Green Roof Growing Substrate (Crushed Brick & Organic Compost)
  const soilCanvas = document.createElement('canvas');
  soilCanvas.width = 256;
  soilCanvas.height = 256;
  const soCtx = soilCanvas.getContext('2d')!;
  soCtx.fillStyle = '#4e3f33';
  soCtx.fillRect(0, 0, 256, 256);

  const soilBumpCanvas = document.createElement('canvas');
  soilBumpCanvas.width = 256;
  soilBumpCanvas.height = 256;
  const sobCtx = soilBumpCanvas.getContext('2d')!;
  sobCtx.fillStyle = 'rgb(110,110,110)';
  sobCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2400; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const sz = 1 + rand() * 3.5;
    const roll = rand();
    if (roll < 0.25) {
      // Crushed terracotta brick aggregate typical in UK sedum substrate
      soCtx.fillStyle = '#8b5742';
    } else if (roll < 0.65) {
      soCtx.fillStyle = '#3d3128';
    } else {
      soCtx.fillStyle = '#68594a';
    }
    soCtx.fillRect(x, y, sz, sz);
    const bv = Math.round(60 + rand() * 175);
    sobCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    sobCtx.fillRect(x, y, sz, sz);
  }

  // 5. Recycled HDPE Drainage Dimple Board Bump
  const drainCanvas = document.createElement('canvas');
  drainCanvas.width = 256;
  drainCanvas.height = 256;
  const dCtx = drainCanvas.getContext('2d')!;
  dCtx.fillStyle = 'rgb(50,50,50)';
  dCtx.fillRect(0, 0, 256, 256);
  const step = 32;
  for (let dy = step / 2; dy < 256; dy += step) {
    for (let dx = step / 2; dx < 256; dx += step) {
      const grad = dCtx.createRadialGradient(dx, dy, 2, dx, dy, 12);
      grad.addColorStop(0, 'rgb(245,245,245)');
      grad.addColorStop(0.65, 'rgb(160,160,160)');
      grad.addColorStop(1, 'rgb(45,45,45)');
      dCtx.fillStyle = grad;
      dCtx.beginPath();
      dCtx.arc(dx, dy, 12, 0, Math.PI * 2);
      dCtx.fill();
    }
  }

  // 6. Soft Radial Contact Shadow Plane
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const shCtx = shadowCanvas.getContext('2d')!;
  const radGrad = shCtx.createRadialGradient(128, 128, 22, 128, 128, 124);
  radGrad.addColorStop(0, 'rgba(18, 24, 19, 0.52)');
  radGrad.addColorStop(0.55, 'rgba(18, 24, 19, 0.24)');
  radGrad.addColorStop(1, 'rgba(18, 24, 19, 0)');
  shCtx.fillStyle = radGrad;
  shCtx.fillRect(0, 0, 256, 256);

  const cedarAlbedo = configureTexture(cedarCanvas, true, 2, 1, maxAnisotropy);
  const cedarBump = configureTexture(cedarBumpCanvas, false, 2, 1, maxAnisotropy);
  const stoneAlbedo = configureTexture(stoneCanvas, true, 3, 1.2, maxAnisotropy);
  const stoneBump = configureTexture(stoneBumpCanvas, false, 3, 1.2, maxAnisotropy);
  const pavingAlbedo = configureTexture(pavingCanvas, true, 3.2, 2.4, maxAnisotropy);
  const soilAlbedo = configureTexture(soilCanvas, true, 2, 2, maxAnisotropy);
  const soilBump = configureTexture(soilBumpCanvas, false, 2, 2, maxAnisotropy);
  const drainageBump = configureTexture(drainCanvas, false, 6, 4, maxAnisotropy);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  return {
    cedarAlbedo,
    cedarBump,
    stoneAlbedo,
    stoneBump,
    pavingAlbedo,
    soilAlbedo,
    soilBump,
    drainageBump,
    contactShadow,
    dispose: () => {
      cedarAlbedo.dispose();
      cedarBump.dispose();
      stoneAlbedo.dispose();
      stoneBump.dispose();
      pavingAlbedo.dispose();
      soilAlbedo.dispose();
      soilBump.dispose();
      drainageBump.dispose();
      contactShadow.dispose();
    },
  };
}
