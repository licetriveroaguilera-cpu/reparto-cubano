import * as THREE from 'three';
import { BALANCE } from '../data/balance';
import { ARCH_PALETTES, getProvinceArchStyle } from '../data/rpContent';
import { VehicleId } from '../data/expansionContent';
import { BarrioTextures } from './textures';
import { buildProvinceLandmarks, buildVenues } from './provinceLandmarks';
import { CityExpansionRefs, buildCityExpansion } from './cityExpansion';

export interface PlayerAppearance {
  skin_hex: number;
  shirt_hex: number;
  pants_hex: number;
  hat_hex: number | null;
}

export interface PlayerRig {
  root: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  body: THREE.Group;
  lampBulbMat: THREE.MeshStandardMaterial;
  lampLight: THREE.PointLight;
  walkPhase: number;
}

export interface BarrioWorld {
  sceneGroup: THREE.Group;
  player: PlayerRig;
  streetLampBulbs: THREE.MeshStandardMaterial[];
  streetLights: THREE.PointLight[];
  windowGlowMats: THREE.MeshStandardMaterial[];
  cartBulbMat: THREE.MeshStandardMaterial;
  cartLight: THREE.PointLight;
  bodegaBulbMat: THREE.MeshStandardMaterial;
  bodegaLight: THREE.PointLight;
  palmCrowns: THREE.Group[];
  interactBeaconCart: THREE.Mesh;
  interactBeaconBodega: THREE.Mesh;
  interactBeaconPlot: THREE.Mesh;
  busGroup: THREE.Group;
  expansion: CityExpansionRefs;
  setEcoflowVisible: (visible: boolean) => void;
  setCartVisible: (visible: boolean) => void;
  setActiveVehicle: (vehicleId: VehicleId) => void;
  applyProvinceArchitecture: (provinceId: string) => void;
  applyPlayerAppearance: (appearance: PlayerAppearance) => void;
  createNpcMesh: (paletteIdx: number) => {
    root: THREE.Group;
    leftLeg: THREE.Group;
    rightLeg: THREE.Group;
    leftArm: THREE.Group;
    rightArm: THREE.Group;
  };
}

function addContactShadow(parent: THREE.Object3D, shadowTex: THREE.CanvasTexture, w: number, d: number, y = 0.03): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  parent.add(m);
  return m;
}

/**
 * Low-poly composite Cuban Royal Palm (Roystonea regia).
 */
function buildRoyalPalm(scale = 1): { trunk: THREE.Group; crown: THREE.Group } {
  const root = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x9b9282, roughness: 0.92 });
  const crownShaftMat = new THREE.MeshStandardMaterial({ color: 0x3f7332, roughness: 0.65 });
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x4b7d39, roughness: 0.72 });

  const h1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 2.8, 7), trunkMat);
  h1.position.y = 1.4;
  h1.castShadow = true;
  const h2 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 2.6, 7), trunkMat);
  h2.position.set(0.08, 4.0, 0.04);
  h2.rotation.z = -0.04;
  h2.castShadow = true;
  const h3 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.0, 7), trunkMat);
  h3.position.set(0.16, 6.2, 0.08);
  h3.castShadow = true;
  root.add(h1, h2, h3);

  const crown = new THREE.Group();
  crown.position.set(0.18, 7.25, 0.1);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 1.45, 7), crownShaftMat);
  shaft.position.y = 0.6;
  crown.add(shaft);

  // 7 arched fronds
  for (let i = 0; i < 7; i++) {
    const frondPivot = new THREE.Group();
    frondPivot.position.y = 1.25;
    frondPivot.rotation.y = (i / 7) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 2.85), frondMat);
    leaf.position.set(0, 0.1, 1.35);
    leaf.rotation.x = 0.28 + (i % 2) * 0.18;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.1, 4), frondMat);
    tip.rotation.x = Math.PI * 0.68;
    tip.position.set(0, -0.58, 3.0);
    frondPivot.add(leaf, tip);
    crown.add(frondPivot);
  }

  root.add(crown);
  root.scale.setScalar(scale);
  return { trunk: root, crown };
}

/**
 * Low-poly composite Cuban streetlamp with overhead catenary cable anchor.
 */
function buildStreetLamp(
  bulbsOut: THREE.MeshStandardMaterial[],
  lightsOut: THREE.PointLight[],
  hasLight: boolean
): THREE.Group {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x3b4248, roughness: 0.45, metalness: 0.72 });
  const concreteBaseMat = new THREE.MeshStandardMaterial({ color: 0x8a877f, roughness: 0.92 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff4d0,
    emissive: 0xffc864,
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });
  bulbsOut.push(bulbMat);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.55, 6), concreteBaseMat);
  base.position.y = 0.275;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 6.2, 6), poleMat);
  pole.position.y = 3.6;
  pole.castShadow = true;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 1.45), poleMat);
  arm.position.set(0, 6.55, 0.68);
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 6), poleMat);
  hood.position.set(0, 6.42, 1.32);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), bulbMat);
  bulb.position.set(0, 6.26, 1.32);

  g.add(base, pole, arm, hood, bulb);

  if (hasLight) {
    const pt = new THREE.PointLight(0xffcb72, 14, 18, 1.5);
    pt.position.set(0, 6.0, 1.32);
    g.add(pt);
    lightsOut.push(pt);
  }
  return g;
}

