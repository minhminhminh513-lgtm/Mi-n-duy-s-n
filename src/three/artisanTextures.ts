import * as THREE from 'three';

function makeCanvas(w = 256, h = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a realistic warm dark-brown Vietnamese iris texture with
 * limbal ring, radial iris fibers, deep pupil, and subtle natural gloss.
 */
export function createRealisticEyeTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  // Warm sclera ivory background
  const sclera = ctx.createRadialGradient(128, 128, 30, 128, 128, 128);
  sclera.addColorStop(0, '#fffdf9');
  sclera.addColorStop(0.75, '#f4ebe2');
  sclera.addColorStop(1, '#dfd0c3');
  ctx.fillStyle = sclera;
  ctx.fillRect(0, 0, 256, 256);

  const cx = 128;
  const cy = 128;
  const irisR = 64;

  // Soft outer limbal shadow
  const irisGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, irisR);
  irisGrad.addColorStop(0, '#2a180f');
  irisGrad.addColorStop(0.42, '#4a2b18');
  irisGrad.addColorStop(0.78, '#2b170c');
  irisGrad.addColorStop(1, '#120b07');
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
  ctx.fill();

  // Subtle radial iris fibers for lifelike depth
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(130, 82, 46, 0.28)' : 'rgba(20, 10, 5, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 20, Math.sin(a) * 20);
    ctx.lineTo(Math.cos(a) * (irisR - 4), Math.sin(a) * (irisR - 4));
    ctx.stroke();
  }
  ctx.restore();

  // Deep crisp pupil
  ctx.fillStyle = '#070606';
  ctx.beginPath();
  ctx.arc(cx, cy, 25, 0, Math.PI * 2);
  ctx.fill();

  // Twin soft window catchlights
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.beginPath();
  ctx.ellipse(cx - 18, cy - 20, 11, 8, -0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.beginPath();
  ctx.arc(cx + 16, cy + 16, 4.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a subtle warm silk/brocade/cotton fabric texture tinted with the
 * artisan's garment color plus a gentle woven normal/bump map.
 */
export function createFabricTextures(
  baseHex: string,
  accentHex: string,
  style: 'silk_brocade' | 'linen_weave' | 'cotton_apron' | 'indigo_dyed' = 'silk_brocade',
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const [cCanvas, cCtx] = makeCanvas(256, 256);
  const [bCanvas, bCtx] = makeCanvas(256, 256);

  const baseColor = new THREE.Color(baseHex);
  const darker = baseColor.clone().multiplyScalar(0.84);
  const lighter = baseColor.clone().lerp(new THREE.Color('#ffffff'), 0.14);

  cCtx.fillStyle = `#${baseColor.getHexString()}`;
  cCtx.fillRect(0, 0, 256, 256);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);

  // Fine cross-thread woven texture
  const step = style === 'silk_brocade' ? 4 : 6;
  for (let y = 0; y < 256; y += step) {
    cCtx.fillStyle = y % (step * 2) === 0 ? `#${lighter.getHexString()}28` : `#${darker.getHexString()}24`;
    cCtx.fillRect(0, y, 256, 2);
    bCtx.fillStyle = y % (step * 2) === 0 ? '#969696' : '#6c6c6c';
    bCtx.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += step) {
    cCtx.fillStyle = x % (step * 2) === 0 ? `#${darker.getHexString()}1f` : `#${lighter.getHexString()}1a`;
    cCtx.fillRect(x, 0, 2, 256);
    bCtx.fillStyle = x % (step * 2) === 0 ? '#8e8e8e' : '#727272';
    bCtx.fillRect(x, 0, 2, 256);
  }

  // Subtle heritage brocade medallion motif on silk robes
  if (style === 'silk_brocade') {
    const accentCol = new THREE.Color(accentHex);
    const motifHex = `#${accentCol.clone().lerp(new THREE.Color('#f7e4a8'), 0.4).getHexString()}`;
    cCtx.strokeStyle = `${motifHex}40`;
    cCtx.lineWidth = 2;
    bCtx.strokeStyle = '#b4b4b4';
    bCtx.lineWidth = 2;

    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        const cx = gx * 64 + (gy % 2 === 0 ? 32 : 0);
        const cy = gy * 64 + 32;
        cCtx.beginPath();
        cCtx.arc(cx, cy, 16, 0, Math.PI * 2);
        cCtx.stroke();
        bCtx.beginPath();
        bCtx.arc(cx, cy, 16, 0, Math.PI * 2);
        bCtx.stroke();

        // Inner lotus petals
        for (let p = 0; p < 6; p++) {
          const a = (p / 6) * Math.PI * 2;
          cCtx.beginPath();
          cCtx.ellipse(
            cx + Math.cos(a) * 8,
            cy + Math.sin(a) * 8,
            5,
            2.6,
            a,
            0,
            Math.PI * 2,
          );
          cCtx.stroke();
        }
      }
    }
  } else if (style === 'cotton_apron') {
    // Soft organic cloth mottling / workshop wear
    for (let i = 0; i < 140; i++) {
      const rx = (i * 73) % 256;
      const ry = (i * 137) % 256;
      const r = 4 + (i % 9);
      cCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(20,14,10,0.04)';
      cCtx.beginPath();
      cCtx.arc(rx, ry, r, 0, Math.PI * 2);
      cCtx.fill();
    }
  } else if (style === 'indigo_dyed') {
    // Subtle hand-dyed horizontal slub streaks
    for (let i = 0; i < 90; i++) {
      const y = (i * 19) % 256;
      cCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.07)';
      cCtx.fillRect((i * 41) % 256, y, 42 + (i % 38), 2);
    }
  }

  return {
    map: finalizeColorTex(cCanvas, 2, 2),
    bumpMap: finalizeDataTex(bCanvas, 2, 2),
  };
}

