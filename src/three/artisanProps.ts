import * as THREE from 'three';

function makeCanvas(w = 256, h = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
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

export function createPorcelainTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#f6f8fc';
  ctx.fillRect(0, 0, 512, 256);

  // Classic Bát Tràng cobalt-blue lotus border bands
  ctx.fillStyle = '#144499';
  ctx.fillRect(0, 12, 512, 12);
  ctx.fillRect(0, 30, 512, 5);
  ctx.fillRect(0, 224, 512, 14);
  ctx.fillRect(0, 208, 512, 5);

  // Hand-painted blue floral medallions around belly
  for (let i = 0; i < 6; i++) {
    const cx = 42 + i * 85;
    const cy = 128;
    ctx.strokeStyle = '#1a56b8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#1e63cc';
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(
        cx + Math.cos(a) * 14,
        cy + Math.sin(a) * 14,
        8,
        5,
        a,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.fillStyle = '#0f3270';
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas);
}

export function createBambooWeaveTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#c89b54';
  ctx.fillRect(0, 0, 256, 256);
  const step = 24;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const even = ((x + y) / step) % 2 === 0;
      ctx.fillStyle = even ? '#e2bb74' : '#ab7b36';
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      ctx.strokeStyle = '#75501e';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  return finalizeTexture(canvas, 2, 2);
}

export function createNonLaTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#f2dfb0';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    ctx.fillStyle = y % 32 === 0 ? 'rgba(182,138,60,0.45)' : 'rgba(255,248,225,0.4)';
    ctx.fillRect(0, y, 256, 4);
  }
  for (let x = 0; x < 256; x += 22) {
    ctx.strokeStyle = 'rgba(155,112,42,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  return finalizeTexture(canvas, 2, 1);
}

export function createMatTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#edd18a';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(195,155,75,0.35)' : 'rgba(255,242,200,0.3)';
    ctx.fillRect(0, y, 256, 3);
  }
  // Classic red & green Định Yên mat stripes
  const bands = [
    { y: 36, color: '#c41e2a' },
    { y: 112, color: '#137c52' },
    { y: 190, color: '#c41e2a' },
  ];
  for (const b of bands) {
    ctx.fillStyle = b.color;
    ctx.fillRect(0, b.y, 256, 26);
    ctx.fillStyle = '#ffe599';
    for (let x = 16; x < 256; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, b.y + 4);
      ctx.lineTo(x + 9, b.y + 13);
      ctx.lineTo(x, b.y + 22);
      ctx.lineTo(x - 9, b.y + 13);
      ctx.closePath();
      ctx.fill();
    }
  }
  return finalizeTexture(canvas);
}

export function createFolkPaintingTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 320);
  // Creamy giấy điệp shimmering base
  ctx.fillStyle = '#f6ecd2';
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = '#992820';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 300);

  // Folk lotus & sun motif
  ctx.fillStyle = '#d42c2a';
  ctx.beginPath();
  ctx.arc(178, 86, 38, 0, Math.PI * 2);
  ctx.fill();

  // Green hills / leaves
  ctx.fillStyle = '#1f7a4c';
  ctx.beginPath();
  ctx.moveTo(20, 260);
  ctx.quadraticCurveTo(95, 165, 165, 235);
  ctx.quadraticCurveTo(210, 185, 236, 260);
  ctx.lineTo(236, 295);
  ctx.lineTo(20, 295);
  ctx.closePath();
  ctx.fill();

  // Stylized pink lotus
  ctx.fillStyle = '#e64d77';
  ctx.beginPath();
  ctx.ellipse(122, 185, 24, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(92, 200, 18, 38, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(152, 200, 18, 38, 0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f5c542';
  ctx.beginPath();
  ctx.arc(122, 208, 16, 0, Math.PI * 2);
  ctx.fill();
  return finalizeTexture(canvas);
}

export function createDrumheadTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, '#fff7dc');
  grad.addColorStop(0.75, '#f0d8a1');
  grad.addColorStop(1, '#c89b54');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#9e1b1b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 96, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#b81d1d';
  ctx.beginPath();
  ctx.arc(128, 128, 28, 0, Math.PI * 2);
  ctx.fill();

  // Subtle sunburst rays like a Dong Son festival drum
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 32, 128 + Math.sin(a) * 32);
    ctx.lineTo(128 + Math.cos(a + 0.14) * 64, 128 + Math.sin(a + 0.14) * 64);
    ctx.lineTo(128 + Math.cos(a - 0.14) * 64, 128 + Math.sin(a - 0.14) * 64);
    ctx.closePath();
    ctx.fillStyle = '#d49428';
    ctx.fill();
  }
  return finalizeTexture(canvas);
}

