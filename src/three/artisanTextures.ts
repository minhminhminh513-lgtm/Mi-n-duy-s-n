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
 * Generates a luminous, adorable 5D stylized eye texture (Pixar / blind-box doll
 * look) with a large dark-chocolate-to-honey iris, soft star depth, thick upper
 * rim shadow, and sparkling multi-layer catchlights.
 */
export function createRealisticEyeTexture(irisTintHex = '#522c20'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const sclera = ctx.createRadialGradient(128, 128, 45, 128, 128, 128);
  sclera.addColorStop(0, '#fcfaf8');
  sclera.addColorStop(0.76, '#f2eaec');
  sclera.addColorStop(1, '#d9cdd2');
  ctx.fillStyle = sclera;
  ctx.fillRect(0, 0, 256, 256);

  const cx = 128;
  const cy = 128;
  const irisR = 74;
  const tint = new THREE.Color(irisTintHex);
  const darkRim = tint.clone().multiplyScalar(0.35);
  const warmGlow = tint.clone().lerp(new THREE.Color('#e0b37a'), 0.48);

  const irisGrad = ctx.createRadialGradient(cx, cy + 8, 14, cx, cy, irisR);
  irisGrad.addColorStop(0, `#${darkRim.getHexString()}`);
  irisGrad.addColorStop(0.45, `#${tint.getHexString()}`);
  irisGrad.addColorStop(0.78, `#${darkRim.getHexString()}`);
  irisGrad.addColorStop(1, '#150d16');
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, irisR - 5, 0, Math.PI * 2);
  ctx.clip();
  const glowGrad = ctx.createRadialGradient(cx, cy + 48, 6, cx, cy + 48, 64);
  glowGrad.addColorStop(0, `#${warmGlow.getHexString()}d9`);
  glowGrad.addColorStop(0.55, `#${warmGlow.getHexString()}44`);
  glowGrad.addColorStop(1, 'rgba(220,175,120,0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(cx - irisR, cy, irisR * 2, irisR + 10);

  ctx.translate(cx, cy);
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(245,220,185,0.16)' : 'rgba(20,8,16,0.2)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 24, Math.sin(a) * 24);
    ctx.lineTo(Math.cos(a) * (irisR - 4), Math.sin(a) * (irisR - 4));
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
  ctx.clip();
  const topShadow = ctx.createLinearGradient(0, cy - irisR, 0, cy - 5);
  topShadow.addColorStop(0, 'rgba(18, 10, 22, 0.68)');
  topShadow.addColorStop(1, 'rgba(18, 10, 22, 0)');
  ctx.fillStyle = topShadow;
  ctx.fillRect(cx - irisR, cy - irisR, irisR * 2, irisR);
  ctx.restore();

  ctx.fillStyle = '#140e18';
  ctx.beginPath();
  ctx.arc(cx, cy + 2, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.beginPath();
  ctx.ellipse(cx - 26, cy - 26, 17, 13, -0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
  ctx.beginPath();
  ctx.arc(cx + 26, cy + 22, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a feather-soft radial rosy cheek blush sprite texture so cheeks
 * glow sweetly without hard circular edges.
 */
export function createBlushTexture(colorHex = '#ff6b98'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const c = new THREE.Color(colorHex);
  const rgb = `${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}`;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, `rgba(${rgb}, 0.85)`);
  grad.addColorStop(0.45, `rgba(${rgb}, 0.42)`);
  grad.addColorStop(0.8, `rgba(${rgb}, 0.1)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an adorable silk/brocade/cotton fabric texture tinted with vibrant
 * pastel-jewel highlights, delicate lotus petals, and golden micro-dots.
 */
export function createFabricTextures(
  baseHex: string,
  accentHex: string,
  style: 'silk_brocade' | 'linen_weave' | 'cotton_apron' | 'indigo_dyed' = 'silk_brocade',
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const [cCanvas, cCtx] = makeCanvas(256, 256);
  const [bCanvas, bCtx] = makeCanvas(256, 256);

  const baseColor = new THREE.Color(baseHex);
  const darker = baseColor.clone().multiplyScalar(0.9);
  const lighter = baseColor.clone().lerp(new THREE.Color('#f5ede6'), 0.14);

  cCtx.fillStyle = `#${baseColor.getHexString()}`;
  cCtx.fillRect(0, 0, 256, 256);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);

  // Fine silky satin weave
  const step = style === 'silk_brocade' ? 4 : 6;
  for (let y = 0; y < 256; y += step) {
    cCtx.fillStyle =
      y % (step * 2) === 0 ? `#${lighter.getHexString()}2a` : `#${darker.getHexString()}1e`;
    cCtx.fillRect(0, y, 256, 2);
    bCtx.fillStyle = y % (step * 2) === 0 ? '#929292' : '#707070';
    bCtx.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += step) {
    cCtx.fillStyle =
      x % (step * 2) === 0 ? `#${darker.getHexString()}18` : `#${lighter.getHexString()}1e`;
    cCtx.fillRect(x, 0, 2, 256);
    bCtx.fillStyle = x % (step * 2) === 0 ? '#8c8c8c' : '#747474';
    bCtx.fillRect(x, 0, 2, 256);
  }

  // Cute embroidered floral medallion + shimmering pearl dots
  if (style === 'silk_brocade') {
    const accentCol = new THREE.Color(accentHex);
    const motifHex = `#${accentCol.clone().lerp(new THREE.Color('#fff4c4'), 0.55).getHexString()}`;
    cCtx.strokeStyle = `${motifHex}68`;
    cCtx.fillStyle = `${motifHex}30`;
    cCtx.lineWidth = 2;
    bCtx.strokeStyle = '#c4c4c4';
    bCtx.lineWidth = 2;

    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        const cx = gx * 64 + (gy % 2 === 0 ? 32 : 0);
        const cy = gy * 64 + 32;

        // Tiny 5-petal blossom
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
          cCtx.beginPath();
          cCtx.ellipse(
            cx + Math.cos(a) * 9,
            cy + Math.sin(a) * 9,
            6,
            3.5,
            a,
            0,
            Math.PI * 2,
          );
          cCtx.fill();
          cCtx.stroke();
          bCtx.beginPath();
          bCtx.ellipse(
            cx + Math.cos(a) * 9,
            cy + Math.sin(a) * 9,
            6,
            3.5,
            a,
            0,
            Math.PI * 2,
          );
          bCtx.stroke();
        }
        // Golden pearl center
        cCtx.fillStyle = '#fff3b899';
        cCtx.beginPath();
        cCtx.arc(cx, cy, 3.2, 0, Math.PI * 2);
        cCtx.fill();
        cCtx.fillStyle = `${motifHex}30`;
      }
    }
  } else if (style === 'cotton_apron') {
    // Cute soft polka-dot / linen stitched charm
    cCtx.fillStyle = 'rgba(255, 248, 232, 0.22)';
    for (let gy = 16; gy < 256; gy += 32) {
      for (let gx = 16; gx < 256; gx += 32) {
        const ox = ((gy / 32) % 2) * 16;
        cCtx.beginPath();
        cCtx.arc((gx + ox) % 256, gy, 3.2, 0, Math.PI * 2);
        cCtx.fill();
      }
    }
  } else if (style === 'indigo_dyed') {
    // Clean delicate diagonal shimmer weave for cute artisan tunics
    cCtx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    for (let i = 0; i < 64; i++) {
      const y = (i * 16) % 256;
      const x = (i * 37) % 256;
      cCtx.beginPath();
      cCtx.arc(x, y, 2.2, 0, Math.PI * 2);
      cCtx.fill();
    }
  }

  return {
    map: finalizeColorTex(cCanvas, 2, 2),
    bumpMap: finalizeDataTex(bCanvas, 2, 2),
  };
}

