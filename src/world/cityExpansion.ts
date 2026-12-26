import * as THREE from 'three';
import { ROAD_SEGMENTS, WORLD_POIS } from '../data/worldMap';
import { BarrioTextures } from './textures';

import { BoxCollider } from '../data/balance';
import { VehicleId } from '../data/expansionContent';
import { OuterPatrolUnit, buildOuterDistricts } from './outerDistricts';
import { buildBarrioLife } from './barrioLife';

export interface CityExpansionRefs {
  patrolCar: THREE.Group;
  patrolRedMat: THREE.MeshStandardMaterial;
  patrolBlueMat: THREE.MeshStandardMaterial;
  patrolScanRing: THREE.Mesh;
  taxiCar: THREE.Group;
  oceanMesh: THREE.Mesh;
  poiBeacons: Array<{ id: string; mesh: THREE.Mesh }>;
  disposables: THREE.CanvasTexture[];
  districtWallMats: THREE.MeshStandardMaterial[];
  districtRoofMats: THREE.MeshStandardMaterial[];
  districtPitchedRoofs: THREE.Mesh[];
  rainLines: THREE.LineSegments;
  updateRain: (dt: number, cx: number, cz: number, intensity: number) => void;
  outerColliders: BoxCollider[];
  outerPatrols: OuterPatrolUnit[];
  updateTraffic: (
    dt: number,
    elapsed: number,
    fuelMult: number,
    wantedLevel: number,
    circulado: boolean,
    scanRange: number
  ) => void;
  updateLife: (dt: number, elapsed: number) => void;
}
export type { VehicleId };

function makeSignTexture(text: string, bg: string, fg: string, border: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
  ctx.fillStyle = fg;
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildCompactCar(bodyColor: number, roofColor: number, isPolice = false): {
  group: THREE.Group;
  redMat?: THREE.MeshStandardMaterial;
  blueMat?: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.3, metalness: 0.4 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.35, metalness: 0.2 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x3b5868, roughness: 0.15, metalness: 0.65 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.92 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd8dfe3, roughness: 0.18, metalness: 0.9 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.72, 1.85), bodyMat);
  hull.position.y = 0.7;
  hull.castShadow = true;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.65, 1.65), glassMat);
  cabin.position.set(-0.1, 1.32, 0);
  cabin.castShadow = true;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.16, 1.7), roofMat);
  roof.position.set(-0.1, 1.68, 0);
  const bumperF = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.92), chromeMat);
  bumperF.position.set(2.24, 0.46, 0);
  const bumperR = bumperF.clone();
  bumperR.position.x = -2.24;

  const wGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.24, 10);
  wGeo.rotateX(Math.PI / 2);
  [[-1.35, -0.9], [1.35, -0.9], [-1.35, 0.9], [1.35, 0.9]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(wGeo, tireMat);
    w.position.set(wx, 0.35, wz);
    group.add(w);
  });

  group.add(hull, cabin, roof, bumperF, bumperR);

  if (isPolice) {
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x21589c, roughness: 0.5 });
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.44, 0.24, 1.89), stripeMat);
    stripe.position.y = 0.66;
    const redMat = new THREE.MeshStandardMaterial({
      color: 0xe64539,
      emissive: 0xff3b2f,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    const blueMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2d7dff,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    const barR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.55), redMat);
    barR.position.set(-0.1, 1.85, -0.32);
    const barB = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.55), blueMat);
    barB.position.set(-0.1, 1.85, 0.32);
    group.add(stripe, barR, barB);
    return { group, redMat, blueMat };
  }

  return { group };
}