/**
 * Generates subtle natural hair strand streaks for lifelike anisotropic shine.
 */
export function createHairStrandTextures(baseHex: string): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const [cCanvas, cCtx] = makeCanvas(256, 256);
  const [bCanvas, bCtx] = makeCanvas(256, 256);

  const base = new THREE.Color(baseHex);
  const hi = base.clone().lerp(new THREE.Color('#6b5a4e'), 0.22);
  const lo = base.clone().multiplyScalar(0.7);

  cCtx.fillStyle = `#${base.getHexString()}`;
  cCtx.fillRect(0, 0, 256, 256);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 2) {
    const wave = Math.sin(x * 0.27) * 0.5 + 0.5;
    cCtx.fillStyle = wave > 0.55 ? `#${hi.getHexString()}55` : `#${lo.getHexString()}66`;
    cCtx.fillRect(x, 0, 1.5, 256);
    bCtx.fillStyle = wave > 0.55 ? '#b8b8b8' : '#4a4a4a';
    bCtx.fillRect(x, 0, 1.5, 256);
  }

  return {
    map: finalizeColorTex(cCanvas, 2, 1),
    bumpMap: finalizeDataTex(bCanvas, 2, 1),
  };
}

/**
 * Subtle warm skin micro-texture (soft rosy undertones, very faint pores).
 */
export function createSkinTexture(baseHex: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const base = new THREE.Color(baseHex);
  const warmMid = base.clone().lerp(new THREE.Color('#e89c80'), 0.14);

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, `#${base.getHexString()}`);
  grad.addColorStop(0.55, `#${warmMid.getHexString()}`);
  grad.addColorStop(1, `#${base.getHexString()}`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle organic micro variation so skin never looks like flat plastic
  for (let i = 0; i < 420; i++) {
    const x = (i * 97) % 256;
    const y = (i * 53) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,244,234,0.035)' : 'rgba(145,86,62,0.03)';
    ctx.fillRect(x, y, 2, 2);
  }

  return finalizeColorTex(canvas, 1, 1);
}

/**
 * Classic Southern Vietnamese checkered khăn rằn scarf texture.
 */
export function createKhanRanTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#f2ede4';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 16) {
    ctx.fillStyle = 'rgba(26, 28, 34, 0.85)';
    ctx.fillRect(i, 0, 7, 128);
    ctx.fillStyle = 'rgba(26, 28, 34, 0.72)';
    ctx.fillRect(0, i, 128, 7);
  }
  return finalizeColorTex(canvas, 3, 1);
}
