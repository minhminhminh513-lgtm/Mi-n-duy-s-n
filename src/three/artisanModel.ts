import * as THREE from 'three';
import { getChibiLook } from '../components/ChibiPawn3D';
import { createNonLaTexture } from './artisanProps';
import {
  createBlushTexture,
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

const TWIN_BUN_ARTISANS = new Set(['tho_den_long', 'tho_theu']);

/**
 * Sculpts an adorable, plump-cheeked 5D stylized head geometry with a smooth
 * rounded forehead, soft full cheeks, delicate tiny chin, and full rear cranium
 * so characters read cute from every 360° angle.
 */
function createCuteHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.185, 32, 24);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x / 0.185;
    const ny = v.y / 0.185;
    const nz = v.z / 0.185;

    // Adorable slightly wide doll-oval head (~0.39m wide, ~0.35m tall, ~0.34m deep)
    let x = v.x * 1.08;
    let y = v.y * 0.96;
    let z = v.z * 0.92;

    // Full cute rounded cheeks on lower-front sides
    if (ny < 0.08 && ny > -0.68 && nz > -0.1) {
      const cheekW = Math.exp(-Math.pow((ny + 0.24) / 0.34, 2));
      const sideW = Math.pow(Math.abs(nx), 1.25);
      x *= 1 + 0.11 * cheekW * sideW;
      z += 0.012 * cheekW * Math.exp(-Math.pow((Math.abs(nx) - 0.56) / 0.32, 2));
    }

    // Smooth gentle taper at bottom chin tip
    if (ny < -0.58) {
      const t = Math.min(1, (-ny - 0.58) / 0.42);
      y += 0.012 * t * t;
      if (nz > 0) {
        z += 0.008 * Math.exp(-Math.pow(nx / 0.4, 2)) * t;
      }
    }

    // Slightly flatter sweet face front so big glossy eyes seat cleanly
    if (nz > 0.55 && ny > -0.25 && ny < 0.45) {
      z -= 0.01 * (nz - 0.55);
    }

    // Nice rounded back of head
    if (nz < 0) {
      z -= 0.014 * Math.abs(nz) * (1 - Math.abs(ny) * 0.4);
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Helper to place a cute plump satin ribbon bow (two rounded loops + center pearl + optional tails).
 */
function buildCuteBow(
  colorMat: THREE.Material,
  centerMat: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  scale = 1,
  withTails = false,
): THREE.Group {
  const bow = new THREE.Group();
  for (const dir of [-1, 1]) {
    const loop = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.036, 16, 12)), colorMat);
    loop.scale.set(1.28, 0.78, 0.48);
    loop.position.set(dir * 0.042, 0.005, 0);
    loop.rotation.z = dir * -0.22;
    loop.castShadow = true;
    bow.add(loop);

    if (withTails) {
      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(dir * 0.014, -0.012, -0.004),
        new THREE.Vector3(dir * 0.032, -0.088, -0.012),
        new THREE.Vector3(dir * 0.046, -0.155, -0.008),
      ]);
      const tail = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(tailCurve, 12, 0.014, 8, false)),
        colorMat,
      );
      tail.scale.set(1.15, 1, 0.4);
      tail.castShadow = true;
      bow.add(tail);
    }
  }
  const knot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.019, 14, 12)), centerMat);
  knot.scale.set(1, 0.95, 0.75);
  bow.add(knot);
  bow.scale.setScalar(scale);
  return bow;
}

/**
 * Helper to create a tiny cute 5-petal blossom hair/outfit accessory.
 */
function buildMiniFlower(
  petalMat: THREE.Material,
  centerMat: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  scale = 1,
): THREE.Group {
  const flower = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.018, 12, 10)), petalMat);
    petal.scale.set(1.2, 0.85, 0.45);
    petal.position.set(Math.cos(a) * 0.02, Math.sin(a) * 0.02, 0);
    petal.rotation.z = a;
    flower.add(petal);
  }
  const core = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.011, 10, 10)), centerMat);
  core.position.z = 0.006;
  flower.add(core);
  flower.scale.setScalar(scale);
  return flower;
}