export function buildCityExpansion(
  sceneGroup: THREE.Group,
  textures: BarrioTextures,
  windowGlowMats: THREE.MeshStandardMaterial[],
  palmBuilder: (scale?: number) => { trunk: THREE.Group; crown: THREE.Group },
  palmCrowns: THREE.Group[],
  creamTrimMat: THREE.MeshStandardMaterial,
  streetLampBulbs: THREE.MeshStandardMaterial[]
): CityExpansionRefs {
  const disposables: THREE.CanvasTexture[] = [];
  const districtWallMats: THREE.MeshStandardMaterial[] = [];
  const districtRoofMats: THREE.MeshStandardMaterial[] = [];
  const districtPitchedRoofs: THREE.Mesh[] = [];
  const poiBeacons: Array<{ id: string; mesh: THREE.Mesh }> = [];

  // Shared materials
  const roadMat = new THREE.MeshStandardMaterial({ map: textures.roadTile, roughness: 0.92 });
  const swMat = new THREE.MeshStandardMaterial({ map: textures.sidewalkTile, roughness: 0.9 });
  const plazaMat = new THREE.MeshStandardMaterial({ color: 0xc8b9a0, roughness: 0.92 });
  const parkGrassMat = new THREE.MeshStandardMaterial({ color: 0x5c7f4d, roughness: 0.95 });
  const seawallMat = new THREE.MeshStandardMaterial({ color: 0xd9cfc0, roughness: 0.9 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x2f353b, roughness: 0.42, metalness: 0.72 });

  // ── Huge Ground Blocks & Sidewalk Pads ──
  const mainCityPad = new THREE.Mesh(new THREE.BoxGeometry(128, 0.14, 96), swMat);
  mainCityPad.position.set(0, -0.09, -6.0);
  mainCityPad.receiveShadow = true;
  sceneGroup.add(mainCityPad);

  // ── Full Road Grid (1000 × 1000) ──
  for (const seg of ROAD_SEGMENTS) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(seg.w, 0.16, seg.d), roadMat);
    r.position.set(seg.x, -0.06, seg.z);
    r.receiveShadow = true;
    sceneGroup.add(r);
  }

  // Painted yellow crosswalk / center dashed lines on North-South inner streets
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xdfd3b4 });
  [-30, 18, 48].forEach((sx) => {
    for (let lz = -32; lz <= 32; lz += 8) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 3.0), lineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(sx, 0.035, lz);
      sceneGroup.add(dash);
    }
  });

  // ── Malecón Seawall & Caribbean Ocean (spanning full 1000m coastline) ──
  const promenade = new THREE.Mesh(new THREE.BoxGeometry(1080, 0.24, 6.2), seawallMat);
  promenade.position.set(0, -0.02, 41.2);
  promenade.receiveShadow = true;
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(1080, 0.85, 0.75), seawallMat);
  parapet.position.set(0, 0.45, 43.9);
  parapet.castShadow = true;
  parapet.receiveShadow = true;

  const oceanMat = new THREE.MeshStandardMaterial({
    color: 0x1f7f96,
    roughness: 0.24,
    metalness: 0.35,
  });
  const oceanMesh = new THREE.Mesh(new THREE.PlaneGeometry(1600, 560), oceanMat);
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.set(0, -0.35, 323.5);
  sceneGroup.add(promenade, parapet, oceanMesh);

  // Subtle shoreline foam strip
  const foam = new THREE.Mesh(
    new THREE.PlaneGeometry(1200, 2.2),
    new THREE.MeshBasicMaterial({ color: 0xcfeef5, transparent: true, opacity: 0.52 })
  );
  foam.rotation.x = -Math.PI / 2;
  foam.position.set(0, -0.28, 45.4);
  sceneGroup.add(foam);

  // Helper for signs
  const addSignBoard = (parent: THREE.Object3D, text: string, bg: string, fg: string, border: string, w: number, h: number, x: number, y: number, z: number, rotY = 0) => {
    const tex = makeSignTexture(text, bg, fg, border);
    disposables.push(tex);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 0.16),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 })
    );
    board.position.set(x, y, z);
    board.rotation.y = rotY;
    parent.add(board);
  };

  // Helper for architectural buildings with pitched roofs linked to province selector
  const addDistrictBuilding = (
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    wallHex: number,
    roofHex: number,
    winHex = 0x3b4950,
    rotY = 0
  ): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const wMat = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.88 });
    districtWallMats.push(wMat);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wMat);
    wall.position.y = h / 2;
    wall.castShadow = true;
    wall.receiveShadow = true;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.36, d + 0.35), creamTrimMat);
    trim.position.y = h + 0.1;

    const rMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.84 });
    districtRoofMats.push(rMat);
    const pitched = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.66, 2.2, 4), rMat);
    pitched.position.y = h + 1.3;
    pitched.rotation.y = Math.PI / 4;
    pitched.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    pitched.visible = false;
    districtPitchedRoofs.push(pitched);

    const litWinMat = new THREE.MeshStandardMaterial({
      color: winHex,
      emissive: 0xffbe64,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    });
    windowGlowMats.push(litWinMat);
    const cols = Math.max(1, Math.floor(w / 3.8));
    for (let i = 0; i < cols; i++) {
      const wx = -((cols - 1) * 2.7) / 2 + i * 2.7;
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.35, 0.18), litWinMat);
      win.position.set(wx, h * 0.54, d / 2 + 0.04);
      g.add(win);
    }

    g.add(wall, trim, pitched);
    sceneGroup.add(g);
    return g;
  };

  // ── 1. PARQUE CENTRAL (NW-Center block) ──
  const parkPad = new THREE.Mesh(new THREE.BoxGeometry(36, 0.12, 13.5), parkGrassMat);
  parkPad.position.set(-7.5, -0.01, -21.5);
  parkPad.receiveShadow = true;
  const plazaCenter = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.8, 0.18, 12), plazaMat);
  plazaCenter.position.set(-7.5, 0.02, -22.0);
  plazaCenter.receiveShadow = true;
  // Glorieta / Kiosco
  const kioskBase = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.3, 0.55, 8), creamTrimMat);
  kioskBase.position.set(-7.5, 0.28, -22.0);
  const kioskRoof = new THREE.Mesh(
    new THREE.ConeGeometry(2.65, 1.45, 8),
    new THREE.MeshStandardMaterial({ color: 0x3b6e6d, roughness: 0.72 })
  );
  kioskRoof.position.set(-7.5, 3.15, -22.0);
  kioskRoof.castShadow = true;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.4, 6), creamTrimMat);
    pillar.position.set(-7.5 + Math.cos(a) * 1.75, 1.55, -22.0 + Math.sin(a) * 1.75);
    sceneGroup.add(pillar);
  }
  sceneGroup.add(parkPad, plazaCenter, kioskBase, kioskRoof);

  // Park benches
  const benchWood = new THREE.MeshStandardMaterial({ color: 0x7a5134, roughness: 0.85 });
  [[-12.8, -19.2, 0.4], [-2.2, -19.2, -0.4], [-12.5, -24.5, -0.4], [-2.5, -24.5, 0.4]].forEach(([bx, bz, ry]) => {
    const bg = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 0.55), benchWood);
    seat.position.y = 0.48;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.42, 0.1), benchWood);
    back.position.set(0, 0.78, -0.22);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.46, 0.5), darkMetalMat);
    legL.position.set(-0.82, 0.23, 0);
    const legR = legL.clone();
    legR.position.x = 0.82;
    bg.add(seat, back, legL, legR);
    bg.position.set(bx, 0, bz);
    bg.rotation.y = ry;
    sceneGroup.add(bg);
  });

  // ── 2. ESTACIÓN PNR (NE block) ──
  const pnrGroup = addDistrictBuilding(33.0, -21.6, 14.5, 5.2, 8.0, 0xeaeef2, 0x26598f, 0x2f4d6e);
  const pnrStripe = new THREE.Mesh(
    new THREE.BoxGeometry(14.7, 0.65, 8.2),
    new THREE.MeshStandardMaterial({ color: 0x21589c, roughness: 0.55 })
  );
  pnrStripe.position.y = 1.65;
  pnrGroup.add(pnrStripe);
  addSignBoard(pnrGroup, 'PNR · ESTACIÓN', '#1d4f8c', '#f5f8fc', '#e8c45e', 6.4, 1.35, 0, 3.85, 4.1);

  // Parked patrol car outside PNR
  const parkedPnr = buildCompactCar(0xf4f6f8, 0xf4f6f8, true);
  parkedPnr.group.position.set(27.0, 0, -14.2);
  parkedPnr.group.rotation.y = 0.08;
  sceneGroup.add(parkedPnr.group);

  // ── 3. GASOLINERA CUPET (East block) ──
  const cupetKiosk = addDistrictBuilding(33.0, -8.5, 13.0, 3.8, 4.2, 0xf2ece1, 0xc93b2e, 0x3b4950);
  addSignBoard(cupetKiosk, 'CUPET', '#c93b2e', '#ffffff', '#f2c464', 5.2, 1.25, 0, 2.75, 2.2);
  // Canopy & pumps
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(12.2, 0.42, 6.2),
    new THREE.MeshStandardMaterial({ color: 0xc93b2e, roughness: 0.55 })
  );
  canopy.position.set(33.0, 4.1, -2.5);
  canopy.castShadow = true;
  const canopyTrim = new THREE.Mesh(
    new THREE.BoxGeometry(12.4, 0.16, 6.4),
    new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.6 })
  );
  canopyTrim.position.set(33.0, 4.35, -2.5);
  sceneGroup.add(canopy, canopyTrim);
  [28.5, 37.5].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.1, 0.45), creamTrimMat);
    col.position.set(px, 2.05, -2.5);
    col.castShadow = true;
    const pump = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 1.45, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x33383d, roughness: 0.5, metalness: 0.4 })
    );
    pump.position.set(px === 28.5 ? 31.2 : 34.8, 0.72, -2.5);
    sceneGroup.add(col, pump);
  });

  // ── 4. CADECA / BANCO (SW central block) ──
  const cadeca = addDistrictBuilding(-14.0, 24.8, 12.6, 6.0, 7.2, 0xf2e4c9, 0x8f6b32, 0x384952, Math.PI);
  // Neoclassical columns facing north road
  for (let cx = -4.5; cx <= 4.5; cx += 3.0) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.6, 8), creamTrimMat);
    col.position.set(cx, 2.3, 3.9);
    col.castShadow = true;
    cadeca.add(col);
  }
  addSignBoard(cadeca, 'CADECA · BANCO', '#2d453b', '#f2c464', '#f2e4c9', 6.4, 1.3, 0, 4.6, 3.72);

  // ── 5. MERCADO AGROPECUARIO (SE central block) ──
  const agroBase = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.25, 7.0), plazaMat);
  agroBase.position.set(2.8, 0.12, 24.8);
  const agroRoof = new THREE.Mesh(
    new THREE.BoxGeometry(12.8, 0.32, 7.8),
    new THREE.MeshStandardMaterial({ color: 0x3f7d47, roughness: 0.72 })
  );
  agroRoof.position.set(2.8, 3.65, 24.8);
  agroRoof.castShadow = true;
  sceneGroup.add(agroBase, agroRoof);
  [[-2.6, 21.8], [8.2, 21.8], [-2.6, 27.8], [8.2, 27.8]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.6, 0.32), creamTrimMat);
    post.position.set(px, 1.8, pz);
    sceneGroup.add(post);
  });
  addSignBoard(agroRoof, 'MERCADO AGRO', '#2e5d34', '#f8f2e4', '#e5b84b', 5.8, 1.2, 0, 0.72, -3.95, Math.PI);
  // Colorful produce crates inside Agro
  const crateColors = [0xd96b43, 0x5ca34d, 0xe5b84b, 0xc94236];
  crateColors.forEach((cc, i) => {
    const stall = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.0, 1.5),
      new THREE.MeshStandardMaterial({ color: cc, roughness: 0.85 })
    );
    stall.position.set(-1.1 + i * 2.6, 0.65, 24.8);
    stall.castShadow = true;
    sceneGroup.add(stall);
  });

  // ── 6. BARRIO DE AMIGOS (3 named interactive houses to visit!) ──
  const yosvani = addDistrictBuilding(-42.5, -21.5, 11.4, 4.9, 6.6, 0x4ba195, 0xa84f37);
  addSignBoard(yosvani, 'CASA YOSVANI', '#234a45', '#f6efe2', '#74c6b8', 5.4, 1.15, 0, 3.4, 3.4);
  const yosvaniCar = buildCompactCar(0xd96b43, 0xf3ead7, false);
  yosvaniCar.group.position.set(-48.5, 0, -14.8);
  yosvaniCar.group.rotation.y = Math.PI / 2;
  sceneGroup.add(yosvaniCar.group);

  const dayana = addDistrictBuilding(-42.5, 22.6, 11.4, 5.1, 7.0, 0xde8268, 0x9c4230, 0x423532, Math.PI);
  addSignBoard(dayana, 'CASA DAYANA', '#592b24', '#f6efe2', '#e5987e', 5.4, 1.15, 0, 3.6, 3.6);

  const reinier = addDistrictBuilding(33.0, 23.5, 11.8, 5.0, 6.8, 0x5c94c2, 0x3b5875, 0x344a5c, Math.PI);
  // Rooftop solar panel prop on Reinier's house
  const rSolar = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.12, 2.4),
    new THREE.MeshStandardMaterial({ color: 0x1e3554, roughness: 0.2, metalness: 0.7 })
  );
  rSolar.position.set(0, 5.6, 0);
  rSolar.rotation.x = 0.22;
  reinier.add(rSolar);
  addSignBoard(reinier, 'CASA REINIER', '#203d57', '#f6efe2', '#7cb8e8', 5.4, 1.15, 0, 3.55, 3.5);

  // ── 7. Outer City Neighborhood Blocks (gives huge 2.5D skyline depth) ──
  const outerHouses: Array<[number, number, number, number, number, number, number]> = [
    [-51, -41.5, 9.5, 5.0, 7.8, 0xe0b35e, 0],
    [-41, -41.5, 9.0, 5.8, 7.8, 0x4b9aa0, 0],
    [-15, -41.5, 10.5, 5.4, 7.8, 0xd87c62, 0],
    [-3.5, -41.5, 10.0, 4.9, 7.8, 0xeee1ca, 0],
    [6.5, -41.5, 8.8, 6.2, 7.8, 0x5aa3a8, 0],
    [29.5, -41.5, 9.5, 5.2, 7.8, 0xd9a05b, 0],
    [39.5, -41.5, 9.2, 5.6, 7.8, 0x628ea0, 0],
    [-51, -6.2, 9.2, 4.8, 7.2, 0xd87c62, 0],
    [-41, -6.2, 9.4, 5.6, 7.2, 0xe3b868, 0],
    [56.2, -20.5, 6.8, 5.2, 10.0, 0xcf6f58, Math.PI / 2],
    [56.2, -8.5, 6.8, 4.7, 9.5, 0x4b9aa0, Math.PI / 2],
    [56.2, 18.0, 6.8, 5.4, 10.5, 0xe0b35e, Math.PI / 2],
  ];
  outerHouses.forEach(([x, z, w, h, d, col, rot]) => {
    addDistrictBuilding(x, z, w, h, d, col, 0xa84c32, 0x3b4950, rot);
  });

  // ── 8. Extra Royal Palms across the Malecón & Districts ──
  const extraPalms: Array<[number, number, number]> = [
    [-48, 39.8, 1.15],
    [-36, 39.8, 1.0],
    [-22, 39.8, 1.18],
    [-8, 39.8, 1.05],
    [8, 39.8, 1.12],
    [24, 39.8, 1.08],
    [40, 39.8, 1.16],
    [53, 39.8, 1.02],
    [-21, -24, 1.1],
    [-21, -17, 0.96],
    [6, -24, 1.15],
    [6, -17, 1.0],
    [-35, -28, 1.1],
    [43, -28, 1.08],
    [-35, 13, 1.0],
    [42, 14, 1.1],
  ];
  extraPalms.forEach(([px, pz, sc]) => {
    const p = palmBuilder(sc);
    p.trunk.position.set(px, 0, pz);
    sceneGroup.add(p.trunk);
    palmCrowns.push(p.crown);
  });

  // ── 9. Animated Patrol Car (PNR) & Cruising Almendrón Taxi ──
  const builtPatrol = buildCompactCar(0xf4f6f8, 0xf4f6f8, true);
  builtPatrol.group.position.set(10, 0, -31.0);
  const patrolScanRing = new THREE.Mesh(
    new THREE.RingGeometry(0.94, 1.0, 36),
    new THREE.MeshBasicMaterial({
      color: 0xe8483a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    })
  );
  patrolScanRing.rotation.x = -Math.PI / 2;
  patrolScanRing.position.y = 0.09;
  patrolScanRing.scale.setScalar(10.5);
  patrolScanRing.visible = false;
  builtPatrol.group.add(patrolScanRing);
  sceneGroup.add(builtPatrol.group);

  const builtTaxi = buildCompactCar(0xc94236, 0xf4efe6, false);
  builtTaxi.group.position.set(-18, 0, 36.2);
  sceneGroup.add(builtTaxi.group);

  // ── 10. Ground Beacons for all New World POIs (skip the 3 hero stations already created) ──
  for (const poi of WORLD_POIS) {
    if (poi.id === 'poi_cart' || poi.id === 'poi_bodega' || poi.id === 'poi_plot') continue;
    const isRisk = poi.kind === 'risk_spot';
    const isOuter = Math.abs(poi.x) > 80 || Math.abs(poi.z) > 80;
    const innerR = isOuter ? (isRisk ? 1.8 : 2.1) : isRisk ? 0.78 : 0.92;
    const outerR = isOuter ? (isRisk ? 2.5 : 2.8) : isRisk ? 1.06 : 1.18;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(innerR, outerR, 24),
      new THREE.MeshBasicMaterial({
        color: poi.colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isRisk ? 0.65 : 0.5,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(poi.x, 0.09, poi.z);
    sceneGroup.add(ring);
    poiBeacons.push({ id: poi.id, mesh: ring });
  }

  // ── 11. InstancedMesh Outer 1000 × 1000 Cuban City Skyline (fast on 4 GB RAM!) ──
  const seededRand = (() => {
    let s = 19592026;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  })();

  const outerPOIs = WORLD_POIS.filter((p) => Math.abs(p.x) > 80 || Math.abs(p.z) > 80);

  const isClearOfRoadsAndCore = (bx: number, bz: number, pad: number): boolean => {
    // Keep inner detailed hero city clear
    if (bx > -72 && bx < 72 && bz > -64 && bz < 48) return false;
    // Keep Malecón / Caribbean sea clear
    if (bz > 28) return false;
    // Keep outer landmark hubs clear so instanced boxes never clip into landmarks
    for (const poi of outerPOIs) {
      if (Math.abs(bx - poi.x) < 28 && Math.abs(bz - poi.z) < 30) return false;
    }
    for (const seg of ROAD_SEGMENTS) {
      if (
        Math.abs(bx - seg.x) < seg.w / 2 + pad &&
        Math.abs(bz - seg.z) < seg.d / 2 + pad
      ) {
        return false;
      }
    }
    return true;
  };

  const bldgPositions: Array<{ x: number; z: number; w: number; h: number; d: number; col: number }> = [];
  const palette = [0xe2b76c, 0x529aa0, 0xd87e62, 0xeae0ce, 0x6c9eb0, 0xcf8454, 0x6d9c7d, 0xd69f7e];

  for (let gx = -465; gx <= 465; gx += 34) {
    for (let gz = -465; gz <= 20; gz += 34) {
      const bx = gx + (seededRand() - 0.5) * 8;
      const bz = gz + (seededRand() - 0.5) * 8;
      if (!isClearOfRoadsAndCore(bx, bz, 11.5)) continue;
      if (seededRand() < 0.24) continue; // Breathing room / lots / plazas
      const w = 11 + seededRand() * 10;
      const d = 10 + seededRand() * 9;
      const h = 4.6 + seededRand() * (Math.abs(bx) < 160 ? 11.5 : 7.5);
      const col = palette[Math.floor(seededRand() * palette.length)];
      bldgPositions.push({ x: bx, z: bz, w, h, d, col });
    }
  }

  const instDummy = new THREE.Object3D();
  const instColor = new THREE.Color();

  const bldgGeo = new THREE.BoxGeometry(1, 1, 1);
  const bldgMat = new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0.02 });
  const bldgInst = new THREE.InstancedMesh(bldgGeo, bldgMat, bldgPositions.length);
  bldgInst.receiveShadow = true;

  const capGeo = new THREE.BoxGeometry(1.03, 0.4, 1.03);
  const capMat = new THREE.MeshStandardMaterial({ color: 0xf1e6d2, roughness: 0.82 });
  const capInst = new THREE.InstancedMesh(capGeo, capMat, bldgPositions.length);

  const outerColliders: BoxCollider[] = [];
  bldgPositions.forEach((b, i) => {
    instDummy.position.set(b.x, b.h / 2, b.z);
    instDummy.scale.set(b.w, b.h, b.d);
    instDummy.rotation.set(0, 0, 0);
    instDummy.updateMatrix();
    bldgInst.setMatrixAt(i, instDummy.matrix);
    instColor.setHex(b.col);
    bldgInst.setColorAt(i, instColor);

    instDummy.position.set(b.x, b.h + 0.15, b.z);
    instDummy.scale.set(b.w, 1, b.d);
    instDummy.updateMatrix();
    capInst.setMatrixAt(i, instDummy.matrix);

    outerColliders.push({
      minX: b.x - b.w / 2,
      maxX: b.x + b.w / 2,
      minZ: b.z - b.d / 2,
      maxZ: b.z + b.d / 2,
    });
  });
  bldgInst.instanceMatrix.needsUpdate = true;
  if (bldgInst.instanceColor) bldgInst.instanceColor.needsUpdate = true;
  bldgInst.computeBoundingSphere();
  capInst.instanceMatrix.needsUpdate = true;
  capInst.computeBoundingSphere();
  sceneGroup.add(bldgInst, capInst);

  // Build rich 3D outer district landmarks, highway lamps, traffic & highway PNR patrols
  const outerRefs = buildOuterDistricts(sceneGroup, streetLampBulbs, creamTrimMat);
  outerColliders.push(...outerRefs.outerColliders);
  disposables.push(...outerRefs.disposables);

  // Build iconic Cuban services, Playa del Este beach/pier, street life, neighbors & stray dogs
  const barrioLifeRefs = buildBarrioLife(sceneGroup, creamTrimMat);
  outerColliders.push(...barrioLifeRefs.colliders);
  disposables.push(...barrioLifeRefs.disposables);

  // Outer Instanced Palms along the 1000m Malecón and Autopista Nacional
  const palmSpots: Array<[number, number, number]> = [];
  for (let x = -480; x <= 480; x += 28) {
    if (Math.abs(x) < 62) continue;
    palmSpots.push([x, 39.8, 1.05 + seededRand() * 0.45]);
    palmSpots.push([x + 12, -213.5, 1.0 + seededRand() * 0.4]);
  }
  const pTrunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 7.6, 6);
  const pTrunkMat = new THREE.MeshStandardMaterial({ color: 0x9b9282, roughness: 0.92 });
  const pCrownGeo = new THREE.DodecahedronGeometry(2.3, 0);
  const pCrownMat = new THREE.MeshStandardMaterial({ color: 0x4b7d39, roughness: 0.78 });
  const pTrunks = new THREE.InstancedMesh(pTrunkGeo, pTrunkMat, palmSpots.length);
  const pCrowns = new THREE.InstancedMesh(pCrownGeo, pCrownMat, palmSpots.length);

  palmSpots.forEach(([px, pz, sc], i) => {
    instDummy.position.set(px, 3.8 * sc, pz);
    instDummy.scale.set(sc, sc, sc);
    instDummy.rotation.set(0, 0, (seededRand() - 0.5) * 0.08);
    instDummy.updateMatrix();
    pTrunks.setMatrixAt(i, instDummy.matrix);

    instDummy.position.set(px, 7.7 * sc, pz);
    instDummy.scale.set(sc * 1.15, sc * 0.65, sc * 1.15);
    instDummy.rotation.set(0, seededRand() * Math.PI, 0);
    instDummy.updateMatrix();
    pCrowns.setMatrixAt(i, instDummy.matrix);
  });
  pTrunks.instanceMatrix.needsUpdate = true;
  pTrunks.computeBoundingSphere();
  pCrowns.instanceMatrix.needsUpdate = true;
  pCrowns.computeBoundingSphere();
  sceneGroup.add(pTrunks, pCrowns);

  // ── 12. 3D Dynamic Rain Streaks (follow camera during lluvia/ciclon) ──
  const RAIN_COUNT = 380;
  const rainOffsets = new Float32Array(RAIN_COUNT * 3); // base local x, y, z
  const rainPositions = new Float32Array(RAIN_COUNT * 6); // 2 vertices per streak
  for (let i = 0; i < RAIN_COUNT; i++) {
    rainOffsets[i * 3] = (Math.random() - 0.5) * 58;
    rainOffsets[i * 3 + 1] = Math.random() * 28;
    rainOffsets[i * 3 + 2] = (Math.random() - 0.5) * 58;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xd4e8f5,
    transparent: true,
    opacity: 0.55,
  });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.frustumCulled = false;
  rainLines.visible = false;
  sceneGroup.add(rainLines);

  const updateRain = (dt: number, cx: number, cz: number, intensity: number) => {
    if (intensity <= 0.01) {
      rainLines.visible = false;
      return;
    }
    rainLines.visible = true;
    rainMat.opacity = 0.25 + intensity * 0.45;
    const speed = 26 + intensity * 18;
    const slantX = intensity > 0.7 ? 2.4 : 0.8;
    const lenY = 1.6 + intensity * 1.1;
    for (let i = 0; i < RAIN_COUNT; i++) {
      let y = rainOffsets[i * 3 + 1] - speed * dt;
      if (y < 0) y += 28;
      rainOffsets[i * 3 + 1] = y;
      const lx = cx + rainOffsets[i * 3];
      const lz = cz + rainOffsets[i * 3 + 2];
      const idx = i * 6;
      rainPositions[idx] = lx;
      rainPositions[idx + 1] = y;
      rainPositions[idx + 2] = lz;
      rainPositions[idx + 3] = lx + slantX * 0.35;
      rainPositions[idx + 4] = y + lenY;
      rainPositions[idx + 5] = lz;
    }
    rainGeo.attributes.position.needsUpdate = true;
  };

  return {
    patrolCar: builtPatrol.group,
    patrolRedMat: builtPatrol.redMat!,
    patrolBlueMat: builtPatrol.blueMat!,
    patrolScanRing,
    taxiCar: builtTaxi.group,
    oceanMesh,
    poiBeacons,
    disposables,
    districtWallMats,
    districtRoofMats,
    districtPitchedRoofs,
    rainLines,
    updateRain,
    outerColliders,
    outerPatrols: outerRefs.outerPatrols,
    updateTraffic: outerRefs.updateTraffic,
    updateLife: barrioLifeRefs.updateLife,
  };
}