export function createEmbroideryTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#faf4e6';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle linen grid
  ctx.strokeStyle = 'rgba(180,165,140,0.22)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 256; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  // Embroidered pink lotus & green stem
  ctx.strokeStyle = '#147d4f';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(128, 210);
  ctx.quadraticCurveTo(118, 165, 128, 132);
  ctx.stroke();

  ctx.fillStyle = '#e8386d';
  ctx.beginPath();
  ctx.ellipse(128, 108, 20, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(98, 126, 16, 34, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(158, 126, 16, 34, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd43b';
  ctx.beginPath();
  ctx.arc(128, 126, 12, 0, Math.PI * 2);
  ctx.fill();
  return finalizeTexture(canvas);
}

export function createStageFloorTexture(accentHex: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const cx = 256;
  const cy = 256;
  const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, 256);
  grad.addColorStop(0, '#2a4163');
  grad.addColorStop(0.55, '#132238');
  grad.addColorStop(1, '#09111d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Brass geometric rings
  ctx.strokeStyle = '#dfb659';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 224, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.arc(cx, cy, 192, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 8-petal heritage lotus inlay
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = 'rgba(223,182,89,0.5)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, -108, 22, 68, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  return finalizeTexture(canvas);
}

export function createWoodTexture(base = '#6b4226', grain = '#4a2c17'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = grain;
  for (let i = 0; i < 42; i++) {
    ctx.lineWidth = 1 + (i % 3);
    const y = (i / 42) * 256;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + Math.sin(i) * 8, 170, y - Math.cos(i) * 8, 256, y);
    ctx.stroke();
  }
  return finalizeTexture(canvas);
}

/**
 * Builds a rich, grounded, realistic multi-part 3D workshop prop standing RIGHT BESIDE
 * the artisan on the stage pedestal (bottom-center pivot at y = 0).
 */
export function buildSideCraftProp(
  characterId: string,
  accentHex: string,
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[]; textures: THREE.Texture[] },
): THREE.Group {
  const group = new THREE.Group();
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposables.textures.push(t);
    return t;
  };

  const addShadow = (mesh: THREE.Mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  const woodTex = trackTex(createWoodTexture('#6f4427', '#4a2b14'));
  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72, metalness: 0.05 }),
  );
  const darkWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: trackTex(createWoodTexture('#3b2214', '#22120a')),
      roughness: 0.58,
      metalness: 0.08,
    }),
  );
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.22, metalness: 0.92 }),
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc98a2b, roughness: 0.28, metalness: 0.88 }),
  );

  switch (characterId) {
    case 'tho_gom': {
      // Wooden pottery wheel turntable + Bát Tràng glazed blue-white ceramic vase + small clay bowl
      const leg = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.22, 0.34, 24)), darkWoodMat));
      leg.position.y = 0.17;
      group.add(leg);
      const wheel = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.34, 0.06, 32)), woodMat));
      wheel.position.y = 0.37;
      group.add(wheel);

      const vaseProfile = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.13, 0.0),
        new THREE.Vector2(0.15, 0.05),
        new THREE.Vector2(0.24, 0.24),
        new THREE.Vector2(0.25, 0.38),
        new THREE.Vector2(0.18, 0.52),
        new THREE.Vector2(0.09, 0.62),
        new THREE.Vector2(0.085, 0.74),
        new THREE.Vector2(0.14, 0.82),
        new THREE.Vector2(0.125, 0.82),
        new THREE.Vector2(0.07, 0.74),
      ];
      const porcelainTex = trackTex(createPorcelainTexture());
      const vaseMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          map: porcelainTex,
          roughness: 0.12,
          metalness: 0.02,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
        }),
      );
      const vase = addShadow(new THREE.Mesh(trackGeo(new THREE.LatheGeometry(vaseProfile, 36)), vaseMat));
      vase.position.set(0, 0.4, 0);
      group.add(vase);

      const bowl = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.07, 0.09, 20)), trackMat(new THREE.MeshStandardMaterial({ color: 0xb07c55, roughness: 0.85 }))));
      bowl.position.set(0.28, 0.045, 0.2);
      group.add(bowl);
      break;
    }

    case 'nghe_nhan_lua': {
      // Wooden silk draping rack + cascading glossy silk ribbon + wooden shuttle
      for (const sx of [-0.28, 0.28]) {
        const base = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.05, 0.34)), darkWoodMat));
        base.position.set(sx, 0.025, 0);
        group.add(base);
        const post = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.03, 1.05, 16)), woodMat));
        post.position.set(sx, 0.55, 0);
        group.add(post);
      }
      const rail = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.74, 16)), woodMat));
      rail.rotation.z = Math.PI / 2;
      rail.position.y = 1.02;
      group.add(rail);

      const silkMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xe62962,
          roughness: 0.38,
          metalness: 0.08,
          sheen: 1.0,
          sheenRoughness: 0.35,
          sheenColor: new THREE.Color(0xffccd5),
          side: THREE.DoubleSide,
        }),
      );
      const ribbonCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.16, 0.14, 0.18),
        new THREE.Vector3(-0.14, 0.55, 0.11),
        new THREE.Vector3(-0.12, 1.03, 0.03),
        new THREE.Vector3(-0.04, 1.02, -0.05),
        new THREE.Vector3(0.04, 0.52, -0.1),
        new THREE.Vector3(0.1, 0.1, -0.14),
      ]);
      const ribbon = addShadow(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(ribbonCurve, 40, 0.075, 12, false)), silkMat));
      ribbon.scale.set(1.6, 1, 0.25);
      group.add(ribbon);

      const spool = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 18)), trackMat(new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.5 }))));
      spool.position.set(0.18, 0.1, 0.18);
      group.add(spool);
      break;
    }

    case 'tho_non': {
      // Bamboo display stand holding a true conical nón lá with concentric leaf ribs & crimson strap
      const base = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.06, 24)), darkWoodMat));
      base.position.y = 0.03;
      group.add(base);
      const pole = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.032, 0.92, 16)), woodMat));
      pole.position.y = 0.5;
      group.add(pole);

      const nonTex = trackTex(createNonLaTexture());
      const nonMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: nonTex,
          roughness: 0.78,
          metalness: 0.02,
          side: THREE.DoubleSide,
        }),
      );
      const cone = addShadow(new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.46, 0.3, 40, 1, true)), nonMat));
      cone.position.y = 0.96;
      cone.rotation.z = -0.18;
      group.add(cone);

      const rim = addShadow(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.46, 0.015, 10, 40)), goldMat));
      rim.rotation.x = Math.PI / 2;
      rim.rotation.y = -0.18;
      rim.position.y = 0.81;
      group.add(rim);

      const strapCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.18, 0.84, 0.08),
        new THREE.Vector3(-0.08, 0.58, 0.12),
        new THREE.Vector3(0.06, 0.58, 0.12),
        new THREE.Vector3(0.18, 0.82, 0.06),
      ]);
      const strap = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(strapCurve, 24, 0.012, 8, false)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xc91e2a, roughness: 0.55 })),
      );
      group.add(strap);
      break;
    }

    case 'hoa_si_tranh': {
      // Wooden A-frame easel displaying a Đông Hồ folk painting + brush pot
      const frontLeft = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 1.15, 0.04)), woodMat));
      frontLeft.position.set(-0.22, 0.56, 0.06);
      frontLeft.rotation.z = -0.1;
      frontLeft.rotation.x = -0.14;
      group.add(frontLeft);
      const frontRight = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 1.15, 0.04)), woodMat));
      frontRight.position.set(0.22, 0.56, 0.06);
      frontRight.rotation.z = 0.1;
      frontRight.rotation.x = -0.14;
      group.add(frontRight);
      const backLeg = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 1.05, 0.04)), darkWoodMat));
      backLeg.position.set(0, 0.5, -0.26);
      backLeg.rotation.x = 0.36;
      group.add(backLeg);
      const ledge = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.04, 0.1)), woodMat));
      ledge.position.set(0, 0.44, 0.12);
      group.add(ledge);

      const frame = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.78, 0.04)), darkWoodMat));
      frame.position.set(0, 0.84, 0.06);
      frame.rotation.x = -0.14;
      group.add(frame);

      const paintingTex = trackTex(createFolkPaintingTexture());
      const art = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(0.54, 0.7)),
        trackMat(new THREE.MeshStandardMaterial({ map: paintingTex, roughness: 0.62 })),
      );
      art.position.set(0, 0.84, 0.083);
      art.rotation.x = -0.14;
      group.add(art);

      const brushPot = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.06, 0.18, 18)), trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.45 }))));
      brushPot.position.set(0.32, 0.09, 0.24);
      group.add(brushPot);
      for (let i = 0; i < 3; i++) {
        const b = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.009, 0.01, 0.28, 8)), woodMat));
        b.position.set(0.32 + (i - 1) * 0.025, 0.22, 0.24);
        b.rotation.z = (i - 1) * 0.18;
        group.add(b);
      }
      break;
    }

    case 'tho_duc_dong': {
      // Sculpted bronze incense urn (đỉnh đồng) on low pedestal
      const plinth = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 0.14, 24)), darkWoodMat));
      plinth.position.y = 0.07;
      group.add(plinth);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const leg = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.042, 0.28, 14)), brassMat));
        leg.position.set(Math.cos(a) * 0.17, 0.26, Math.sin(a) * 0.17);
        group.add(leg);
      }
      const urnProfile = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.18, 0.02),
        new THREE.Vector2(0.28, 0.16),
        new THREE.Vector2(0.27, 0.3),
        new THREE.Vector2(0.2, 0.38),
        new THREE.Vector2(0.22, 0.43),
        new THREE.Vector2(0.0, 0.43),
      ];
      const urn = addShadow(new THREE.Mesh(trackGeo(new THREE.LatheGeometry(urnProfile, 32)), brassMat));
      urn.position.y = 0.3;
      group.add(urn);
      const lid = addShadow(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.19, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2)), goldMat));
      lid.position.y = 0.72;
      group.add(lid);
      const finial = addShadow(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 16, 16)), goldMat));
      finial.position.y = 0.94;
      group.add(finial);
      for (const sx of [-0.28, 0.28]) {
        const ear = addShadow(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.075, 0.02, 10, 18)), goldMat));
        ear.position.set(sx, 0.62, 0);
        group.add(ear);
      }
      break;
    }

    case 'tho_may_tre': {
      // Woven bamboo basket with curved handle + extra smaller tray
      const weaveTex = trackTex(createBambooWeaveTexture());
      const basketMat = trackMat(
        new THREE.MeshStandardMaterial({ map: weaveTex, roughness: 0.78, side: THREE.DoubleSide }),
      );
      const basket = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.2, 0.44, 28, 1, false)), basketMat));
      basket.position.y = 0.22;
      group.add(basket);
      const rim = addShadow(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.28, 0.022, 10, 28)), woodMat));
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.44;
      group.add(rim);
      const handle = addShadow(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.27, 0.02, 10, 24, Math.PI)), woodMat));
      handle.position.y = 0.44;
      group.add(handle);

      const tray = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.19, 0.05, 24)), basketMat));
      tray.position.set(0.24, 0.025, 0.24);
      group.add(tray);
      break;
    }

    case 'tho_den_long': {
      // Curved bamboo lantern pole + glowing Hội An silk lantern with gold tassel
      const base = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.24, 0.07, 20)), darkWoodMat));
      base.position.y = 0.035;
      group.add(base);
      const poleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.1, 0.05, 0),
        new THREE.Vector3(-0.1, 0.75, 0),
        new THREE.Vector3(-0.02, 1.28, 0),
        new THREE.Vector3(0.22, 1.26, 0),
      ]);
      const pole = addShadow(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(poleCurve, 28, 0.024, 10, false)), woodMat));
      group.add(pole);

      const lanternMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xd92525,
          emissive: 0xff5400,
          emissiveIntensity: 0.65,
          roughness: 0.52,
        }),
      );
      const body = addShadow(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.23, 28, 22)), lanternMat));
      body.scale.set(1, 1.18, 1);
      body.position.set(0.22, 0.92, 0);
      group.add(body);
      for (const dy of [-0.26, 0.26]) {
        const cap = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 16)), goldMat));
        cap.position.set(0.22, 0.92 + dy, 0);
        group.add(cap);
      }
      const tassel = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.04, 0.22, 12)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.55 })),
      );
      tassel.position.set(0.22, 0.52, 0);
      tassel.rotation.x = Math.PI;
      group.add(tassel);
      break;
    }

    case 'tho_moc': {
      // Carpenter workbench with wooden mallet & steel chisel
      const top = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.08, 0.42)), woodMat));
      top.position.y = 0.42;
      group.add(top);
      for (const [lx, lz] of [[-0.3, -0.15], [0.3, -0.15], [-0.3, 0.15], [0.3, 0.15]]) {
        const leg = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.42, 0.06)), darkWoodMat));
        leg.position.set(lx, 0.21, lz);
        group.add(leg);
      }
      // Mallet
      const mHandle = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.024, 0.34, 12)), woodMat));
      mHandle.rotation.z = Math.PI / 2;
      mHandle.position.set(-0.08, 0.5, 0.06);
      group.add(mHandle);
      const mHead = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.12, 0.19)), darkWoodMat));
      mHead.position.set(-0.23, 0.52, 0.06);
      group.add(mHead);
      // Chisel
      const steel = trackMat(new THREE.MeshStandardMaterial({ color: 0xd8dfe8, roughness: 0.2, metalness: 0.94 }));
      const blade = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.015, 0.04)), steel));
      blade.position.set(0.16, 0.47, -0.05);
      group.add(blade);
      const cHandle = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.02, 0.14, 12)), woodMat));
      cHandle.rotation.z = Math.PI / 2;
      cHandle.position.set(0.3, 0.48, -0.05);
      group.add(cHandle);
      break;
    }

    case 'tho_kim_hoan': {
      // Navy velvet pedestal displaying a gleaming golden ring & faceted cyan sapphire gem
      const ped = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.33, 0.48, 28)), trackMat(new THREE.MeshStandardMaterial({ color: 0x102542, roughness: 0.85 }))));
      ped.position.y = 0.24;
      group.add(ped);
      const goldTrim = addShadow(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.28, 0.018, 10, 28)), goldMat));
      goldTrim.rotation.x = Math.PI / 2;
      goldTrim.position.y = 0.48;
      group.add(goldTrim);

      const ring = addShadow(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.14, 0.028, 16, 36)), goldMat));
      ring.position.set(0, 0.66, 0);
      group.add(ring);
      const gem = addShadow(
        new THREE.Mesh(
          trackGeo(new THREE.OctahedronGeometry(0.1, 0)),
          trackMat(
            new THREE.MeshPhysicalMaterial({
              color: 0x00d9ff,
              emissive: 0x006688,
              emissiveIntensity: 0.35,
              roughness: 0.04,
              metalness: 0.1,
              clearcoat: 1.0,
            }),
          ),
        ),
      );
      gem.position.set(0, 0.84, 0);
      gem.scale.set(1, 1.25, 1);
      group.add(gem);
      break;
    }

    case 'tho_tra': {
      // Rosewood tea table + glazed jade teapot + 2 small porcelain tea cups
      const table = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.34, 0.06, 28)), darkWoodMat));
      table.position.y = 0.24;
      group.add(table);
      for (const a of [0, 2.09, 4.18]) {
        const leg = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.026, 0.24, 12)), darkWoodMat));
        leg.position.set(Math.cos(a) * 0.24, 0.12, Math.sin(a) * 0.24);
        group.add(leg);
      }
      const jadeMat = trackMat(
        new THREE.MeshPhysicalMaterial({ color: 0x1e9e74, roughness: 0.14, clearcoat: 1.0 }),
      );
      const pot = addShadow(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 24, 18)), jadeMat));
      pot.scale.set(1.1, 0.85, 1.1);
      pot.position.set(-0.04, 0.38, 0);
      group.add(pot);
      const lid = addShadow(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 16, 12)), goldMat));
      lid.position.set(-0.04, 0.5, 0);
      group.add(lid);
      const spout = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.032, 0.16, 12)), jadeMat));
      spout.position.set(0.12, 0.4, 0);
      spout.rotation.z = -0.9;
      group.add(spout);
      const cupMat = trackMat(new THREE.MeshPhysicalMaterial({ color: 0xfaf7ee, roughness: 0.15, clearcoat: 1.0 }));
      for (const [cx, cz] of [[0.14, 0.16], [-0.12, 0.2]]) {
        const cup = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.036, 0.065, 18)), cupMat));
        cup.position.set(cx, 0.305, cz);
        group.add(cup);
      }
      break;
    }

    case 'tho_son_mai': {
      // Glossy crimson-black lacquer cabinet chest with gold lotus inlay
      const chestMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x700c22,
          roughness: 0.12,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
        }),
      );
      const body = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.42, 0.4)), chestMat));
      body.position.y = 0.24;
      group.add(body);
      const baseTrim = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.66, 0.05, 0.44)), goldMat));
      baseTrim.position.y = 0.025;
      group.add(baseTrim);
      const lid = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.66, 0.09, 0.44)), chestMat));
      lid.position.y = 0.48;
      group.add(lid);
      const medallion = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 24)), goldMat));
      medallion.rotation.x = Math.PI / 2;
      medallion.position.set(0, 0.26, 0.205);
      group.add(medallion);
      break;
    }

    case 'tho_det_chieu': {
      // Rolled colorful Định Yên sedge mats standing + lying horizontally
      const matTex = trackTex(createMatTexture());
      const matMat = trackMat(new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.76 }));
      const standing = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.92, 24)), matMat));
      standing.position.set(-0.08, 0.46, 0);
      standing.rotation.z = 0.08;
      group.add(standing);
      const lying = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.64, 24)), matMat));
      lying.rotation.z = Math.PI / 2;
      lying.position.set(0.14, 0.11, 0.2);
      group.add(lying);
      break;
    }

    case 'tho_theu': {
      // Floor embroidery wooden stand holding tilted circular hoop with embroidered lotus
      const base = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.05, 0.24)), darkWoodMat));
      base.position.y = 0.025;
      group.add(base);
      const post = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.03, 0.74, 14)), woodMat));
      post.position.y = 0.39;
      group.add(post);

      const embTex = trackTex(createEmbroideryTexture());
      const hoop = addShadow(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.28, 0.024, 12, 36)), woodMat));
      hoop.position.set(0, 0.82, 0.04);
      group.add(hoop);
      const cloth = new THREE.Mesh(
        trackGeo(new THREE.CircleGeometry(0.27, 32)),
        trackMat(new THREE.MeshStandardMaterial({ map: embTex, roughness: 0.82, side: THREE.DoubleSide })),
      );
      cloth.position.set(0, 0.82, 0.04);
      group.add(cloth);
      break;
    }

    case 'tho_banh': {
      // Low woven bamboo tray displaying traditional square bánh chưng tied with golden lạt strips
      const weaveTex = trackTex(createBambooWeaveTexture());
      const tray = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.32, 0.06, 28)), trackMat(new THREE.MeshStandardMaterial({ map: weaveTex, roughness: 0.78 }))));
      tray.position.y = 0.18;
      group.add(tray);
      const leg = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.2, 0.15, 20)), darkWoodMat));
      leg.position.y = 0.075;
      group.add(leg);
      const leafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x207537, roughness: 0.65 }));
      const ribbonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf5d061, roughness: 0.5 }));
      for (const [bx, bz, rot] of [[-0.08, -0.02, 0.12], [0.14, 0.1, -0.2]]) {
        const cake = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.11, 0.26)), leafMat));
        cake.position.set(bx, 0.265, bz);
        cake.rotation.y = rot;
        group.add(cake);
        const s1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.27, 0.118, 0.02)), ribbonMat);
        s1.position.copy(cake.position);
        s1.rotation.y = rot;
        group.add(s1);
        const s2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.02, 0.118, 0.27)), ribbonMat);
        s2.position.copy(cake.position);
        s2.rotation.y = rot;
        group.add(s2);
      }
      break;
    }

    case 'tho_trong': {
      // Grand red lacquered Đọi Tam festival barrel drum on crossed wooden stand + drumstick
      const standMat = darkWoodMat;
      for (const rot of [0.42, -0.42]) {
        const leg = addShadow(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.62, 0.44)), standMat));
        leg.position.set(0, 0.27, 0);
        leg.rotation.z = rot;
        group.add(leg);
      }
      const drumShellMat = trackMat(
        new THREE.MeshPhysicalMaterial({ color: 0xb81a1a, roughness: 0.24, clearcoat: 0.9 }),
      );
      const profile = [
        new THREE.Vector2(0.23, -0.24),
        new THREE.Vector2(0.29, -0.1),
        new THREE.Vector2(0.31, 0),
        new THREE.Vector2(0.29, 0.1),
        new THREE.Vector2(0.23, 0.24),
      ];
      const drum = addShadow(new THREE.Mesh(trackGeo(new THREE.LatheGeometry(profile, 32)), drumShellMat));
      drum.rotation.x = Math.PI / 2;
      drum.position.set(0, 0.62, 0);
      group.add(drum);

      const headTex = trackTex(createDrumheadTexture());
      const headMat = trackMat(new THREE.MeshStandardMaterial({ map: headTex, roughness: 0.68 }));
      for (const dz of [-0.24, 0.24]) {
        const head = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.23, 32)), headMat);
        head.position.set(0, 0.62, dz);
        if (dz < 0) head.rotation.y = Math.PI;
        group.add(head);
        const rim = addShadow(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.235, 0.018, 10, 32)), goldMat));
        rim.position.set(0, 0.62, dz);
        group.add(rim);
      }
      // Wooden drumstick resting on top
      const stick = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.018, 0.42, 10)), woodMat));
      stick.rotation.z = Math.PI / 2.2;
      stick.position.set(0.08, 0.95, 0.04);
      group.add(stick);
      break;
    }

    default: {
      const ped = addShadow(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.4, 24)), trackMat(new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35 }))));
      ped.position.y = 0.2;
      group.add(ped);
    }
  }

  return group;
}