/**
 * Composite 1950s classic Cuban Almendrón car (parked street landmark).
 */
function buildAlmendron(shadowTex: THREE.CanvasTexture): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2b8b91, roughness: 0.28, metalness: 0.45 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xf4ecdc, roughness: 0.34, metalness: 0.2 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdce1e4, roughness: 0.15, metalness: 0.92 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x222325, roughness: 0.92 });
  const whitewallMat = new THREE.MeshStandardMaterial({ color: 0xeee8dc, roughness: 0.78 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x628ea0, roughness: 0.12, metalness: 0.55 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xc93b2e, emissive: 0x701610, emissiveIntensity: 0.3, roughness: 0.3 });

  // Lower chassis
  const hull = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.72, 1.85), bodyMat);
  hull.position.y = 0.74;
  hull.castShadow = true;
  // Cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.68, 1.66), glassMat);
  cabin.position.set(-0.15, 1.38, 0);
  cabin.castShadow = true;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.18, 1.72), roofMat);
  roof.position.set(-0.15, 1.76, 0);
  roof.castShadow = true;
  // Hood & chrome bumpers
  const hoodTrim = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 1.94), chromeMat);
  hoodTrim.position.set(2.35, 0.5, 0);
  const rearBumper = hoodTrim.clone();
  rearBumper.position.x = -2.35;
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 1.2), chromeMat);
  grille.position.set(2.31, 0.74, 0);

  // Headlights & taillights
  const lampGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.08, 8);
  lampGeo.rotateZ(Math.PI / 2);
  [-0.68, 0.68].forEach((lz) => {
    const hl = new THREE.Mesh(lampGeo, roofMat);
    hl.position.set(2.32, 0.82, lz);
    const tl = new THREE.Mesh(lampGeo, tailMat);
    tl.position.set(-2.32, 0.88, lz);
    g.add(hl, tl);
  });

  // 4 Whitewall wheels
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 12);
  wheelGeo.rotateX(Math.PI / 2);
  const wallGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.26, 12);
  wallGeo.rotateX(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.28, 10);
  hubGeo.rotateX(Math.PI / 2);
  [
    [-1.4, -0.9], [1.4, -0.9], [-1.4, 0.9], [1.4, 0.9],
  ].forEach(([wx, wz]) => {
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.position.set(wx, 0.36, wz);
    const ww = new THREE.Mesh(wallGeo, whitewallMat);
    ww.position.set(wx, 0.36, wz);
    const hub = new THREE.Mesh(hubGeo, chromeMat);
    hub.position.set(wx, 0.36, wz);
    g.add(tire, ww, hub);
  });

  g.add(hull, cabin, roof, hoodTrim, rearBumper, grille);
  addContactShadow(g, shadowTex, 5.4, 2.5, 0.03);
  return g;
}

/**
 * Composite low-poly Cuban character rig (used for player and NPCs).
 */
