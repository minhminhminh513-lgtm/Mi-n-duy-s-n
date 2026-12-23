import * as THREE from 'three';
import { getChibiLook } from '../components/ChibiPawn3D';
import { createNonLaTexture } from './artisanProps';
import {
  createFabricTextures,
  createHairStrandTextures,
  createKhanRanTexture,
  createRealisticEyeTexture,
  createSkinTexture,
} from './artisanTextures';

export interface ArtisanRig {
  root: THREE.Group;
  upperBody: THREE.Group;
  upperBodyBaseY: number;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
}

const APRON_ARTISANS = new Set([
  'tho_gom',
  'tho_duc_dong',
  'tho_moc',
  'hoa_si_tranh',
  'tho_may_tre',
  'tho_banh',
  'tho_son_mai',
]);

const ROLLED_SLEEVE_ARTISANS = new Set([
  'tho_gom',
  'tho_duc_dong',
  'tho_moc',
  'tho_trong',
  'tho_may_tre',
]);

const KHAN_RAN_ARTISANS = new Set([
  'tho_det_chieu',
  'tho_banh',
  'tho_non',
]);

const FEMININE_ARTISANS = new Set([
  'nghe_nhan_lua',
  'tho_non',
  'tho_theu',
  'tho_tra',
  'tho_den_long',
  'tho_det_chieu',
]);

/**
 * Sculpts a natural adult human head geometry with forehead volume, subtle eye
 * sockets, gentle cheekbone fullness, tapered jawline, rounded chin, and fuller
 * rear cranium.
 */
function createSculptedHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.114, 48, 36);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x / 0.114;
    const ny = v.y / 0.114;
    const nz = v.z / 0.114;

    // Classic adult oval proportions (height ~0.23m, width ~0.18m, depth ~0.21m)
    let x = v.x * 0.85;
    let y = v.y * 1.1;
    let z = v.z * 0.96;

    // Slightly fuller rear cranium (occiput)
    if (nz < 0) {
      z -= 0.011 * Math.abs(nz) * (1 - Math.abs(ny) * 0.55);
    }

    // Gentle cheek/temple shaping
    if (ny < 0.18 && ny > -0.45 && nz > 0.1) {
      const cheekWeight = Math.exp(-Math.pow((ny + 0.08) / 0.25, 2));
      x *= 1 + 0.06 * cheekWeight * Math.abs(nx);
      z += 0.008 * cheekWeight * Math.exp(-Math.pow((Math.abs(nx) - 0.48) / 0.25, 2));
    }

    // Subtle eye socket depression under brow ridge
    if (ny > 0.06 && ny < 0.34 && nz > 0.5) {
      const socketL = Math.exp(
        -Math.pow((nx + 0.35) / 0.21, 2) - Math.pow((ny - 0.17) / 0.14, 2),
      );
      const socketR = Math.exp(
        -Math.pow((nx - 0.35) / 0.21, 2) - Math.pow((ny - 0.17) / 0.14, 2),
      );
      z -= 0.0085 * (socketL + socketR);
    }

    // Subtle jawline taper & delicate chin projection
    if (ny < -0.15) {
      const t = Math.min(1, (-ny - 0.15) / 0.85);
      x *= 1 - t * 0.27;
      if (nz > 0) {
        z *= 1 - t * 0.14;
        // Soft chin tip
        if (ny < -0.68) {
          z += 0.011 * Math.exp(-Math.pow(nx / 0.35, 2)) * ((ny + 0.68) / -0.32);
        }
      } else {
        // Taper nape beneath skull
        z *= 1 - t * 0.22;
      }
    }

    // Slightly flatter refined forehead
    if (ny > 0.45 && nz > 0.2) {
      z -= 0.004 * (ny - 0.45);
    }

    // Keep upper face gently taller so hairline feels natural
    if (ny > 0) {
      y *= 1.02;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an articulated, realistic-proportioned adult Vietnamese craft artisan
 * (~1:6.8 head-to-body ratio, total height ~1.78m) featuring sculpted facial
 * anatomy, realistic iris eyes, woven silk/brocade/linen PBR fabrics, tailored
 * traditional layered garments, optional workshop apron/scarf, rolled sleeves,
 * sculpted hands, and authentic rear hair/sash details seated flush at y = 0.
 */
export function buildArtisanModel(
  characterId: string,
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  },
): ArtisanRig {
  const look = getChibiLook(characterId);
  const hasApron = APRON_ARTISANS.has(characterId);
  const hasRolledSleeves = ROLLED_SLEEVE_ARTISANS.has(characterId);
  const hasKhanRan = KHAN_RAN_ARTISANS.has(characterId);
  const isFeminine = FEMININE_ARTISANS.has(characterId);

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
  const cast = (m: THREE.Mesh) => {
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  const root = new THREE.Group();

  // ---- REALISTIC PBR MATERIALS WITH WOVEN PROCEDURAL TEXTURES ----
  const skinTex = trackTex(createSkinTexture(look.skin));
  const skinMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: skinTex,
      roughness: 0.56,
      metalness: 0.0,
      sheen: 0.28,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(0xffbfa8),
    }),
  );

  const robeStyle = hasApron ? 'indigo_dyed' : isFeminine ? 'silk_brocade' : 'linen_weave';
  const robeTexSet = createFabricTextures(look.robeTop, look.sash, robeStyle);
  trackTex(robeTexSet.map);
  trackTex(robeTexSet.bumpMap);

  const robeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: robeTexSet.map,
      bumpMap: robeTexSet.bumpMap,
      bumpScale: 0.008,
      roughness: isFeminine ? 0.52 : 0.72,
      metalness: 0.04,
      sheen: isFeminine ? 0.85 : 0.45,
      sheenRoughness: 0.48,
      sheenColor: new THREE.Color(0xffffff),
      side: THREE.DoubleSide,
    }),
  );

  const lowerTexSet = createFabricTextures(look.robeBottom, look.sash, 'linen_weave');
  trackTex(lowerTexSet.map);
  trackTex(lowerTexSet.bumpMap);
  const robeLowerMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: lowerTexSet.map,
      bumpMap: lowerTexSet.bumpMap,
      bumpScale: 0.006,
      roughness: 0.68,
      metalness: 0.02,
      sheen: 0.5,
      side: THREE.DoubleSide,
    }),
  );

  const pantsColor = isFeminine ? '#f0ebe2' : '#232833';
  const pantsTexSet = createFabricTextures(pantsColor, look.sash, 'linen_weave');
  trackTex(pantsTexSet.map);
  trackTex(pantsTexSet.bumpMap);
  const pantsMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: pantsTexSet.map,
      bumpMap: pantsTexSet.bumpMap,
      bumpScale: 0.005,
      roughness: isFeminine ? 0.62 : 0.8,
      metalness: 0.02,
    }),
  );

  const sashMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(look.sash),
      roughness: 0.42,
      metalness: 0.14,
      sheen: 0.9,
      sheenColor: new THREE.Color(0xfff1c9),
    }),
  );

  const hairTexSet = createHairStrandTextures(look.hair);
  trackTex(hairTexSet.map);
  trackTex(hairTexSet.bumpMap);
  const hairMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: hairTexSet.map,
      bumpMap: hairTexSet.bumpMap,
      bumpScale: 0.01,
      roughness: 0.36,
      metalness: 0.08,
      clearcoat: 0.28,
      clearcoatRoughness: 0.32,
    }),
  );

  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x241914, roughness: 0.44, metalness: 0.1 }),
  );
  const soleMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x110e0d, roughness: 0.78 }),
  );
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2bc5b, roughness: 0.22, metalness: 0.92 }),
  );

  // ---- SCULPTED SHOES (flush at y = 0) & TAILORED LEGS/TROUSERS ----
  for (const sx of [-0.095, 0.095]) {
    const footYaw = sx < 0 ? 0.08 : -0.08;
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(sx, 0, 0.02);
    shoeGroup.rotation.y = footYaw;

    // Flat sole flush at y = 0
    const sole = cast(
      new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.052, 0.054, 0.022, 20)), soleMat),
    );
    sole.scale.set(0.92, 1, 1.95);
    sole.position.set(0, 0.011, 0.028);
    shoeGroup.add(sole);

    // Sculpted upper shoe/loafer
    const upperShoe = cast(
      new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.054, 20, 14)), shoeMat),
    );
    upperShoe.scale.set(0.88, 0.56, 1.9);
    upperShoe.position.set(0, 0.038, 0.028);
    shoeGroup.add(upperShoe);

    root.add(shoeGroup);

    // Tapered anatomical leg inside tailored loose Vietnamese trousers
    const legProfile = [
      new THREE.Vector2(0.048, 0.055), // ankle
      new THREE.Vector2(0.056, 0.16),
      new THREE.Vector2(0.072, 0.3), // calf
      new THREE.Vector2(0.068, 0.48), // knee
      new THREE.Vector2(0.088, 0.72), // mid-thigh
      new THREE.Vector2(0.096, 0.92), // upper thigh
    ];
    const leg = cast(
      new THREE.Mesh(trackGeo(new THREE.LatheGeometry(legProfile, 24)), pantsMat),
    );
    leg.position.set(sx, 0, 0);
    leg.scale.set(0.96, 1, 1.04);
    root.add(leg);
  }

  // Pelvis / hip connector so trousers join seamlessly under tunic slits
  const pelvis = cast(
    new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.145, 24, 18)), pantsMat),
  );
  pelvis.scale.set(1.22, 0.78, 0.85);
  pelvis.position.set(0, 0.91, 0);
  root.add(pelvis);

  // ---- UPPER BODY (anchored at natural waist y = 0.96) ----
  const upperBodyBaseY = 0.96;
  const upperBody = new THREE.Group();
  upperBody.position.set(0, upperBodyBaseY, 0);
  root.add(upperBody);

  // Sculpted human torso (realistic narrow waist, curved chest/bust, sloped shoulders)
  const shoulderScaleX = isFeminine ? 1.16 : 1.3;
  const chestProfile = [
    new THREE.Vector2(0.125, -0.02), // waist
    new THREE.Vector2(0.132, 0.08), // ribcage base
    new THREE.Vector2(0.152, 0.2), // mid chest
    new THREE.Vector2(0.164, 0.29), // upper chest
    new THREE.Vector2(0.156, 0.36), // shoulder line
    new THREE.Vector2(0.082, 0.405), // trapezius slope
    new THREE.Vector2(0.056, 0.42), // collar base
  ];
  const torso = cast(
    new THREE.Mesh(trackGeo(new THREE.LatheGeometry(chestProfile, 36)), robeMat),
  );
  torso.scale.set(shoulderScaleX, 1, 0.73);
  upperBody.add(torso);

  // Tailored flared traditional tunic flaps (front + rear with authentic side slits!)
  const flapSpan = isFeminine ? 0.56 : 0.42;
  const makeTunicFlap = (isFront: boolean) => {
    const dir = isFront ? 1 : -1;
    const flapGroup = new THREE.Group();
    const angleStart = isFront ? -Math.PI * 0.41 : Math.PI * 0.59;
    const angleLen = Math.PI * 0.82;
    const flapProfile = [
      new THREE.Vector2(0.136, 0.0),
      new THREE.Vector2(0.162, -0.14),
      new THREE.Vector2(0.188, -flapSpan * 0.62),
      new THREE.Vector2(0.214, -flapSpan),
    ];
    const flapGeo = trackGeo(
      new THREE.LatheGeometry(flapProfile, 24, angleStart, angleLen),
    );
    const flap = cast(new THREE.Mesh(flapGeo, robeLowerMat));
    flap.scale.set(shoulderScaleX * 0.94, 1, 0.74);
    // Shift slightly outward to drape naturally over hips
    flap.position.set(0, 0.02, dir * 0.008);
    flapGroup.add(flap);

    // Delicate bottom hem trim
    const trimCurve = new THREE.ArcCurve(
      0,
      0,
      0.214,
      angleStart,
      angleStart + angleLen,
      false,
    );
    const pts = trimCurve
      .getPoints(20)
      .map(
        (p) =>
          new THREE.Vector3(
            Math.sin(Math.atan2(p.y, p.x)) * 0.214 * shoulderScaleX * 0.94,
            -flapSpan + 0.02,
            Math.cos(Math.atan2(p.y, p.x)) * 0.214 * 0.74 + dir * 0.008,
          ),
      );
    const trim = new THREE.Mesh(
      trackGeo(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.009, 6, false),
      ),
      sashMat,
    );
    flapGroup.add(trim);
    return flapGroup;
  };
  upperBody.add(makeTunicFlap(true), makeTunicFlap(false));

  // Traditional high tailored mandarin collar (cổ áo đứng)
  const collar = cast(
    new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.068, 0.072, 0.045, 28, 1, true)),
      sashMat,
    ),
  );
  collar.position.set(0, 0.425, 0.004);
  upperBody.add(collar);

  const collarRim = cast(
    new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.068, 0.007, 10, 28)), goldMat),
  );
  collarRim.rotation.x = Math.PI / 2;
  collarRim.position.set(0, 0.448, 0.004);
  upperBody.add(collarRim);

  // Diagonal áo ngũ thân / áo dài front placket trim & delicate brass frog buttons
  const placketCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, 0.41, 0.095),
    new THREE.Vector3(0.095, 0.31, 0.118),
    new THREE.Vector3(0.118, 0.19, 0.106),
    new THREE.Vector3(0.112, 0.05, 0.095),
  ]);
  const placket = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(placketCurve, 20, 0.007, 6, false)),
    goldMat,
  );
  upperBody.add(placket);

  for (const t of [0.1, 0.34, 0.62, 0.88]) {
    const bp = placketCurve.getPoint(t);
    const btn = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.0095, 10, 8)), goldMat);
    btn.position.copy(bp).add(new THREE.Vector3(0, 0, 0.006));
    upperBody.add(btn);
  }

  // Waist sash / belt + front clasp + authentic rear tied bow & tails
  const sashBand = cast(
    new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.132, 0.022, 12, 36)), sashMat),
  );
  sashBand.rotation.x = Math.PI / 2;
  sashBand.scale.set(shoulderScaleX * 0.96, 0.78, 1);
  sashBand.position.set(0, 0.02, 0);
  upperBody.add(sashBand);

  const frontClasp = cast(
    new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.026, 0.026, 0.014, 18)), goldMat),
  );
  frontClasp.rotation.x = Math.PI / 2;
  frontClasp.position.set(0, 0.02, 0.116);
  upperBody.add(frontClasp);

  const backBow = new THREE.Group();
  backBow.position.set(0, 0.02, -0.118);
  for (const dir of [-1, 1]) {
    const loop = cast(
      new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.042, 14, 10)), sashMat),
    );
    loop.scale.set(1.25, 0.62, 0.42);
    loop.position.set(dir * 0.052, 0.008, -0.005);
    loop.rotation.z = dir * -0.26;
    backBow.add(loop);

    const tail = cast(
      new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.22, 0.008)), sashMat),
    );
    tail.position.set(dir * 0.028, -0.115, -0.012);
    tail.rotation.z = dir * 0.15;
    backBow.add(tail);
  }
  backBow.add(cast(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.022, 12, 10)), goldMat)));
  upperBody.add(backBow);

  // ---- OPTIONAL WORKSHOP APRON (tạp dề) for craftspeople ----
  if (hasApron) {
    const apronColor = characterId === 'tho_gom' ? '#6d5748' : '#3a2f28';
    const apronTexSet = createFabricTextures(apronColor, '#d9b98c', 'cotton_apron');
    trackTex(apronTexSet.map);
    trackTex(apronTexSet.bumpMap);
    const apronMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: apronTexSet.map,
        bumpMap: apronTexSet.bumpMap,
        bumpScale: 0.008,
        roughness: 0.88,
        side: THREE.DoubleSide,
      }),
    );

    const bib = cast(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.26, 0.014)), apronMat));
    bib.position.set(0, 0.17, 0.12);
    bib.rotation.x = -0.08;
    upperBody.add(bib);

    const apronSkirtGeo = trackGeo(
      new THREE.CylinderGeometry(0.145, 0.185, 0.44, 20, 1, true, -0.78, 1.56),
    );
    const apronSkirt = cast(new THREE.Mesh(apronSkirtGeo, apronMat));
    apronSkirt.scale.set(shoulderScaleX * 0.92, 1, 0.78);
    apronSkirt.position.set(0, -0.2, 0.018);
    upperBody.add(apronSkirt);

    // Front workshop pocket
    const pocket = cast(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.08, 0.016)), apronMat));
    pocket.position.set(0, -0.14, 0.142);
    upperBody.add(pocket);

    // Neck halter strap
    const halterCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.078, 0.29, 0.11),
      new THREE.Vector3(-0.068, 0.41, 0.03),
      new THREE.Vector3(0, 0.425, -0.068),
      new THREE.Vector3(0.068, 0.41, 0.03),
      new THREE.Vector3(0.078, 0.29, 0.11),
    ]);
    upperBody.add(
      cast(
        new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(halterCurve, 22, 0.009, 6, false)),
          apronMat,
        ),
      ),
    );
  }

  // ---- OPTIONAL CLASSIC SOUTHERN KHĂN RẰN SCARF ----
  if (hasKhanRan) {
    const scarfTex = trackTex(createKhanRanTexture());
    const scarfMat = trackMat(
      new THREE.MeshStandardMaterial({ map: scarfTex, roughness: 0.85, side: THREE.DoubleSide }),
    );
    const wrap = cast(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.095, 0.022, 10, 28)), scarfMat));
    wrap.rotation.x = Math.PI / 2 - 0.1;
    wrap.position.set(0, 0.4, 0.005);
    upperBody.add(wrap);

    for (const dir of [-1, 1]) {
      const drapeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(dir * 0.082, 0.39, 0.04),
        new THREE.Vector3(dir * 0.105, 0.24, 0.125),
        new THREE.Vector3(dir * 0.095, 0.05, 0.132),
      ]);
      const drape = cast(
        new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(drapeCurve, 16, 0.022, 8, false)),
          scarfMat,
        ),
      );
      drape.scale.set(1.25, 1, 0.38);
      upperBody.add(drape);
    }
  }

  // ---- ARTICULATED NATURAL HUMAN ARMS (shoulder, elbow bend, wrist, sculpted hand & fingers) ----
  const buildArm = (side: -1 | 1) => {
    const shoulderX = side * (isFeminine ? 0.195 : 0.218);
    const arm = new THREE.Group();
    arm.position.set(shoulderX, 0.345, -0.008);

    // Rounded deltoid shoulder cap
    const shoulder = cast(
      new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.056, 18, 14)), robeMat),
    );
    shoulder.scale.set(0.95, 1.05, 0.92);
    arm.add(shoulder);

    // Upper arm sleeve
    const upperSleeve = cast(
      new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.048, 0.044, 0.25, 18)), robeMat),
    );
    upperSleeve.position.set(side * 0.02, -0.125, 0.01);
    upperSleeve.rotation.z = side * 0.14;
    upperSleeve.rotation.x = -0.08;
    arm.add(upperSleeve);

    // Elbow pivot slightly bent forward naturally
    const elbow = new THREE.Group();
    elbow.position.set(side * 0.04, -0.245, 0.024);
    elbow.rotation.x = side === 1 ? -0.34 : -0.18;
    elbow.rotation.z = side * -0.08;
    arm.add(elbow);

    if (hasRolledSleeves) {
      // Rolled linen cuff ring + bare tanned artisan forearm
      const rolledCuff = cast(
        new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.044, 0.013, 10, 20)), robeLowerMat),
      );
      rolledCuff.rotation.x = Math.PI / 2;
      rolledCuff.position.set(0, -0.01, 0);
      elbow.add(rolledCuff);

      const bareForearm = cast(
        new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.027, 0.23, 16)), skinMat),
      );
      bareForearm.position.set(0, -0.12, 0);
      elbow.add(bareForearm);
    } else {
      // Full tailored sleeve + silk cuff
      const sleeve = cast(
        new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.043, 0.04, 0.22, 18)), robeMat),
      );
      sleeve.position.set(0, -0.11, 0);
      elbow.add(sleeve);

      const cuff = cast(
        new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.039, 0.009, 8, 20)), sashMat),
      );
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(0, -0.215, 0);
      elbow.add(cuff);
    }

    // Wrist & sculpted human hand (palm + thumb + 4 gently curled fingers)
    const handGroup = new THREE.Group();
    handGroup.position.set(0, -0.248, 0.006);
    handGroup.rotation.y = side * -0.25;
    elbow.add(handGroup);

    const palm = cast(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.048, 0.056, 0.024)), skinMat));
    palm.position.set(0, -0.02, 0);
    handGroup.add(palm);

    // Thumb angled gently inward
    const thumb = cast(
      new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.008, 0.028, 6, 8)), skinMat),
    );
    thumb.position.set(-side * 0.028, -0.018, 0.012);
    thumb.rotation.z = side * 0.55;
    thumb.rotation.x = -0.35;
    handGroup.add(thumb);

    // 4 tapered natural fingers
    for (let f = 0; f < 4; f++) {
      const fLen = f === 1 || f === 2 ? 0.038 : f === 0 ? 0.033 : 0.028;
      const finger = cast(
        new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.0065, fLen, 6, 8)), skinMat),
      );
      finger.position.set(-0.017 + f * 0.0115, -0.056 - fLen * 0.25, 0.008);
      finger.rotation.x = -0.28;
      handGroup.add(finger);
    }

    return arm;
  };
  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  upperBody.add(leftArm, rightArm);

  // ---- NECK & ANATOMICALLY SCULPTED REALISTIC HEAD ----
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.445, 0.006);
  upperBody.add(headGroup);

  const neck = cast(
    new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.046, 0.056, 0.115, 22)), skinMat),
  );
  neck.position.set(0, 0.035, -0.008);
  headGroup.add(neck);

  // Realistic vertex-sculpted head
  const head = cast(new THREE.Mesh(trackGeo(createSculptedHeadGeometry()), skinMat));
  head.position.set(0, 0.175, 0);
  headGroup.add(head);

  // Sculpted ears tucked naturally at temple level
  for (const sx of [-1, 1]) {
    const ear = cast(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.026, 16, 12)), skinMat));
    ear.scale.set(0.42, 1.18, 0.72);
    ear.position.set(sx * 0.098, 0.168, -0.012);
    ear.rotation.z = sx * -0.14;
    headGroup.add(ear);
  }

  // Sculpted realistic nose (bridge + soft rounded tip + nostrils)
  const noseBridge = cast(
    new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.009, 0.014, 0.042, 12)), skinMat),
  );
  noseBridge.position.set(0, 0.162, 0.106);
  noseBridge.rotation.x = -0.32;
  headGroup.add(noseBridge);

  const noseTip = cast(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.013, 14, 10)), skinMat));
  noseTip.scale.set(1.12, 0.78, 1.05);
  noseTip.position.set(0, 0.142, 0.116);
  headGroup.add(noseTip);

  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.008, 10, 8)), skinMat);
    wing.position.set(sx * 0.012, 0.138, 0.109);
    headGroup.add(wing);
  }

  // ---- REALISTIC EYES (textured sclera + radial dark-brown iris + eyelids + brows) ----
  const eyeTex = trackTex(createRealisticEyeTexture());
  const eyeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: eyeTex,
      roughness: 0.08,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    }),
  );
  const lashMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1a1412, roughness: 0.6 }),
  );
  const browMat = trackMat(
    new THREE.MeshStandardMaterial({ color: new THREE.Color(look.hair), roughness: 0.7 }),
  );

  for (const sx of [-1, 1]) {
    // Textured realistic eyeball oriented toward +Z
    const eyeball = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.019, 24, 18)), eyeMat);
    eyeball.position.set(sx * 0.036, 0.184, 0.089);
    eyeball.rotation.y = -Math.PI / 2; // center canvas iris straight forward (+Z)
    headGroup.add(eyeball);

    // Curved upper eyelid & crisp eyelash line
    const lidCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.019, 0.185, 0.098),
      new THREE.Vector3(sx * 0.036, 0.197, 0.106),
      new THREE.Vector3(sx * 0.055, 0.184, 0.095),
    ]);
    const upperLash = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(lidCurve, 12, 0.0034, 6, false)),
      lashMat,
    );
    headGroup.add(upperLash);

    // Subtle soft lower lid rim
    const lowerLid = new THREE.Mesh(
      trackGeo(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(sx * 0.022, 0.175, 0.097),
            new THREE.Vector3(sx * 0.036, 0.172, 0.104),
            new THREE.Vector3(sx * 0.052, 0.176, 0.095),
          ]),
          10,
          0.0022,
          6,
          false,
        ),
      ),
      skinMat,
    );
    headGroup.add(lowerLid);

    // Gracefully arched natural eyebrows
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.015, 0.214, 0.098),
      new THREE.Vector3(sx * 0.038, 0.221, 0.102),
      new THREE.Vector3(sx * 0.06, 0.212, 0.088),
    ]);
    const brow = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(browCurve, 12, 0.0038, 6, false)),
      browMat,
    );
    headGroup.add(brow);
  }

  // Sculpted natural lips (warm rose-terracotta upper & lower cushion)
  const lipColor = isFeminine ? 0xb85c5c : 0xa56156;
  const lipMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: lipColor,
      roughness: 0.38,
      clearcoat: isFeminine ? 0.3 : 0.1,
    }),
  );
  const upperLip = new THREE.Mesh(
    trackGeo(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.023, 0.109, 0.094),
          new THREE.Vector3(-0.008, 0.114, 0.104),
          new THREE.Vector3(0, 0.112, 0.106),
          new THREE.Vector3(0.008, 0.114, 0.104),
          new THREE.Vector3(0.023, 0.109, 0.094),
        ]),
        14,
        0.0052,
        8,
        false,
      ),
    ),
    lipMat,
  );
  headGroup.add(upperLip);

  const lowerLip = new THREE.Mesh(
    trackGeo(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.021, 0.106, 0.093),
          new THREE.Vector3(0, 0.101, 0.105),
          new THREE.Vector3(0.021, 0.106, 0.093),
        ]),
        12,
        0.0064,
        8,
        false,
      ),
    ),
    lipMat,
  );
  headGroup.add(lowerLip);

  // Subtle warm natural cheek blush (very soft opacity)
  const cheekMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xd97378,
      transparent: true,
      opacity: isFeminine ? 0.16 : 0.08,
      depthWrite: false,
    }),
  );
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.024, 16)), cheekMat);
    cheek.position.set(sx * 0.056, 0.148, 0.082);
    cheek.rotation.y = sx * 0.56;
    headGroup.add(cheek);
  }

  // ---- REALISTIC SCULPTED HAIR (cranium volume, parted bangs, rear nape drape) ----
  const scalp = cast(
    new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.118, 36, 26, 0, Math.PI * 2, 0, Math.PI * 0.58)),
      hairMat,
    ),
  );
  scalp.scale.set(0.88, 1.08, 1.02);
  scalp.position.set(0, 0.194, -0.014);
  scalp.rotation.x = -0.34;
  headGroup.add(scalp);

  const rearHair = cast(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.104, 24, 20)), hairMat));
  rearHair.scale.set(0.86, 1.08, 0.72);
  rearHair.position.set(0, 0.148, -0.068);
  headGroup.add(rearHair);

  // Softly parted temple hair framing the face
  for (const sx of [-1, 1]) {
    const lockCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.015, 0.278, 0.072),
      new THREE.Vector3(sx * 0.068, 0.245, 0.076),
      new THREE.Vector3(sx * 0.095, 0.175, 0.045),
    ]);
    headGroup.add(
      cast(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(lockCurve, 12, 0.015, 8, false)), hairMat)),
    );
  }

  // Longer feminine rear hair flow
  if (isFeminine && look.hat !== 'hair_bun') {
    const drape = cast(
      new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.088, 0.072, 0.22, 18)), hairMat),
    );
    drape.scale.set(1.02, 1, 0.45);
    drape.position.set(0, 0.04, -0.092);
    drape.rotation.x = 0.08;
    headGroup.add(drape);
  }

  // ---- REALISTIC SCALED TRADITIONAL HEADGEAR PER PROFESSION ----
  if (look.hat === 'non_la') {
    const nonTex = trackTex(createNonLaTexture());
    const hatMat = trackMat(
      new THREE.MeshStandardMaterial({ map: nonTex, roughness: 0.78, side: THREE.DoubleSide }),
    );
    const non = cast(new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.27, 0.155, 44, 1, true)), hatMat));
    non.position.set(0, 0.308, -0.008);
    non.rotation.x = -0.06;
    headGroup.add(non);
    const rim = cast(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.27, 0.006, 8, 44)), goldMat));
    rim.rotation.x = Math.PI / 2 - 0.06;
    rim.position.set(0, 0.23, -0.004);
    headGroup.add(rim);

    // Delicate red silk chin strap (quai nón) looping softly under chin
    const strapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.14, 0.235, 0.01),
      new THREE.Vector3(-0.085, 0.105, 0.055),
      new THREE.Vector3(0, 0.052, 0.065),
      new THREE.Vector3(0.085, 0.105, 0.055),
      new THREE.Vector3(0.14, 0.235, 0.01),
    ]);
    headGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(strapCurve, 24, 0.0048, 6, false)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xb81f38, roughness: 0.55 })),
      ),
    );
  } else if (look.hat === 'straw_hat') {
    const strawMat = trackMat(new THREE.MeshStandardMaterial({ color: look.hatColor, roughness: 0.84 }));
    const brim = cast(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.25, 0.016, 40)), strawMat));
    brim.position.set(0, 0.252, -0.004);
    headGroup.add(brim);
    const crown = cast(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.102, 0.118, 0.1, 32)), strawMat));
    crown.position.set(0, 0.302, -0.004);
    headGroup.add(crown);
    const band = cast(
      new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.119, 0.119, 0.022, 32)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0x2d6b1b, roughness: 0.65 })),
      ),
    );
    band.position.set(0, 0.268, -0.004);
    headGroup.add(band);
  } else if (look.hat === 'khan_dong') {
    const turbanMat = trackMat(new THREE.MeshStandardMaterial({ color: look.hatColor, roughness: 0.62 }));
    for (let i = 0; i < 3; i++) {
      const ring = cast(
        new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.108 - i * 0.005, 0.022, 12, 32)), turbanMat),
      );
      ring.rotation.x = Math.PI / 2 - 0.18;
      ring.position.set(0, 0.25 + i * 0.024, -0.008);
      headGroup.add(ring);
    }
    const trim = cast(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.112, 0.005, 8, 32)), goldMat));
    trim.rotation.x = Math.PI / 2 - 0.18;
    trim.position.set(0, 0.276, -0.008);
    headGroup.add(trim);
  } else if (look.hat === 'beret') {
    const beretMat = trackMat(new THREE.MeshStandardMaterial({ color: look.hatColor, roughness: 0.8 }));
    const beret = cast(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.132, 28, 18)), beretMat));
    beret.scale.set(1.06, 0.36, 1.06);
    beret.position.set(0.014, 0.292, -0.01);
    beret.rotation.z = -0.18;
    headGroup.add(beret);
    const pip = cast(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.012, 10, 10)), goldMat));
    pip.position.set(0.018, 0.34, -0.01);
    headGroup.add(pip);
  } else if (look.hat === 'hair_bun') {
    const bun = cast(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.062, 20, 16)), hairMat));
    bun.position.set(0, 0.242, -0.118);
    headGroup.add(bun);
    const pin = cast(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.0045, 0.0045, 0.18, 8)), goldMat));
    pin.rotation.z = Math.PI / 2 + 0.18;
    pin.position.set(0, 0.245, -0.128);
    headGroup.add(pin);
    const pearl = cast(
      new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.014, 12, 12)),
        trackMat(new THREE.MeshPhysicalMaterial({ color: 0xe6496e, clearcoat: 1.0 })),
      ),
    );
    pearl.position.set(0.09, 0.26, -0.128);
    headGroup.add(pearl);
  } else if (look.hat === 'headband' || look.hat === 'ribbon') {
    const bandMat = trackMat(new THREE.MeshStandardMaterial({ color: look.hatColor, roughness: 0.5 }));
    const band = cast(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.112, 0.012, 10, 32)), bandMat));
    band.rotation.x = Math.PI / 2 - 0.24;
    band.position.set(0, 0.244, -0.006);
    headGroup.add(band);
    if (look.hat === 'headband') {
      const jewel = cast(
        new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(0.013, 12, 12)),
          trackMat(new THREE.MeshPhysicalMaterial({ color: 0x2aa3ff, clearcoat: 1.0 })),
        ),
      );
      jewel.position.set(0, 0.268, 0.102);
      headGroup.add(jewel);
    } else {
      const bowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd12a2a, roughness: 0.5 }));
      for (const dir of [-1, 1]) {
        const ear = cast(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.026, 12, 10)), bowMat));
        ear.scale.set(1.2, 0.65, 0.45);
        ear.position.set(dir * 0.032, 0.228, -0.128);
        headGroup.add(ear);
      }
    }
  } else if (look.hat === 'cap') {
    const capMat = trackMat(new THREE.MeshStandardMaterial({ color: look.hatColor, roughness: 0.7 }));
    const dome = cast(
      new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.118, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52)),
        capMat,
      ),
    );
    dome.scale.set(0.92, 1.0, 1.02);
    dome.position.set(0, 0.23, -0.006);
    headGroup.add(dome);
    const visor = cast(
      new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.105, 0.115, 0.012, 24, 1, false, -0.85, 1.7)),
        goldMat,
      ),
    );
    visor.position.set(0, 0.232, 0.068);
    headGroup.add(visor);
  }

  return { root, upperBody, upperBodyBaseY, headGroup, leftArm, rightArm };
}