/**
 * Builds a slim, graceful, super-cute 5D stylized Vietnamese craft artisan
 * (~1:3.8 collectible-doll proportion, total height ~1.36m) with luminous big
 * sparkling eyes, rosy gradient cheeks, silky multi-strand hair, adorable
 * layered outfits with satin bows & lotus trims, slender limbs, and glossy
 * rounded shoes flush at y = 0.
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
  const hasTwinBuns = TWIN_BUN_ARTISANS.has(characterId);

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

  // ---- COZY, MUTED 5D STYLIZED MATERIALS (fast MeshStandardMaterial for smooth FPS) ----
  const skinTex = trackTex(createSkinTexture(look.skin));
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: skinTex,
      roughness: 0.56,
      metalness: 0.0,
    }),
  );

  // Subtle muted harmony matching the calm heritage palette
  const topTint = `#${new THREE.Color(look.robeTop).getHexString()}`;
  const botTint = `#${new THREE.Color(look.robeBottom).getHexString()}`;

  const robeStyle = isFeminine
    ? 'silk_brocade'
    : hasApron
      ? 'indigo_dyed'
      : 'silk_brocade';
  const robeTexSet = createFabricTextures(topTint, look.sash, robeStyle);
  trackTex(robeTexSet.map);
  trackTex(robeTexSet.bumpMap);

  const robeMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: robeTexSet.map,
      bumpMap: robeTexSet.bumpMap,
      bumpScale: 0.005,
      roughness: 0.54,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
  );

  const lowerTexSet = createFabricTextures(botTint, look.sash, 'silk_brocade');
  trackTex(lowerTexSet.map);
  trackTex(lowerTexSet.bumpMap);
  const robeLowerMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: lowerTexSet.map,
      bumpMap: lowerTexSet.bumpMap,
      bumpScale: 0.005,
      roughness: 0.56,
      metalness: 0.05,
      side: THREE.DoubleSide,
    }),
  );

  // Soft warm ivory underskirt & tights/pants
  const creamSilkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xede4d8,
      roughness: 0.62,
      side: THREE.DoubleSide,
    }),
  );

  const pantsColor = isFeminine
    ? '#ebe2d6'
    : `#${new THREE.Color(look.robeBottom).lerp(new THREE.Color('#272b3d'), 0.6).getHexString()}`;
  const pantsTexSet = createFabricTextures(pantsColor, look.sash, 'linen_weave');
  trackTex(pantsTexSet.map);
  trackTex(pantsTexSet.bumpMap);
  const pantsMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: pantsTexSet.map,
      bumpMap: pantsTexSet.bumpMap,
      bumpScale: 0.003,
      roughness: 0.66,
    }),
  );

  const sashMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(look.sash),
      roughness: 0.42,
      metalness: 0.1,
    }),
  );

  const hairTexSet = createHairStrandTextures(look.hair);
  trackTex(hairTexSet.map);
  trackTex(hairTexSet.bumpMap);
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: hairTexSet.map,
      bumpMap: hairTexSet.bumpMap,
      bumpScale: 0.007,
      roughness: 0.4,
      metalness: 0.08,
    }),
  );

  // Muted matching glossy Mary-Jane / embroidered silk shoes
  const shoeColor = new THREE.Color(look.robeBottom).multiplyScalar(0.58);
  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: shoeColor,
      roughness: 0.28,
      metalness: 0.1,
    }),
  );
  const soleMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1a1520, roughness: 0.65 }),
  );
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9be75,
      roughness: 0.26,
      metalness: 0.85,
    }),
  );
  const pearlMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf0eae2,
      roughness: 0.22,
      metalness: 0.08,
    }),
  );

  // ---- SLIM, GRACEFUL LEGS & ADORABLE GLOSSY SHOES (flush at y = 0) ----
  for (const sx of [-0.072, 0.072]) {
    const footYaw = sx < 0 ? 0.12 : -0.12;
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(sx, 0, 0.015);
    shoeGroup.rotation.y = footYaw;

    // Flat rounded sole flush at y = 0
    const sole = cast(
      new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.044, 0.047, 0.022, 24)), soleMat),
    );
    sole.scale.set(0.9, 1, 1.52);
    sole.position.set(0, 0.011, 0.018);
    shoeGroup.add(sole);

    // Cute plump rounded Mary-Jane toe box
    const upperShoe = cast(
      new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.046, 22, 16)), shoeMat),
    );
    upperShoe.scale.set(0.88, 0.68, 1.48);
    upperShoe.position.set(0, 0.036, 0.022);
    shoeGroup.add(upperShoe);

    // Glossy strap & tiny golden button/heart pearl on shoe top
    const strap = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.036, 0.006, 8, 20, Math.PI)),
      goldMat,
    );
    strap.position.set(0, 0.044, 0.008);
    strap.rotation.y = Math.PI / 2;
    shoeGroup.add(strap);

    const button = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.009, 10, 10)), pearlMat);
    button.position.set(0, 0.068, 0.032);
    shoeGroup.add(button);

    // Cute white ruffled sock cuff peeking at ankle
    const sock = cast(
      new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.035, 0.011, 10, 22)), creamSilkMat),
    );
    sock.rotation.x = Math.PI / 2;
    sock.position.set(0, 0.072, -0.004);
    shoeGroup.add(sock);

    root.add(shoeGroup);

    // Slender dainty leg (gracefully tapered silhouette!)
    const legProfile = [
      new THREE.Vector2(0.032, 0.07), // slender ankle
      new THREE.Vector2(0.039, 0.16),
      new THREE.Vector2(0.049, 0.27), // soft calf curve
      new THREE.Vector2(0.045, 0.37), // dainty knee
      new THREE.Vector2(0.062, 0.49), // slim thigh
      new THREE.Vector2(0.068, 0.56), // hip join
    ];
    const leg = cast(
      new THREE.Mesh(trackGeo(new THREE.LatheGeometry(legProfile, 28)), pantsMat),
    );
    leg.position.set(sx, 0, 0);
    leg.scale.set(0.95, 1, 1.0);
    root.add(leg);
  }

  // Soft hip base connector
  const pelvis = cast(
    new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.112, 24, 18)), creamSilkMat),
  );
  pelvis.scale.set(1.18, 0.65, 0.85);
  pelvis.position.set(0, 0.555, 0);
  root.add(pelvis);

  // ---- SLIM, GRACEFUL UPPER BODY (anchored at cinched waist y = 0.58) ----
  const upperBodyBaseY = 0.58;
  const upperBody = new THREE.Group();
  upperBody.position.set(0, upperBodyBaseY, 0);
  root.add(upperBody);

  // Delicate slim hourglass torso (petite waist, graceful shoulders)
  const shoulderScaleX = isFeminine ? 1.04 : 1.12;
  const chestProfile = [
    new THREE.Vector2(0.088, -0.02), // slim cinched waist
    new THREE.Vector2(0.095, 0.06),
    new THREE.Vector2(0.112, 0.15), // gentle ribcage/chest
    new THREE.Vector2(0.118, 0.23),
    new THREE.Vector2(0.106, 0.305), // petite sloped shoulders
    new THREE.Vector2(0.056, 0.345), // slender collar base
  ];
  const torso = cast(
    new THREE.Mesh(trackGeo(new THREE.LatheGeometry(chestProfile, 40)), robeMat),
  );
  torso.scale.set(shoulderScaleX, 1, 0.78);
  upperBody.add(torso);

  // Cute layered white silk ruffled petticoat/underskirt peeking gently below tunic
  const petticoatProfile = [
    new THREE.Vector2(0.098, 0.0),
    new THREE.Vector2(0.165, -0.11),
    new THREE.Vector2(0.228, -0.24),
    new THREE.Vector2(0.248, -0.3),
  ];
  const petticoat = cast(
    new THREE.Mesh(trackGeo(new THREE.LatheGeometry(petticoatProfile, 36)), creamSilkMat),
  );
  petticoat.scale.set(1.04, 1, 0.88);
  petticoat.position.set(0, 0.008, 0);
  upperBody.add(petticoat);

  // Adorable flared A-line Vietnamese tunic flaps (front + back with side slits)
  const flapSpan = isFeminine ? 0.285 : 0.245;
  const makeTunicFlap = (isFront: boolean) => {
    const dir = isFront ? 1 : -1;
    const flapGroup = new THREE.Group();
    const angleStart = isFront ? -Math.PI * 0.42 : Math.PI * 0.58;
    const angleLen = Math.PI * 0.84;
    const flapProfile = [
      new THREE.Vector2(0.096, 0.0),
      new THREE.Vector2(0.155, -0.09),
      new THREE.Vector2(0.215, -flapSpan * 0.65),
      new THREE.Vector2(0.252, -flapSpan),
    ];
    const flapGeo = trackGeo(
      new THREE.LatheGeometry(flapProfile, 28, angleStart, angleLen),
    );
    const flap = cast(new THREE.Mesh(flapGeo, robeLowerMat));
    flap.scale.set(1.04, 1, 0.88);
    flap.position.set(0, 0.02, dir * 0.006);
    flapGroup.add(flap);

    // Golden pearl-piped curved bottom hem
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const a = angleStart + (i / 20) * angleLen;
      pts.push(
        new THREE.Vector3(
          Math.sin(a) * 0.252 * 1.04,
          -flapSpan + 0.02,
          Math.cos(a) * 0.252 * 0.88 + dir * 0.006,
        ),
      );
    }
    const trim = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0085, 8, false)),
      goldMat,
    );
    flapGroup.add(trim);
    return flapGroup;
  };
  upperBody.add(makeTunicFlap(true), makeTunicFlap(false));

  // Sweet petite ruffled collar with pearl beads & gold edge
  const collar = cast(
    new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.058, 0.064, 0.036, 32, 1, true)),
      sashMat,
    ),
  );
  collar.position.set(0, 0.348, 0.004);
  upperBody.add(collar);

  const collarRim = cast(
    new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.058, 0.0065, 10, 32)), goldMat),
  );
  collarRim.rotation.x = Math.PI / 2;
  collarRim.position.set(0, 0.366, 0.004);
  upperBody.add(collarRim);

  // Cute diagonal traditional placket trim + glossy pearl buttons
  const placketCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.015, 0.335, 0.072),
    new THREE.Vector3(0.068, 0.255, 0.092),
    new THREE.Vector3(0.088, 0.155, 0.086),
    new THREE.Vector3(0.082, 0.05, 0.078),
  ]);
  upperBody.add(
    new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(placketCurve, 20, 0.006, 8, false)),
      goldMat,
    ),
  );
  for (const t of [0.12, 0.42, 0.72]) {
    const bp = placketCurve.getPoint(t);
    const pearlBtn = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.0095, 12, 10)), pearlMat);
    pearlBtn.position.copy(bp).add(new THREE.Vector3(0, 0, 0.007));
    upperBody.add(pearlBtn);
  }

  // Glossy cinched waist ribbon sash + plump front clasp + adorable big back bow
  const sashBand = cast(
    new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.098, 0.02, 14, 40)), sashMat),
  );
  sashBand.rotation.x = Math.PI / 2;
  sashBand.scale.set(shoulderScaleX * 0.98, 0.84, 1);
  sashBand.position.set(0, 0.016, 0);
  upperBody.add(sashBand);

  // Tiny cute flower/lotus brooch on the front waist!
  const frontFlower = buildMiniFlower(pearlMat, goldMat, trackGeo, 0.78);
  frontFlower.position.set(0, 0.02, 0.094);
  upperBody.add(frontFlower);

  // Big dreamy plump satin bow tied in the back with flowing tails!
  const backBow = buildCuteBow(sashMat, goldMat, trackGeo, 1.35, true);
  backBow.position.set(0, 0.018, -0.098);
  upperBody.add(backBow);

  // ---- ADORABLE ROUNDED WORKSHOP APRON (for craft artisans) ----
  if (hasApron) {
    const apronTint = characterId === 'tho_gom' ? '#ebe0d1' : '#ebe0e2';
    const apronTexSet = createFabricTextures(apronTint, look.robeTop, 'cotton_apron');
    trackTex(apronTexSet.map);
    trackTex(apronTexSet.bumpMap);
    const apronMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: apronTexSet.map,
        bumpMap: apronTexSet.bumpMap,
        bumpScale: 0.004,
        roughness: 0.72,
        side: THREE.DoubleSide,
      }),
    );

    // Cute rounded heart-style bib
    const bibShape = new THREE.Shape();
    bibShape.moveTo(-0.072, 0);
    bibShape.lineTo(0.072, 0);
    bibShape.quadraticCurveTo(0.076, 0.14, 0.056, 0.18);
    bibShape.quadraticCurveTo(0.028, 0.195, 0, 0.172);
    bibShape.quadraticCurveTo(-0.028, 0.195, -0.056, 0.18);
    bibShape.quadraticCurveTo(-0.076, 0.14, -0.072, 0);
    const bibGeo = trackGeo(
      new THREE.ExtrudeGeometry(bibShape, {
        depth: 0.012,
        bevelEnabled: true,
        bevelSize: 0.005,
        bevelThickness: 0.005,
        bevelSegments: 2,
      }),
    );
    const bib = cast(new THREE.Mesh(bibGeo, apronMat));
    bib.position.set(0, 0.02, 0.088);
    bib.rotation.x = -0.1;
    upperBody.add(bib);

    // Flared cute half-apron skirt
    const apronSkirtGeo = trackGeo(
      new THREE.CylinderGeometry(0.106, 0.215, 0.22, 24, 1, true, -0.82, 1.64),
    );
    const apronSkirt = cast(new THREE.Mesh(apronSkirtGeo, apronMat));
    apronSkirt.scale.set(1.06, 1, 0.9);
    apronSkirt.position.set(0, -0.095, 0.016);
    upperBody.add(apronSkirt);

    // Cute rounded front pocket with accent flower button
    const pocket = cast(
      new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.042, 16, 12)), apronMat),
    );
    pocket.scale.set(1.35, 0.92, 0.35);
    pocket.position.set(0, -0.09, 0.168);
    upperBody.add(pocket);

    const pocketBtn = buildMiniFlower(robeMat, goldMat, trackGeo, 0.45);
    pocketBtn.position.set(0, -0.085, 0.184);
    upperBody.add(pocketBtn);

    // Soft shoulder straps curving smoothly
    for (const sx of [-1, 1]) {
      const strapCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 0.056, 0.19, 0.088),
        new THREE.Vector3(sx * 0.068, 0.32, 0.025),
        new THREE.Vector3(sx * 0.052, 0.315, -0.058),
      ]);
      upperBody.add(
        cast(
          new THREE.Mesh(
            trackGeo(new THREE.TubeGeometry(strapCurve, 16, 0.0085, 8, false)),
            apronMat,
          ),
        ),
      );
    }
  }

  // ---- OPTIONAL CUTE SOUTHERN KHĂN RẰN SCARF (with plump pom-fringe ends) ----
  if (hasKhanRan) {
    const scarfTex = trackTex(createKhanRanTexture());
    const scarfMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: scarfTex,
        roughness: 0.72,
        side: THREE.DoubleSide,
      }),
    );
    const wrap = cast(
      new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.072, 0.02, 12, 32)), scarfMat),
    );
    wrap.rotation.x = Math.PI / 2 - 0.12;
    wrap.position.set(0, 0.328, 0.004);
    upperBody.add(wrap);

    for (const dir of [-1, 1]) {
      const drapeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(dir * 0.064, 0.315, 0.044),
        new THREE.Vector3(dir * 0.088, 0.21, 0.105),
        new THREE.Vector3(dir * 0.082, 0.095, 0.108),
      ]);
      const drape = cast(
        new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(drapeCurve, 14, 0.017, 8, false)),
          scarfMat,
        ),
      );
      drape.scale.set(1.22, 1, 0.42);
      upperBody.add(drape);
    }
  }

  // ---- SLENDER CUTE ARMS (rounded puff/bell sleeves + smooth dainty hands) ----
  const buildArm = (side: -1 | 1) => {
    const shoulderX = side * (isFeminine ? 0.132 : 0.144);
    const arm = new THREE.Group();
    arm.position.set(shoulderX, 0.285, -0.004);

    // Cute softly puffed rounded shoulder cap
    const shoulder = cast(
      new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 18, 16)), robeMat),
    );
    shoulder.scale.set(1.06, 1.04, 1.0);
    arm.add(shoulder);

    // Slender upper sleeve
    const upperSleeve = cast(
      new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.031, 0.15, 20)), robeMat),
    );
    upperSleeve.position.set(side * 0.018, -0.075, 0.006);
    upperSleeve.rotation.z = side * 0.24;
    upperSleeve.rotation.x = -0.08;
    arm.add(upperSleeve);

    // Cute elbow pivot angled softly forward
    const elbow = new THREE.Group();
    elbow.position.set(side * 0.036, -0.145, 0.016);
    elbow.rotation.x = side === 1 ? -0.38 : -0.22;
    elbow.rotation.z = side * -0.08;
    arm.add(elbow);

    if (hasRolledSleeves) {
      const rolledCuff = cast(
        new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.032, 0.011, 10, 22)), creamSilkMat),
      );
      rolledCuff.rotation.x = Math.PI / 2;
      elbow.add(rolledCuff);

      const bareForearm = cast(
        new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.022, 0.11, 8, 14)), skinMat),
      );
      bareForearm.position.set(0, -0.068, 0);
      elbow.add(bareForearm);
    } else {
      // Adorable lightly flared bell sleeve with satin & gold cuff trim!
      const bellSleeve = cast(
        new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.046, 0.14, 22)), robeMat),
      );
      bellSleeve.position.set(0, -0.068, 0);
      elbow.add(bellSleeve);

      const cuffTrim = cast(
        new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.045, 0.0075, 8, 24)), sashMat),
      );
      cuffTrim.rotation.x = Math.PI / 2;
      cuffTrim.position.set(0, -0.135, 0);
      elbow.add(cuffTrim);
    }

    // Dainty cute rounded hand (plump smooth palm + adorable little thumb)
    const handGroup = new THREE.Group();
    handGroup.position.set(0, -0.152, 0.006);
    elbow.add(handGroup);

    const palm = cast(
      new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.027, 18, 14)), skinMat),
    );
    palm.scale.set(0.95, 1.08, 0.85);
    handGroup.add(palm);

    const thumb = cast(
      new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.0075, 0.016, 6, 8)), skinMat),
    );
    thumb.position.set(-side * 0.022, 0.004, 0.012);
    thumb.rotation.z = side * 0.6;
    thumb.rotation.x = -0.25;
    handGroup.add(thumb);

    return arm;
  };
  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  upperBody.add(leftArm, rightArm);

  // ---- SLIM NECK & ADORABLE 5D CUTE HEAD ----
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.36, 0.006);
  upperBody.add(headGroup);

  const neck = cast(
    new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.044, 0.068, 22)), skinMat),
  );
  neck.position.set(0, 0.02, -0.004);
  headGroup.add(neck);

  const head = cast(new THREE.Mesh(trackGeo(createCuteHeadGeometry()), skinMat));
  head.position.set(0, 0.21, 0);
  headGroup.add(head);

    // Cute tiny rounded ears
  for (const sx of [-1, 1]) {
    const ear = cast(
      new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.036, 14, 12)), skinMat),
    );
    ear.scale.set(0.45, 0.92, 0.68);
    ear.position.set(sx * 0.194, 0.185, -0.012);
    ear.rotation.z = sx * -0.15;
    headGroup.add(ear);

    // Subtle tiny pearl earring for feminine artisans!
    if (isFeminine) {
      const earring = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.011, 10, 10)), pearlMat);
      earring.position.set(sx * 0.204, 0.146, -0.004);
      headGroup.add(earring);
    }
  }

  // ---- HUGE LUMINOUS 5D SPARKLING EYES ----
  const irisHex = isFeminine
    ? new THREE.Color(look.robeTop).lerp(new THREE.Color('#3b1e16'), 0.62).getHexString()
    : '4a2618';
  const eyeTex = trackTex(createRealisticEyeTexture(`#${irisHex}`));
  const eyeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: eyeTex,
      roughness: 0.04,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      reflectivity: 1.0,
    }),
  );
  const lashMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1a1118, roughness: 0.45 }),
  );
  const browMat = trackMat(
    new THREE.MeshStandardMaterial({ color: new THREE.Color(look.hair), roughness: 0.55 }),
  );

  for (const sx of [-1, 1]) {
    // Big glossy glass-doll eye
    const eyeball = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.052, 30, 24)), eyeMat);
    eyeball.scale.set(0.96, 1.06, 0.58);
    eyeball.position.set(sx * 0.072, 0.205, 0.132);
    eyeball.rotation.y = -Math.PI / 2 + sx * -0.18;
    headGroup.add(eyeball);

    // Thick dreamy upper curved eyelash wing
    const lashCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.03, 0.222, 0.156),
      new THREE.Vector3(sx * 0.072, 0.252, 0.158),
      new THREE.Vector3(sx * 0.114, 0.226, 0.138),
      new THREE.Vector3(sx * 0.128, 0.236, 0.128),
    ]);
    const lash = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(lashCurve, 16, 0.0068, 8, false)),
      lashMat,
    );
    headGroup.add(lash);

    // Cute soft petite eyebrows gently raised above the big eyes
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.036, 0.285, 0.144),
      new THREE.Vector3(sx * 0.074, 0.296, 0.142),
      new THREE.Vector3(sx * 0.11, 0.282, 0.12),
    ]);
    const brow = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(browCurve, 12, 0.0046, 8, false)),
      browMat,
    );
    headGroup.add(brow);
  }

  // ---- ADORABLE TINY BUTTON NOSE ----
  const nose = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.012, 14, 12)), skinMat);
  nose.scale.set(1.08, 0.85, 0.85);
  nose.position.set(0, 0.158, 0.168);
  headGroup.add(nose);

  // ---- SWEET HAPPY SMILING MOUTH (muted rose-coral curve) ----
  const lipMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: isFeminine ? 0xc96b7e : 0xb86d6d,
      roughness: 0.28,
      clearcoat: 0.55,
      clearcoatRoughness: 0.14,
    }),
  );
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.026, 0.124, 0.154),
    new THREE.Vector3(-0.012, 0.112, 0.163),
    new THREE.Vector3(0, 0.11, 0.165),
    new THREE.Vector3(0.012, 0.112, 0.163),
    new THREE.Vector3(0.026, 0.124, 0.154),
  ]);
  const smile = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(smileCurve, 14, 0.0058, 8, false)),
    lipMat,
  );
  headGroup.add(smile);

  // ---- SOFT GRADIENT ROSY CHEEK BLUSH (gentle muted warmth) ----
  const blushTex = trackTex(createBlushTexture('#d48294'));
  const blushMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: blushTex,
      transparent: true,
      opacity: isFeminine ? 0.44 : 0.26,
      depthWrite: false,
    }),
  );
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.088, 0.056)), blushMat);
    cheek.position.set(sx * 0.112, 0.145, 0.132);
    cheek.rotation.y = sx * 0.62;
    cheek.rotation.x = 0.06;
    headGroup.add(cheek);
  }

  // ---- LUSH 5D MULTI-STRAND SCULPTED HAIR (glossy crown + fluffy bangs + cheek locks) ----
  const scalp = cast(
    new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.205, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      hairMat,
    ),
  );
  scalp.scale.set(1.06, 1.0, 0.99);
  scalp.position.set(0, 0.228, -0.012);
  scalp.rotation.x = -0.3;
  headGroup.add(scalp);

  // Fluffy rounded rear cranium volume
  const rearHair = cast(
    new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.188, 22, 16)), hairMat),
  );
  rearHair.scale.set(1.06, 0.98, 0.8);
  rearHair.position.set(0, 0.19, -0.072);
  headGroup.add(rearHair);

  // 5 adorable sculpted swept forehead bangs
  const bangConfigs = [
    { x0: -0.08, x1: -0.105, y1: 0.245, r: 0.025 },
    { x0: -0.04, x1: -0.048, y1: 0.268, r: 0.024 },
    { x0: 0.0, x1: -0.004, y1: 0.272, r: 0.024 },
    { x0: 0.042, x1: 0.046, y1: 0.266, r: 0.024 },
    { x0: 0.082, x1: 0.108, y1: 0.246, r: 0.025 },
  ];
  for (const b of bangConfigs) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(b.x0 * 0.65, 0.375, 0.055),
      new THREE.Vector3(b.x0, 0.325, 0.145),
      new THREE.Vector3(b.x1, b.y1, 0.168),
    ]);
    headGroup.add(
      cast(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 12, b.r, 8, false)), hairMat)),
    );
  }

  // Bouncy cheek-framing side locks curving softly inward
  for (const sx of [-1, 1]) {
    const sideLock = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.145, 0.31, 0.095),
      new THREE.Vector3(sx * 0.188, 0.195, 0.108),
      new THREE.Vector3(sx * 0.165, 0.078, 0.105),
    ]);
    headGroup.add(
      cast(
        new THREE.Mesh(trackGeo(new THREE.TubeGeometry(sideLock, 14, 0.027, 10, false)), hairMat),
      ),
    );
  }

  // Extra adorable hair silhouette: flowing curved long hair or cute twin buns!
  if (hasTwinBuns) {
    for (const sx of [-1, 1]) {
      const bun = cast(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.082, 22, 18)), hairMat));
      bun.position.set(sx * 0.185, 0.335, -0.058);
      headGroup.add(bun);

      const bunRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.068, 0.012, 8, 22)),
        sashMat,
      );
      bunRing.position.set(sx * 0.168, 0.312, -0.045);
      bunRing.rotation.y = sx * 0.65;
      bunRing.rotation.x = 0.28;
      headGroup.add(bunRing);

      const flw = buildMiniFlower(sashMat, pearlMat, trackGeo, 0.72);
      flw.position.set(sx * 0.205, 0.355, 0.008);
      flw.rotation.y = sx * 0.7;
      headGroup.add(flw);
    }
  } else if (isFeminine && look.hat !== 'hair_bun') {
    const backBob = cast(
      new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.175, 24, 20)), hairMat),
    );
    backBob.scale.set(1.12, 1.05, 0.56);
    backBob.position.set(0, 0.085, -0.132);
    headGroup.add(backBob);
  }

  // ---- ADORABLE HEADGEAR & ACCESSORIES ----
  if (look.hat === 'non_la') {
    const nonTex = trackTex(createNonLaTexture());
    const hatMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: nonTex,
        roughness: 0.68,
        side: THREE.DoubleSide,
      }),
    );
    const non = cast(
      new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 0.175, 32, 1, true)), hatMat),
    );
    non.position.set(0, 0.425, -0.01);
    non.rotation.x = -0.14;
    headGroup.add(non);
    const rim = cast(
      new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.32, 0.0085, 8, 32)), goldMat),
    );
    rim.rotation.x = Math.PI / 2 - 0.14;
    rim.position.set(0, 0.338, -0.002);
    headGroup.add(rim);

    const hatFlower = buildMiniFlower(pearlMat, goldMat, trackGeo, 0.9);
    hatFlower.position.set(0.155, 0.365, 0.125);
    hatFlower.rotation.y = 0.65;
    headGroup.add(hatFlower);

    const strapMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb8586b, roughness: 0.52 }),
    );
    const strapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.185, 0.31, 0.01),
      new THREE.Vector3(-0.145, 0.12, 0.068),
      new THREE.Vector3(0, 0.048, 0.095),
      new THREE.Vector3(0.145, 0.12, 0.068),
      new THREE.Vector3(0.185, 0.31, 0.01),
    ]);
    headGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(strapCurve, 18, 0.0065, 6, false)),
        strapMat,
      ),
    );
  } else if (look.hat === 'straw_hat') {
    const strawMat = trackMat(
      new THREE.MeshStandardMaterial({ color: look.hatColor, roughness: 0.72 }),
    );
    const brim = cast(
      new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.31, 0.325, 0.02, 28)), strawMat),
    );
    brim.position.set(0, 0.345, -0.01);
    brim.rotation.x = -0.1;
    headGroup.add(brim);
    const crown = cast(
      new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.165, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.55)), strawMat),
    );
    crown.position.set(0, 0.355, -0.01);
    crown.rotation.x = -0.1;
    headGroup.add(crown);
    const band = cast(
      new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.164, 0.016, 8, 24)), sashMat),
    );
    band.rotation.x = Math.PI / 2 - 0.1;
    band.position.set(0, 0.365, -0.01);
    headGroup.add(band);
    const daisy = buildMiniFlower(pearlMat, goldMat, trackGeo, 1.0);
    daisy.position.set(0.155, 0.382, 0.088);
    daisy.rotation.y = 0.72;
    headGroup.add(daisy);
  } else if (look.hat === 'khan_dong') {
    const turbanMat = trackMat(
      new THREE.MeshStandardMaterial({ color: look.hatColor, roughness: 0.58 }),
    );
    for (let i = 0; i < 3; i++) {
      const ring = cast(
        new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(0.185 - i * 0.012, 0.032, 10, 24)),
          turbanMat,
        ),
      );
      ring.rotation.x = Math.PI / 2 - 0.22;
      ring.position.set(0, 0.34 + i * 0.032, -0.015);
      headGroup.add(ring);
    }
    const gem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.024, 0)), goldMat);
    gem.position.set(0, 0.39, 0.162);
    headGroup.add(gem);
  } else if (look.hat === 'beret') {
    const beretMat = trackMat(
      new THREE.MeshStandardMaterial({ color: look.hatColor, roughness: 0.68 }),
    );
    const beret = cast(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.215, 22, 14)), beretMat));
    beret.scale.set(1.06, 0.4, 1.06);
    beret.position.set(0.025, 0.395, -0.015);
    beret.rotation.z = -0.22;
    headGroup.add(beret);
    const pom = cast(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 10, 8)), goldMat));
    pom.position.set(0.038, 0.48, -0.015);
    headGroup.add(pom);
  } else if (look.hat === 'hair_bun') {
    const bun = cast(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.095, 18, 14)), hairMat));
    bun.position.set(0, 0.395, -0.085);
    headGroup.add(bun);

    const pin = cast(
      new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.25, 8)), goldMat),
    );
    pin.rotation.z = Math.PI / 2 + 0.24;
    pin.position.set(0, 0.4, -0.085);
    headGroup.add(pin);

    const lotusPearl = buildMiniFlower(
      trackMat(new THREE.MeshStandardMaterial({ color: 0xc27088, roughness: 0.34 })),
      goldMat,
      trackGeo,
      0.95,
    );
    lotusPearl.position.set(0.115, 0.428, -0.068);
    lotusPearl.rotation.y = 0.28;
    headGroup.add(lotusPearl);
  } else if (look.hat === 'headband' || look.hat === 'ribbon') {
    const bandMat = trackMat(
      new THREE.MeshStandardMaterial({ color: look.hatColor, roughness: 0.46 }),
    );
    const band = cast(
      new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.188, 0.018, 10, 26)), bandMat),
    );
    band.rotation.x = Math.PI / 2 - 0.26;
    band.position.set(0, 0.34, -0.01);
    headGroup.add(band);

    if (look.hat === 'headband') {
      const jewel = new THREE.Mesh(
        trackGeo(new THREE.OctahedronGeometry(0.025, 0)),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x6ea4c4,
            roughness: 0.22,
            metalness: 0.35,
          }),
        ),
      );
      jewel.position.set(0, 0.382, 0.165);
      headGroup.add(jewel);
    } else if (!hasTwinBuns) {
      const topBow = buildCuteBow(bandMat, pearlMat, trackGeo, 1.35, false);
      topBow.position.set(0.095, 0.398, 0.085);
      topBow.rotation.z = -0.34;
      topBow.rotation.y = 0.38;
      headGroup.add(topBow);
    }
  } else if (look.hat === 'cap') {
    const capMat = trackMat(
      new THREE.MeshStandardMaterial({ color: look.hatColor, roughness: 0.62 }),
    );
    const dome = cast(
      new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.205, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.52)),
        capMat,
      ),
    );
    dome.scale.set(1.02, 0.94, 1.04);
    dome.position.set(0, 0.315, -0.01);
    headGroup.add(dome);
    const visor = cast(
      new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.188, 0.202, 0.016, 20, 1, false, -0.9, 1.8)),
        goldMat,
      ),
    );
    visor.position.set(0, 0.318, 0.095);
    visor.rotation.x = 0.14;
    headGroup.add(visor);
    const capBtn = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.022, 10, 8)), goldMat);
    capBtn.position.set(0, 0.51, -0.01);
    headGroup.add(capBtn);
  }

  return { root, upperBody, upperBodyBaseY, headGroup, leftArm, rightArm };
}