function buildCharacterRig(
  skinHex: number,
  shirtHex: number,
  pantsHex: number,
  hatHex: number | null,
  withLamp: boolean,
  shadowTex: THREE.CanvasTexture
): {
  root: THREE.Group;
  body: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  lampBulbMat?: THREE.MeshStandardMaterial;
  lampLight?: THREE.PointLight;
  skinMat?: THREE.MeshStandardMaterial;
  shirtMat?: THREE.MeshStandardMaterial;
  pantsMat?: THREE.MeshStandardMaterial;
  hatGroup?: THREE.Group;
  hatMat?: THREE.MeshStandardMaterial;
  hairMesh?: THREE.Mesh;
} {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsHex, roughness: 0.88 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x2a2724, roughness: 0.65 });

  // Articulated legs (pivoted at hip)
  const makeLeg = (xOff: number): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(xOff, 0.76, 0);
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.22), pantsMat);
    thigh.position.y = -0.31;
    thigh.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.14, 0.32), shoeMat);
    shoe.position.set(0, -0.69, 0.05);
    leg.add(thigh, shoe);
    return leg;
  };
  const leftLeg = makeLeg(-0.15);
  const rightLeg = makeLeg(0.15);

  const body = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.32), shirtMat);
  torso.position.y = 1.09;
  torso.castShadow = true;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), skinMat);
  head.position.y = 1.66;
  head.castShadow = true;

  // Simple eyes facing +Z
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1612 });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.03), eyeMat);
  eyeL.position.set(-0.09, 1.68, 0.2);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.09;
  body.add(torso, head, eyeL, eyeR);

  const hatMat = new THREE.MeshStandardMaterial({ color: hatHex ?? 0xe2c27e, roughness: 0.78 });
  const hatGroup = new THREE.Group();
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.05, 8), hatMat);
  brim.position.y = 1.88;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 0.16, 8), hatMat);
  crown.position.y = 1.98;
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.242, 0.242, 0.04, 8),
    new THREE.MeshStandardMaterial({ color: 0x8c2e22, roughness: 0.6 })
  );
  band.position.y = 1.92;
  hatGroup.add(brim, crown, band);
  hatGroup.visible = hatHex !== null;

  const hairMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.14, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x221b17, roughness: 0.9 })
  );
  hairMesh.position.y = 1.86;
  hairMesh.visible = hatHex === null;
  body.add(hatGroup, hairMesh);

  const makeArm = (xOff: number): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(xOff, 1.36, 0);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 0.18), shirtMat);
    sleeve.position.y = -0.13;
    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.36, 0.15), skinMat);
    forearm.position.y = -0.4;
    arm.add(sleeve, forearm);
    return arm;
  };
  const leftArm = makeArm(-0.37);
  const rightArm = makeArm(0.37);

  body.add(leftArm, rightArm);
  root.add(leftLeg, rightLeg, body);
  addContactShadow(root, shadowTex, 0.95, 0.95, 0.025);

  if (withLamp) {
    // Backpack + rechargeable portable lamp held in right hand
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.48, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x3b5842, roughness: 0.85 })
    );
    pack.position.set(0, 1.12, -0.24);
    body.add(pack);

    const lampBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.09, 0.2, 6),
      new THREE.MeshStandardMaterial({ color: 0x26292d, roughness: 0.4, metalness: 0.6 })
    );
    lampBody.position.set(0, -0.58, 0.14);
    const lampBulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff6d4,
      emissive: 0xffd06e,
      emissiveIntensity: 0.2,
      roughness: 0.18,
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), lampBulbMat);
    bulb.position.set(0, -0.58, 0.24);
    const lampLight = new THREE.PointLight(0xffd27a, 0, 11, 1.5);
    lampLight.position.set(0, -0.5, 0.45);
    rightArm.add(lampBody, bulb, lampLight);

    return {
      root, body, leftLeg, rightLeg, leftArm, rightArm,
      lampBulbMat, lampLight, skinMat, shirtMat, pantsMat, hatGroup, hatMat, hairMesh,
    };
  }

  return { root, body, leftLeg, rightLeg, leftArm, rightArm };
}

/**
 * Builds the entire low-poly Cuban barrio corner (road, sidewalks, La Bodega,
 * pastel colonial houses, coffee cart, palms, poles with wires, almendrón, player).
 */