/**
 * Generates silky anime/doll-style hair strands with a glossy halo band
 * for lush 5D depth.
 */
export function createHairStrandTextures(baseHex: string): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const [cCanvas, cCtx] = makeCanvas(256, 256);
  const [bCanvas, bCtx] = makeCanvas(256, 256);

  const base = new THREE.Color(baseHex);
  const hi = base.clone().lerp(new THREE.Color('#9e88a8'), 0.34);
  const lo = base.clone().multiplyScalar(0.68);

  cCtx.fillStyle = `#${base.getHexString()}`;
  cCtx.fillRect(0, 0, 256, 256);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 2) {
    const wave = Math.sin(x * 0.24) * 0.5 + 0.5;
    cCtx.fillStyle = wave > 0.5 ? `#${hi.getHexString()}75` : `#${lo.getHexString()}58`;
    cCtx.fillRect(x, 0, 1.8, 256);
    bCtx.fillStyle = wave > 0.5 ? '#c8c8c8' : '#4a4a4a';
    bCtx.fillRect(x, 0, 1.8, 256);
  }

  // Soft glossy horizontal hair-halo ring across mid-upper crown
  const halo = cCtx.createLinearGradient(0, 56, 0, 118);
  halo.addColorStop(0, 'rgba(255,244,255,0)');
  halo.addColorStop(0.5, 'rgba(255,244,255,0.22)');
  halo.addColorStop(1, 'rgba(255,244,255,0)');
  cCtx.fillStyle = halo;
  cCtx.fillRect(0, 56, 256, 62);

  return {
    map: finalizeColorTex(cCanvas, 2, 1),
    bumpMap: finalizeDataTex(bCanvas, 2, 1),
  };
}

/**
 * Smooth, porcelain-peach luminous doll skin texture with subtle rosy warmth.
 */
export function createSkinTexture(baseHex: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const base = new THREE.Color(baseHex).lerp(new THREE.Color('#f5dfd0'), 0.12);
  const warmPeach = base.clone().lerp(new THREE.Color('#d9a390'), 0.14);

  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, `#${base.getHexString()}`);
  grad.addColorStop(0.52, `#${warmPeach.getHexString()}`);
  grad.addColorStop(1, `#${base.getHexString()}`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  return finalizeColorTex(canvas, 1, 1);
}

/**
 * Cute crisp checkered khăn rằn scarf texture.
 */
export function createKhanRanTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#fff9f0';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 16) {
    ctx.fillStyle = 'rgba(30, 34, 52, 0.78)';
    ctx.fillRect(i, 0, 6, 128);
    ctx.fillStyle = 'rgba(30, 34, 52, 0.65)';
    ctx.fillRect(0, i, 128, 6);
  }
  return finalizeColorTex(canvas, 3, 1);
}