export function buildBarrioWorld(textures: BarrioTextures): BarrioWorld {
  const sceneGroup = new THREE.Group();
  const streetLampBulbs: THREE.MeshStandardMaterial[] = [];
  const streetLights: THREE.PointLight[] = [];
  const windowGlowMats: THREE.MeshStandardMaterial[] = [];
  const palmCrowns: THREE.Group[] = [];

  // Massive terrain plane spanning beyond the 1000 × 1000 playable city
  const baseTerrain = new THREE.Mesh(
    new THREE.PlaneGeometry(1400, 1400),
    new THREE.MeshStandardMaterial({ color: 0x5d6452, roughness: 0.98 })
  );
  baseTerrain.rotation.x = -Math.PI / 2;
  baseTerrain.position.y = -0.18;
  baseTerrain.receiveShadow = true;
  sceneGroup.add(baseTerrain);

  // ── LA BODEGA (hero Cuban corner store) ──
  const bodega = new THREE.Group();
  bodega.position.set(-7.5, 0, -7.0);
  const ochreMat = new THREE.MeshStandardMaterial({ color: 0xe0b35e, roughness: 0.88 });
  const creamTrimMat = new THREE.MeshStandardMaterial({ color: 0xf1e6d2, roughness: 0.82 });
  const tealShutterMat = new THREE.MeshStandardMaterial({ color: 0x2f6a70, roughness: 0.62, metalness: 0.15 });
  const roofTerracotta = new THREE.MeshStandardMaterial({ color: 0xb1553b, roughness: 0.86 });
  const bodegaInteriorMat = new THREE.MeshStandardMaterial({
    color: 0x4b3b2a,
    emissive: 0xffb85c,
    emissiveIntensity: 0.25,
    roughness: 0.9,
  });
  windowGlowMats.push(bodegaInteriorMat);

  const mainMass = new THREE.Mesh(new THREE.BoxGeometry(11.6, 5.4, 7.0), ochreMat);
  mainMass.position.y = 2.7;
  mainMass.castShadow = true;
  mainMass.receiveShadow = true;

  // Parapet cornice
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.52, 7.4), creamTrimMat);
  cornice.position.y = 5.55;
  const parapetCap = new THREE.Mesh(new THREE.BoxGeometry(11.7, 0.35, 7.1), roofTerracotta);
  parapetCap.position.y = 5.95;

  // Portal awning & pillars
  const awning = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.18, 2.35), new THREE.MeshStandardMaterial({ color: 0x9c3728, roughness: 0.78 }));
  awning.position.set(0, 3.05, 4.35);
  awning.rotation.x = 0.18;
  awning.castShadow = true;

  [-4.6, -1.5, 1.5, 4.6].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.1, 0.42), creamTrimMat);
    col.position.set(px, 1.55, 5.2);
    col.castShadow = true;
    bodega.add(col);
  });

  // Bodega service counter & lit interior alcove
  const alcove = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 0.25), bodegaInteriorMat);
  alcove.position.set(0.3, 1.85, 3.55);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.02, 0.85), creamTrimMat);
  counter.position.set(0.3, 0.51, 3.85);
  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(4.65, 0.1, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x7a5436, roughness: 0.72 })
  );
  counterTop.position.set(0.3, 1.06, 3.85);

  // Supply crates outside Bodega
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x99704a, roughness: 0.88 });
  const crate1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.6), crateMat);
  crate1.position.set(-3.2, 0.34, 4.15);
  crate1.castShadow = true;
  const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.48, 0.58), crateMat);
  crate2.position.set(-2.4, 0.3, 4.28);
  crate2.castShadow = true;

  // Shutters
  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.8, 0.18), tealShutterMat);
  sideWin.position.set(-3.4, 1.8, 3.56);
  const upperWin1 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.25, 0.18), tealShutterMat);
  upperWin1.position.set(-3.4, 4.25, 3.56);
  const upperWin2 = upperWin1.clone();
  upperWin2.position.x = 0.2;
  const upperWin3 = upperWin1.clone();
  upperWin3.position.x = 3.4;

  // Bodega sign
  const bodegaSign = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.25, 0.16),
    new THREE.MeshStandardMaterial({ map: textures.bodegaSign, roughness: 0.68 })
  );
  bodegaSign.position.set(0.3, 3.85, 3.68);

  // Hanging Bodega bulb
  const bodegaBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c4,
    emissive: 0xffc660,
    emissiveIntensity: 2.0,
    roughness: 0.2,
  });
  const bodegaBulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), bodegaBulbMat);
  bodegaBulb.position.set(0.3, 2.75, 4.15);
  const bodegaLight = new THREE.PointLight(0xffcb78, 10, 12, 1.5);
  bodegaLight.position.set(0.3, 2.55, 4.4);

  bodega.add(
    mainMass, cornice, parapetCap, awning, alcove, counter, counterTop,
    crate1, crate2, sideWin, upperWin1, upperWin2, upperWin3, bodegaSign,
    bodegaBulb, bodegaLight
  );
  sceneGroup.add(bodega);

  // ── Neighboring Pastel Havana / Provincial Houses (dynamic architecture) ──
  const houseWallMats: THREE.MeshStandardMaterial[] = [];
  const housePitchedRoofs: THREE.Mesh[] = [];
  const houseRoofMats: THREE.MeshStandardMaterial[] = [roofTerracotta];

  // Plantas altas: solo visibles en provincias con edificios
  const upperFloors: THREE.Mesh[] = [];
  const addHouse = (x: number, z: number, w: number, h: number, d: number, colorHex: number, winColorHex: number, rotY = 0) => {
    const hg = new THREE.Group();
    hg.position.set(x, 0, z);
    hg.rotation.y = rotY;
    const wallMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.9 });
    houseWallMats.push(wallMat);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    wall.position.y = h / 2;
    wall.castShadow = true;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, h * 0.85, d * 0.96), wallMat);
    upper.position.y = h + (h * 0.85) / 2;
    upper.visible = false;
    upperFloors.push(upper);
    hg.add(upper);
    wall.receiveShadow = true;
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.3, 0.38, d + 0.3),
      creamTrimMat
    );
    trim.position.y = h + 0.1;

    // Pitched clay/zinc roof for Pinar, Centro & Oriente architectural styles
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xa34c33, roughness: 0.85 });
    houseRoofMats.push(roofMat);
    const pitched = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(w, d) * 0.66, 2.25, 4),
      roofMat
    );
    pitched.position.y = h + 1.32;
    pitched.rotation.y = Math.PI / 4;
    pitched.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    pitched.visible = false;
    housePitchedRoofs.push(pitched);

    const litWinMat = new THREE.MeshStandardMaterial({
      color: winColorHex,
      emissive: 0xffbe64,
      emissiveIntensity: 0.85,
      roughness: 0.3,
    });
    windowGlowMats.push(litWinMat);
    const cols = Math.max(1, Math.floor(w / 3.4));
    for (let i = 0; i < cols; i++) {
      const wx = -((cols - 1) * 2.4) / 2 + i * 2.4;
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 0.18), litWinMat);
      win.position.set(wx, h * 0.52, d / 2 + 0.04);
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.28), tealShutterMat);
      shutter.position.set(wx, h * 0.52 - 0.78, d / 2 + 0.1);
      hg.add(win, shutter);
    }
    hg.add(wall, trim, pitched);
    sceneGroup.add(hg);
  };

  // West house adjacent to Bodega
  addHouse(-17.8, -7.2, 8.2, 4.9, 6.8, 0x4b9aa0, 0x3b4950, 0);

  // ── Massive 2.5D City Expansion (districts, Malecón, Parque, PNR, Cupet, CADECA, Agro, Friend Houses) ──
  const expansion = buildCityExpansion(
    sceneGroup,
    textures,
    windowGlowMats,
    buildRoyalPalm,
    palmCrowns,
    creamTrimMat,
    streetLampBulbs
  );

  // ── COFFEE & BREAD CART (coffee_cart_v1) ──
  const cart = new THREE.Group();
  cart.position.set(BALANCE.CART_POS.x, 0, BALANCE.CART_POS.z);

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c5334, roughness: 0.76 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xc8ced2, roughness: 0.25, metalness: 0.85 });
  const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x2f3439, roughness: 0.42, metalness: 0.75 });
  const awningRedMat = new THREE.MeshStandardMaterial({ color: 0x9b3126, roughness: 0.72 });
  const thermosMat = new THREE.MeshStandardMaterial({ color: 0xd9dce0, roughness: 0.22, metalness: 0.92 });
  const breadMat = new THREE.MeshStandardMaterial({ color: 0xd89f54, roughness: 0.86 });

  // Body box & wooden counter
  const cartBody = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.78, 1.05), woodMat);
  cartBody.position.y = 0.74;
  cartBody.castShadow = true;
  const cartTop = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.09, 1.18), steelMat);
  cartTop.position.y = 1.16;

  // Front sign panel
  const cartFrontSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.48, 0.05),
    new THREE.MeshStandardMaterial({ map: textures.cartSign, roughness: 0.7 })
  );
  cartFrontSign.position.set(0, 0.76, 0.54);

  // Two spoked wheels + front peg legs
  const cWheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.1, 10);
  cWheelGeo.rotateX(Math.PI / 2);
  [-0.56, 0.56].forEach((wz) => {
    const wh = new THREE.Mesh(cWheelGeo, darkIronMat);
    wh.position.set(-0.78, 0.32, wz);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.38, 6), darkIronMat);
    leg.position.set(0.75, 0.19, wz * 0.75);
    cart.add(wh, leg);
  });

  // Awning poles & roof
  [
    [-0.95, -0.5], [0.95, -0.5], [-0.95, 0.5], [0.95, 0.5],
  ].forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.32, 6), darkIronMat);
    p.position.set(px, 1.82, pz);
    cart.add(p);
  });
  const cartAwning = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.1, 1.48), awningRedMat);
  cartAwning.position.set(0, 2.5, 0);
  cartAwning.rotation.x = 0.08;
  cartAwning.castShadow = true;

  // Coffee thermos, cup stack & bread basket
  const thermos = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.52, 10), thermosMat);
  thermos.position.set(-0.55, 1.46, 0);
  thermos.castShadow = true;
  const thermosLid = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 10), darkIronMat);
  thermosLid.position.set(-0.55, 1.74, 0);
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.48), woodMat);
  basket.position.set(0.45, 1.29, 0);
  const loaf1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.34), breadMat);
  loaf1.position.set(0.32, 1.41, 0);
  const loaf2 = loaf1.clone();
  loaf2.position.x = 0.58;
  const cupStack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.06, 0.26, 8),
    new THREE.MeshStandardMaterial({ color: 0xf7f1e3, roughness: 0.5 })
  );
  cupStack.position.set(-0.08, 1.33, 0.22);

  // Cart rechargeable hanging lamp
  const cartBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff4cf,
    emissive: 0xffc864,
    emissiveIntensity: 0.6,
    roughness: 0.2,
  });
  const cartBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), cartBulbMat);
  cartBulb.position.set(0, 2.34, 0.1);
  const cartLight = new THREE.PointLight(0xffcb74, 2.5, 11, 1.6);
  cartLight.position.set(0, 2.15, 0.25);

  cart.add(
    cartBody, cartTop, cartFrontSign, cartAwning,
    thermos, thermosLid, basket, loaf1, loaf2, cupStack,
    cartBulb, cartLight
  );
  // EcoFlow / Backup Power Station prop next to the cart (visible once purchased!)
  const ecoflowGroup = new THREE.Group();
  const ecoBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.34, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x26292d, roughness: 0.4, metalness: 0.45 })
  );
  ecoBody.position.set(-1.12, 0.17, 0.22);
  const ecoDisplay = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.12, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x52d4c2, emissive: 0x40b8a8, emissiveIntensity: 1.4 })
  );
  ecoDisplay.position.set(-1.12, 0.2, 0.37);
  ecoflowGroup.add(ecoBody, ecoDisplay);
  ecoflowGroup.visible = false;
  cart.add(ecoflowGroup);

  addContactShadow(cart, textures.contactShadow, 2.6, 1.65, 0.03);
  sceneGroup.add(cart);

  // Subtle wooden stake & rope marker shown when starting from zero (no cart owned yet)
  const cartEmptyMarker = new THREE.Group();
  cartEmptyMarker.position.set(BALANCE.CART_POS.x, 0, BALANCE.CART_POS.z);
  const stakeGeo = new THREE.BoxGeometry(0.1, 0.85, 0.1);
  [[-0.85, -0.45], [0.85, -0.45], [-0.85, 0.45], [0.85, 0.45]].forEach(([sx, sz]) => {
    const stake = new THREE.Mesh(stakeGeo, woodMat);
    stake.position.set(sx, 0.42, sz);
    stake.castShadow = true;
    cartEmptyMarker.add(stake);
  });
  const spotPad = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.04, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x8f7a56, roughness: 0.95 })
  );
  spotPad.position.y = 0.02;
  spotPad.receiveShadow = true;
  const spotCrate = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.38), woodMat);
  spotCrate.position.set(-0.4, 0.2, 0.1);
  spotCrate.castShadow = true;
  cartEmptyMarker.add(spotPad, spotCrate);
  cartEmptyMarker.visible = false;
  sceneGroup.add(cartEmptyMarker);

  // ── Parked Classic Almendrón ──
  const car = buildAlmendron(textures.contactShadow);
  car.position.set(-8.8, 0, 5.9);
  sceneGroup.add(car);

  // ── Animated Cuban Public Transport Bus (Guagua / Ruta P) ──
  const busGroup = new THREE.Group();
  const busBodyMat = new THREE.MeshStandardMaterial({ color: 0xe6e0d2, roughness: 0.45, metalness: 0.15 });
  const busStripeMat = new THREE.MeshStandardMaterial({ color: 0xc24933, roughness: 0.55 });
  const busGlassMat = new THREE.MeshStandardMaterial({ color: 0x3b6478, roughness: 0.15, metalness: 0.6 });
  const busWheelMat = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.92 });
  const busHull = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.25, 2.2), busBodyMat);
  busHull.position.y = 1.48;
  busHull.castShadow = true;
  const busStripe = new THREE.Mesh(new THREE.BoxGeometry(7.24, 0.42, 2.24), busStripeMat);
  busStripe.position.y = 1.02;
  const busWindows = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.72, 2.24), busGlassMat);
  busWindows.position.y = 1.92;
  const bWheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.28, 12);
  bWheelGeo.rotateX(Math.PI / 2);
  [[-2.2, -1.05], [2.1, -1.05], [-2.2, 1.05], [2.1, 1.05]].forEach(([wx, wz]) => {
    const bw = new THREE.Mesh(bWheelGeo, busWheelMat);
    bw.position.set(wx, 0.42, wz);
    busGroup.add(bw);
  });
  busGroup.add(busHull, busStripe, busWindows);
  addContactShadow(busGroup, textures.contactShadow, 7.8, 2.6, 0.03);
  busGroup.position.set(-18, 0, 34.5);
  sceneGroup.add(busGroup);

  // ── Streetlamps & Overhead Power Cables ──
  const lamp1 = buildStreetLamp(streetLampBulbs, streetLights, true);
  lamp1.position.set(-2.2, 0, 0.2);
  const lamp2 = buildStreetLamp(streetLampBulbs, streetLights, true);
  lamp2.position.set(11.4, 0, 0.2);
  const lamp3 = buildStreetLamp(streetLampBulbs, streetLights, false);
  lamp3.position.set(-14.2, 0, 0.2);
  sceneGroup.add(lamp1, lamp2, lamp3);

  const wireMat = new THREE.MeshBasicMaterial({ color: 0x1c1c1e });
  const addWire = (p0: THREE.Vector3, p1: THREE.Vector3, sag = 0.65) => {
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.025, 4, false), wireMat);
    sceneGroup.add(tube);
  };
  addWire(new THREE.Vector3(-14.2, 6.2, 0.2), new THREE.Vector3(-2.2, 6.2, 0.2), 0.72);
  addWire(new THREE.Vector3(-2.2, 6.2, 0.2), new THREE.Vector3(11.4, 6.2, 0.2), 0.72);

  // ── Royal Palms (foreground accents + distant skyline) ──
  const palmPlacements: Array<[number, number, number]> = [
    [14.2, -1.6, 1.05],
    [-15.2, 0.1, 0.92],
    [15.8, -10.8, 1.18],
    [-14.8, -13.2, 1.25],
    [-2.5, -14.5, 1.2],
    [6.8, -14.2, 1.1],
    [-22.5, 2.5, 1.15],
    [23.0, 2.5, 1.1],
  ];
  palmPlacements.forEach(([px, pz, sc]) => {
    const palm = buildRoyalPalm(sc);
    palm.trunk.position.set(px, 0, pz);
    sceneGroup.add(palm.trunk);
    palmCrowns.push(palm.crown);
  });

  // ── Subtle ground ring beacons at interactive stations ──
  const makeBeacon = (x: number, z: number, colorHex: number): THREE.Mesh => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.86, 20),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.06, z);
    sceneGroup.add(ring);
    return ring;
  };
  const interactBeaconCart = makeBeacon(BALANCE.CART_POS.x, BALANCE.CART_POS.z + 1.15, 0xf2b950);
  const interactBeaconBodega = makeBeacon(BALANCE.BODEGA_COUNTER_POS.x, BALANCE.BODEGA_COUNTER_POS.z + 0.55, 0x4fb3b8);
  const interactBeaconPlot = makeBeacon(BALANCE.PLOT_INTERACT_POS.x, BALANCE.PLOT_INTERACT_POS.z + 0.35, 0xe07655);

  // ── Player Avatar + Switchable Rideable Vehicles (bicitaxi / motorina / almendron) ──
  const builtPlayer = buildCharacterRig(0xc68a5e, 0xf3ead7, 0x2f4d5e, 0xe2c27e, true, textures.contactShadow);
  builtPlayer.root.position.set(-0.6, 0, 1.6);

  const vehicleDarkMat = new THREE.MeshStandardMaterial({ color: 0x22262a, roughness: 0.85 });
  const vehicleChromeMat = new THREE.MeshStandardMaterial({ color: 0xd9e0e5, roughness: 0.2, metalness: 0.85 });

  // Bicitaxi prop
  const bicitaxiGroup = new THREE.Group();
  const biciCab = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.5, 1.0),
    new THREE.MeshStandardMaterial({ color: 0x3b8c6e, roughness: 0.65 })
  );
  biciCab.position.set(0, 0.52, -0.58);
  const biciCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.1, 1.15),
    new THREE.MeshStandardMaterial({ color: 0xf4ecdc, roughness: 0.7 })
  );
  biciCanopy.position.set(0, 1.62, -0.52);
  const biciWheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.12, 10);
  biciWheelGeo.rotateZ(Math.PI / 2);
  [[0, 0.72], [-0.58, -0.62], [0.58, -0.62]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(biciWheelGeo, vehicleDarkMat);
    w.position.set(wx, 0.32, wz);
    bicitaxiGroup.add(w);
  });
  bicitaxiGroup.add(biciCab, biciCanopy);
  bicitaxiGroup.visible = false;
  builtPlayer.root.add(bicitaxiGroup);

  // Motorina eléctrica prop
  const motorinaGroup = new THREE.Group();
  const motoBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.45, 1.5),
    new THREE.MeshStandardMaterial({ color: 0x3d7cb8, roughness: 0.35, metalness: 0.35 })
  );
  motoBody.position.set(0, 0.48, 0.05);
  const motoBar = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 0.1), vehicleChromeMat);
  motoBar.position.set(0, 1.05, 0.58);
  const mWheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.16, 10);
  mWheelGeo.rotateZ(Math.PI / 2);
  [[-0.0, 0.65], [0.0, -0.62]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(mWheelGeo, vehicleDarkMat);
    w.position.set(wx, 0.28, wz);
    motorinaGroup.add(w);
  });
  motorinaGroup.add(motoBody, motoBar);
  motorinaGroup.visible = false;
  builtPlayer.root.add(motorinaGroup);

  // Rideable Almendrón 56 prop
  const rideAlmendron = buildAlmendron(textures.contactShadow);
  rideAlmendron.rotation.y = Math.PI / 2;
  rideAlmendron.scale.setScalar(0.86);
  rideAlmendron.visible = false;
  builtPlayer.root.add(rideAlmendron);

  const setActiveVehicle = (vehicleId: VehicleId) => {
    bicitaxiGroup.visible = vehicleId === 'bicitaxi';
    motorinaGroup.visible = vehicleId === 'motorina';
    rideAlmendron.visible = vehicleId === 'almendron';
    if (vehicleId === 'almendron') {
      builtPlayer.body.visible = false;
      builtPlayer.leftLeg.visible = false;
      builtPlayer.rightLeg.visible = false;
    } else {
      builtPlayer.body.visible = true;
      builtPlayer.leftLeg.visible = true;
      builtPlayer.rightLeg.visible = true;
      builtPlayer.body.position.y = vehicleId === 'pie' ? 0 : 0.22;
    }
  };

  sceneGroup.add(builtPlayer.root);

  const player: PlayerRig = {
    root: builtPlayer.root,
    body: builtPlayer.body,
    leftLeg: builtPlayer.leftLeg,
    rightLeg: builtPlayer.rightLeg,
    leftArm: builtPlayer.leftArm,
    rightArm: builtPlayer.rightArm,
    lampBulbMat: builtPlayer.lampBulbMat!,
    lampLight: builtPlayer.lampLight!,
    walkPhase: 0,
  };

  const npcPalettes: Array<[number, number, number, number | null]> = [
    [0xa86f49, 0xd85c48, 0x2e3b4e, null],
    [0xd29c74, 0x4ba0a6, 0x3b3532, 0xe3cf99],
    [0x7f4f32, 0xe6b450, 0x33475c, null],
    [0xc58d64, 0x7b5d8c, 0x2b2d30, 0xd8d1be],
    [0x93603e, 0x5d9460, 0x493b32, null],
  ];

  const createNpcMesh = (paletteIdx: number) => {
    const [skin, shirt, pants, hat] = npcPalettes[paletteIdx % npcPalettes.length];
    return buildCharacterRig(skin, shirt, pants, hat, false, textures.contactShadow);
  };

  buildVenues(sceneGroup);
  const showLandmarks = buildProvinceLandmarks(sceneGroup);

  const applyProvinceArchitecture = (provinceId: string) => {
    const style = getProvinceArchStyle(provinceId);
    const pal = ARCH_PALETTES[style];
    ochreMat.color.setHex(pal.bodegaWall);
    tealShutterMat.color.setHex(pal.shutterColor);
    houseWallMats.forEach((mat, i) => {
      mat.color.setHex(pal.houseColors[i % pal.houseColors.length]);
    });
    houseRoofMats.forEach((rm) => rm.color.setHex(pal.roofColor));
    housePitchedRoofs.forEach((rf) => {
      rf.visible = pal.pitchedRoofVisible;
    });
    // Cada cuántas casas hay planta alta (las demás provincias son de una planta)
    const UPPER_FLOOR_EVERY: Record<string, number> = { la_habana: 1, santiago_de_cuba: 2, cienfuegos: 2, matanzas: 3, villa_clara: 3, camaguey: 2, sancti_spiritus: 4, ciego_de_avila: 4, artemisa: 4, holguin: 3, granma: 4, guantanamo: 4 };
    upperFloors.forEach((floor, i) => {
      const every = UPPER_FLOOR_EVERY[provinceId];
      floor.visible = every !== undefined && i % every === 0;
    });
    housePitchedRoofs.forEach((rf, i) => {
      if (upperFloors[i]?.visible) rf.visible = false;
    });
    showLandmarks(provinceId);
    expansion.districtWallMats.forEach((mat, i) => {
      if (i > 4) mat.color.setHex(pal.houseColors[i % pal.houseColors.length]);
    });
    expansion.districtRoofMats.forEach((rm, i) => {
      if (i > 4) rm.color.setHex(pal.roofColor);
    });
    expansion.districtPitchedRoofs.forEach((rf, i) => {
      if (i > 4) rf.visible = pal.pitchedRoofVisible;
    });
  };

  const applyPlayerAppearance = (av: PlayerAppearance) => {
    builtPlayer.skinMat?.color.setHex(av.skin_hex);
    builtPlayer.shirtMat?.color.setHex(av.shirt_hex);
    builtPlayer.pantsMat?.color.setHex(av.pants_hex);
    if (builtPlayer.hatGroup && builtPlayer.hairMesh && builtPlayer.hatMat) {
      const showHat = av.hat_hex !== null;
      builtPlayer.hatGroup.visible = showHat;
      builtPlayer.hairMesh.visible = !showHat;
      if (showHat && av.hat_hex !== null) {
        builtPlayer.hatMat.color.setHex(av.hat_hex);
      }
    }
  };

  return {
    sceneGroup,
    player,
    streetLampBulbs,
    streetLights,
    windowGlowMats,
    cartBulbMat,
    cartLight,
    bodegaBulbMat,
    bodegaLight,
    palmCrowns,
    interactBeaconCart,
    interactBeaconBodega,
    interactBeaconPlot,
    busGroup,
    expansion,
    setEcoflowVisible: (visible: boolean) => {
      ecoflowGroup.visible = visible;
    },
    setCartVisible: (visible: boolean) => {
      cart.visible = visible;
      cartEmptyMarker.visible = !visible;
      interactBeaconCart.visible = visible;
    },
    setActiveVehicle,
    applyProvinceArchitecture,
    applyPlayerAppearance,
    createNpcMesh,
  };
}
