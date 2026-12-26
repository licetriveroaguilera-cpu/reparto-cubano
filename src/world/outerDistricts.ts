import * as THREE from 'three';
import { BoxCollider } from '../data/balance';

export interface TrafficUnit {
  mesh: THREE.Group;
  axis: 'x' | 'z';
  speed: number;
  dir: 1 | -1;
  minBound: number;
  maxBound: number;
  lanePos: number;
  isBus: boolean;
}

export interface OuterPatrolUnit {
  group: THREE.Group;
  redMat: THREE.MeshStandardMaterial;
  blueMat: THREE.MeshStandardMaterial;
  scanRing: THREE.Mesh;
  axis: 'x' | 'z';
  speedBase: number;
  dir: 1 | -1;
  minBound: number;
  maxBound: number;
  lanePos: number;
}

export interface OuterDistrictsRefs {
  outerColliders: BoxCollider[];
  outerPatrols: OuterPatrolUnit[];
  disposables: THREE.CanvasTexture[];
  updateTraffic: (
    dt: number,
    elapsed: number,
    fuelMult: number,
    wantedLevel: number,
    circulado: boolean,
    scanRange: number
  ) => void;
}

function makeLandmarkSign(
  text: string,
  bg: string,
  fg: string,
  border: string,
  disposables: THREE.CanvasTexture[]
): THREE.CanvasTexture {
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
  ctx.font = 'bold 46px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  disposables.push(tex);
  return tex;
}

function buildTrafficVehicle(
  bodyColor: number,
  roofColor: number,
  isBus = false,
  isPolice = false
): {
  group: THREE.Group;
  redMat?: THREE.MeshStandardMaterial;
  blueMat?: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.35, metalness: 0.32 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.4, metalness: 0.15 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x3b5868, roughness: 0.18, metalness: 0.6 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.92 });

  if (isBus) {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(7.0, 2.2, 2.2), bodyMat);
    hull.position.y = 1.45;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(7.06, 0.42, 2.24), roofMat);
    stripe.position.y = 0.98;
    const wins = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.72, 2.25), glassMat);
    wins.position.y = 1.9;
    const wGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.28, 8);
    wGeo.rotateX(Math.PI / 2);
    [[-2.2, -1.05], [2.1, -1.05], [-2.2, 1.05], [2.1, 1.05]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(wGeo, tireMat);
      w.position.set(wx, 0.42, wz);
      group.add(w);
    });
    group.add(hull, stripe, wins);
    return { group };
  }

  const hull = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.72, 1.82), bodyMat);
  hull.position.y = 0.7;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.64, 1.62), glassMat);
  cabin.position.set(-0.1, 1.3, 0);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.16, 1.68), roofMat);
  roof.position.set(-0.1, 1.66, 0);
  const wGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.24, 8);
  wGeo.rotateX(Math.PI / 2);
  [[-1.35, -0.88], [1.35, -0.88], [-1.35, 0.88], [1.35, 0.88]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(wGeo, tireMat);
    w.position.set(wx, 0.35, wz);
    group.add(w);
  });
  group.add(hull, cabin, roof);

  if (isPolice) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(4.36, 0.25, 1.86),
      new THREE.MeshStandardMaterial({ color: 0x21589c, roughness: 0.5 })
    );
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
    const barR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.52), redMat);
    barR.position.set(-0.1, 1.82, -0.32);
    const barB = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.52), blueMat);
    barB.position.set(-0.1, 1.82, 0.32);
    group.add(stripe, barR, barB);
    return { group, redMat, blueMat };
  }

  return { group };
}

export function buildOuterDistricts(
  sceneGroup: THREE.Group,
  streetLampBulbs: THREE.MeshStandardMaterial[],
  creamTrimMat: THREE.MeshStandardMaterial
): OuterDistrictsRefs {
  const outerColliders: BoxCollider[] = [];
  const disposables: THREE.CanvasTexture[] = [];

  const plazaMat = new THREE.MeshStandardMaterial({ color: 0xc8b9a0, roughness: 0.92 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x2f353b, roughness: 0.45, metalness: 0.72 });
  const solarMat = new THREE.MeshStandardMaterial({ color: 0x1e3554, roughness: 0.22, metalness: 0.7 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xc93b2e, roughness: 0.6 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x3f7d47, roughness: 0.74 });
  const tealMat = new THREE.MeshStandardMaterial({ color: 0x3c9199, roughness: 0.76 });
  const coralMat = new THREE.MeshStandardMaterial({ color: 0xde8268, roughness: 0.85 });
  const ochreMat = new THREE.MeshStandardMaterial({ color: 0xe0b35e, roughness: 0.84 });
  const slateMat = new THREE.MeshStandardMaterial({ color: 0x5c6d7a, roughness: 0.72 });

  const addSign = (
    parent: THREE.Object3D,
    text: string,
    bg: string,
    fg: string,
    border: string,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    rotY = 0
  ) => {
    const tex = makeLandmarkSign(text, bg, fg, border, disposables);
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 0.2),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 })
    );
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    parent.add(mesh);
  };

  const addCollider = (cx: number, cz: number, w: number, d: number) => {
    outerColliders.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
    });
  };

  // ── 1. PIQUERA MIRAMAR (-210, 4.4) — modern shaded solar shelter ──
  const miramar = new THREE.Group();
  miramar.position.set(-210, 0, -6.5);
  const mirPad = new THREE.Mesh(new THREE.BoxGeometry(20, 0.22, 10), plazaMat);
  mirPad.position.y = 0.11;
  mirPad.receiveShadow = true;
  const mirWall = new THREE.Mesh(new THREE.BoxGeometry(16, 4.2, 6.2), new THREE.MeshStandardMaterial({ color: 0xede6d8, roughness: 0.85 }));
  mirWall.position.set(0, 2.1, -1.2);
  mirWall.castShadow = true;
  const mirCanopy = new THREE.Mesh(new THREE.BoxGeometry(19, 0.35, 9.2), solarMat);
  mirCanopy.position.set(0, 4.45, 0);
  mirCanopy.castShadow = true;
  addSign(miramar, 'PIQUERA MIRAMAR', '#1e3554', '#f9f0de', '#f2c464', 8.8, 1.5, 0, 5.4, 4.65);
  const mirCar = buildTrafficVehicle(0x2b8b91, 0xf4ecdc);
  mirCar.group.position.set(-5.8, 0, 5.2);
  miramar.add(mirPad, mirWall, mirCanopy, mirCar.group);
  sceneGroup.add(miramar);
  addCollider(-210, -7.7, 16, 6.2);

  // ── 2. CUPET AUTOPISTA OESTE (-210, -220) ──
  const cupetW = new THREE.Group();
  cupetW.position.set(-210, 0, -234);
  const cwPad = new THREE.Mesh(new THREE.BoxGeometry(24, 0.2, 16), plazaMat);
  cwPad.position.y = 0.1;
  const cwKiosk = new THREE.Mesh(new THREE.BoxGeometry(16, 4.6, 6), creamTrimMat);
  cwKiosk.position.set(0, 2.3, -4);
  cwKiosk.castShadow = true;
  const cwCanopy = new THREE.Mesh(new THREE.BoxGeometry(20, 0.55, 8.5), redMat);
  cwCanopy.position.set(0, 5.2, 3.2);
  cwCanopy.castShadow = true;
  const cwTrim = new THREE.Mesh(new THREE.BoxGeometry(20.3, 0.2, 8.8), creamTrimMat);
  cwTrim.position.set(0, 5.55, 3.2);
  [-7.5, 7.5].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5.2, 0.6), creamTrimMat);
    col.position.set(px, 2.6, 3.2);
    const pump = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.7, 0.65), darkMetalMat);
    pump.position.set(px * 0.45, 0.85, 3.2);
    cupetW.add(col, pump);
  });
  addSign(cupetW, 'CUPET AUTOPISTA', '#c93b2e', '#ffffff', '#f2c464', 9.2, 1.55, 0, 6.5, 7.5);
  cupetW.add(cwPad, cwKiosk, cwCanopy, cwTrim);
  sceneGroup.add(cupetW);
  addCollider(-210, -238, 16, 6);

  // ── 3. DEPÓSITO MARIANAO (-390, -230) ──
  const depM = new THREE.Group();
  depM.position.set(-390, 0, -243);
  const dmHall = new THREE.Mesh(new THREE.BoxGeometry(22, 6.8, 12), slateMat);
  dmHall.position.y = 3.4;
  dmHall.castShadow = true;
  const dmRoof = new THREE.Mesh(new THREE.BoxGeometry(22.8, 0.5, 12.8), redMat);
  dmRoof.position.y = 7.0;
  [[-6, 7.5], [-3.8, 7.5], [5.8, 7.4]].forEach(([cx, cz]) => {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.4, 1.5), ochreMat);
    crate.position.set(cx, 0.7, cz);
    depM.add(crate);
  });
  addSign(depM, 'DEPÓSITO MARIANAO', '#2e3840', '#f2c464', '#e05a47', 10.2, 1.65, 0, 5.2, 6.18);
  depM.add(dmHall, dmRoof);
  sceneGroup.add(depM);
  addCollider(-390, -243, 22, 12);

  // ── 4. ESQUINA 23 Y L · EL VEDADO (18, -220) ──
  const vedado = new THREE.Group();
  vedado.position.set(18, 0, -236);
  const vPlaza = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 11.8, 0.22, 18), plazaMat);
  vPlaza.position.set(0, 0.11, 8.5);
  vPlaza.receiveShadow = true;
  const vTower = new THREE.Mesh(new THREE.BoxGeometry(16, 20, 10), new THREE.MeshStandardMaterial({ color: 0xeee2cc, roughness: 0.82 }));
  vTower.position.set(0, 10, -4);
  vTower.castShadow = true;
  const vBand = new THREE.Mesh(new THREE.BoxGeometry(16.4, 1.6, 10.4), tealMat);
  vBand.position.set(0, 14.5, -4);
  const vBand2 = vBand.clone();
  vBand2.position.y = 8.0;
  const vCrown = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.7, 11.2), ochreMat);
  vCrown.position.set(0, 20.3, -4);
  const vCanopy = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.8, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0x4ba195, roughness: 0.65 }));
  vCanopy.position.set(0, 4.1, 8.5);
  const vPost = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 4.1, 10), creamTrimMat);
  vPost.position.set(0, 2.05, 8.5);
  addSign(vedado, 'VEDADO · 23 Y L', '#204a46', '#f9f0de', '#f2c464', 9.6, 1.6, 0, 5.8, 1.15);
  vedado.add(vPlaza, vTower, vBand, vBand2, vCrown, vCanopy, vPost);
  sceneGroup.add(vedado);
  addCollider(18, -240, 16, 10);

  // ── 5. PIQUERA ALAMAR (220, -220) ──
  const alamar = new THREE.Group();
  alamar.position.set(220, 0, -234);
  const alPad = new THREE.Mesh(new THREE.BoxGeometry(24, 0.22, 12), plazaMat);
  alPad.position.y = 0.11;
  const alBlock = new THREE.Mesh(new THREE.BoxGeometry(18, 8.5, 7), new THREE.MeshStandardMaterial({ color: 0xd9a05b, roughness: 0.86 }));
  alBlock.position.set(0, 4.25, -2.5);
  alBlock.castShadow = true;
  const alRoof = new THREE.Mesh(new THREE.BoxGeometry(22, 0.45, 7.5), tealMat);
  alRoof.position.set(0, 4.4, 3.8);
  const alBus = buildTrafficVehicle(0xe6e0d2, 0xc24933, true);
  alBus.group.position.set(-4.5, 0, 6.4);
  addSign(alamar, 'PIQUERA ALAMAR', '#2b474d', '#f9f0de', '#e5ab47', 9.4, 1.55, 0, 6.2, 1.12);
  alamar.add(alPad, alBlock, alRoof, alBus.group);
  sceneGroup.add(alamar);
  addCollider(220, -236.5, 18, 7);

  // ── 6. CASA DE MAYELÍN · ALAMAR (390, -220) ──
  const mayelin = new THREE.Group();
  mayelin.position.set(390, 0, -233);
  const myBody = new THREE.Mesh(new THREE.BoxGeometry(14, 6.4, 9), coralMat);
  myBody.position.y = 3.2;
  myBody.castShadow = true;
  const myTrim = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.45, 9.5), creamTrimMat);
  myTrim.position.y = 6.5;
  const myBalcony = new THREE.Mesh(new THREE.BoxGeometry(10, 0.28, 2.6), creamTrimMat);
  myBalcony.position.set(0, 3.4, 5.2);
  const myTank = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.9, 10), darkMetalMat);
  myTank.position.set(4.2, 7.6, -1.8);
  addSign(mayelin, 'CASA MAYELÍN', '#592b24', '#f9f0de', '#f2c464', 8.2, 1.45, 0, 4.9, 4.65);
  mayelin.add(myBody, myTrim, myBalcony, myTank);
  sceneGroup.add(mayelin);
  addCollider(390, -233, 14, 9);

  // ── 7. AGRO GUANABACOA (220, 4.4) ──
  const agroG = new THREE.Group();
  agroG.position.set(220, 0, -9.5);
  const agBase = new THREE.Mesh(new THREE.BoxGeometry(22, 0.25, 12), plazaMat);
  agBase.position.y = 0.12;
  const agRoof = new THREE.Mesh(new THREE.BoxGeometry(23, 0.45, 13), greenMat);
  agRoof.position.y = 4.5;
  agRoof.castShadow = true;
  [[-9.5, -4.8], [9.5, -4.8], [-9.5, 4.8], [9.5, 4.8]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.5, 0.45), creamTrimMat);
    post.position.set(px, 2.25, pz);
    agroG.add(post);
  });
  [0xd96b43, 0x5ca34d, 0xe5b84b, 0xc94236, 0x739c4c].forEach((cc, i) => {
    const stall = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.15, 2.2),
      new THREE.MeshStandardMaterial({ color: cc, roughness: 0.85 })
    );
    stall.position.set(-7.2 + i * 3.6, 0.72, 0);
    agroG.add(stall);
  });
  addSign(agroG, 'AGRO GUANABACOA', '#2e5d34', '#f8f2e4', '#e5b84b', 9.6, 1.55, 0, 5.4, 6.6);
  agroG.add(agBase, agRoof);
  sceneGroup.add(agroG);
  addCollider(220, -9.5, 20, 8);

  // ── 8. ALMACÉN PORTUARIO ESTE (395, 10.0) ──
  const puerto = new THREE.Group();
  puerto.position.set(395, 0, 22);
  const cColors = [0xc94236, 0x2b7e8c, 0xd89f3c, 0x4b6e8c, 0xc96538];
  [
    [-6, 1.5, 0], [0.5, 1.5, 0], [7, 1.5, 0],
    [-6, 4.5, 0], [7, 4.5, 0],
  ].forEach(([cx, cy, cz], i) => {
    const cont = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 2.9, 3.2),
      new THREE.MeshStandardMaterial({ color: cColors[i], roughness: 0.65, metalness: 0.25 })
    );
    cont.position.set(cx, cy, cz);
    cont.castShadow = true;
    puerto.add(cont);
  });
  addSign(puerto, 'PUERTO ESTE', '#1f3644', '#f9f0de', '#f2c464', 8.2, 1.45, 0.5, 4.2, -1.9, Math.PI);
  sceneGroup.add(puerto);
  addCollider(395, 22, 19, 3.6);

  // ── 9. LA PUNTILLA · MALECÓN OESTE (-210, 36.2) ──
  const puntilla = new THREE.Group();
  puntilla.position.set(-210, 0, 42.2);
  const lhBase = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.3, 1.6, 10), creamTrimMat);
  lhBase.position.y = 0.8;
  const lhShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.1, 13.5, 10), creamTrimMat);
  lhShaft.position.y = 8.2;
  lhShaft.castShadow = true;
  const lhStripe = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.88, 3.4, 10), redMat);
  lhStripe.position.y = 8.2;
  const lhCap = new THREE.Mesh(
    new THREE.ConeGeometry(2.1, 2.4, 10),
    new THREE.MeshStandardMaterial({ color: 0xf2c464, emissive: 0xffd06e, emissiveIntensity: 0.8 })
  );
  lhCap.position.y = 16.0;
  addSign(puntilla, 'LA PUNTILLA', '#1d4f63', '#f9f0de', '#f2c464', 7.2, 1.35, 0, 3.6, -2.9, Math.PI);
  puntilla.add(lhBase, lhShaft, lhStripe, lhCap);
  sceneGroup.add(puntilla);
  addCollider(-210, 42.2, 6, 6);

  // ── 10. COSTA ESTE · PLAYA (220, 36.2) ──
  const costaE = new THREE.Group();
  costaE.position.set(220, 0, 42.0);
  const ceFloor = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 6.2, 0.4, 8), plazaMat);
  ceFloor.position.y = 0.2;
  const ceRoof = new THREE.Mesh(new THREE.ConeGeometry(6.6, 3.2, 8), tealMat);
  ceRoof.position.y = 5.4;
  ceRoof.castShadow = true;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 4.0, 6), creamTrimMat);
    p.position.set(Math.cos(a) * 4.4, 2.1, Math.sin(a) * 4.4);
    costaE.add(p);
  }
  addSign(costaE, 'COSTA ESTE', '#1f5c63', '#f9f0de', '#f2c464', 7.0, 1.3, 0, 3.9, -4.6, Math.PI);
  costaE.add(ceFloor, ceRoof);
  sceneGroup.add(costaE);

  // ── 11. Instanced Highway Streetlamps (react automatically to blackout!) ──
  const lampSpots: Array<[number, number]> = [];
  for (let x = -460; x <= 460; x += 52) {
    if (Math.abs(x) < 62) continue;
    lampSpots.push([x, 39.2]);
    lampSpots.push([x, -214.0]);
    lampSpots.push([x, -1.0]);
  }
  const poleGeo = new THREE.CylinderGeometry(0.12, 0.16, 6.2, 6);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x3b4248, roughness: 0.5, metalness: 0.65 });
  const bulbGeo = new THREE.SphereGeometry(0.28, 6, 6);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff2cc,
    emissive: 0xffc864,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  streetLampBulbs.push(bulbMat);

  const polesInst = new THREE.InstancedMesh(poleGeo, poleMat, lampSpots.length);
  const bulbsInst = new THREE.InstancedMesh(bulbGeo, bulbMat, lampSpots.length);
  const dummy = new THREE.Object3D();
  lampSpots.forEach(([lx, lz], i) => {
    dummy.position.set(lx, 3.1, lz);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    polesInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lx, 6.35, lz);
    dummy.updateMatrix();
    bulbsInst.setMatrixAt(i, dummy.matrix);
  });
  polesInst.instanceMatrix.needsUpdate = true;
  polesInst.computeBoundingSphere();
  bulbsInst.instanceMatrix.needsUpdate = true;
  bulbsInst.computeBoundingSphere();
  sceneGroup.add(polesInst, bulbsInst);

  // ── 12. Dynamic Outer City Traffic (almendrones & guaguas spanning ±485m) ──
  const trafficSpecs: Array<{
    col: number;
    roof: number;
    bus?: boolean;
    axis: 'x' | 'z';
    lane: number;
    start: number;
    speed: number;
    dir: 1 | -1;
  }> = [
    // Autopista Nacional (z = -220)
    { col: 0xe6e0d2, roof: 0xc24933, bus: true, axis: 'x', lane: -222.2, start: -320, speed: 15.5, dir: 1 },
    { col: 0xc94236, roof: 0xf4ecdc, axis: 'x', lane: -217.8, start: 260, speed: 22.0, dir: -1 },
    { col: 0x2b8b91, roof: 0xf4ecdc, axis: 'x', lane: -222.2, start: 90, speed: 20.0, dir: 1 },
    // Avenida Principal (z = 4.4) outer cruisers
    { col: 0xd9a05b, roof: 0xf4ecdc, axis: 'x', lane: 6.2, start: -280, speed: 16.0, dir: 1 },
    { col: 0x5c94c2, roof: 0xf4ecdc, axis: 'x', lane: 2.6, start: 310, speed: 17.5, dir: -1 },
    // Malecón full coastline (z = 36.2)
    { col: 0xe6e0d2, roof: 0x2b8b91, bus: true, axis: 'x', lane: 34.4, start: -240, speed: 12.5, dir: 1 },
    { col: 0xde8268, roof: 0xf4ecdc, axis: 'x', lane: 38.0, start: 290, speed: 19.0, dir: -1 },
    // North-South Avenues (Miramar & Vía Monumental)
    { col: 0x62a856, roof: 0xf4ecdc, axis: 'z', lane: -207.5, start: -150, speed: 16.5, dir: 1 },
    { col: 0xe0b35e, roof: 0xf4ecdc, axis: 'z', lane: -212.5, start: -340, speed: 18.0, dir: -1 },
    { col: 0x4ba195, roof: 0xf4ecdc, axis: 'z', lane: 217.5, start: -120, speed: 16.0, dir: 1 },
    { col: 0xe6e0d2, roof: 0xc24933, bus: true, axis: 'z', lane: 222.5, start: -380, speed: 13.5, dir: -1 },
  ];

  const trafficVehicles: TrafficUnit[] = trafficSpecs.map((spec) => {
    const v = buildTrafficVehicle(spec.col, spec.roof, spec.bus);
    if (spec.axis === 'x') {
      v.group.position.set(spec.start, 0, spec.lane);
      v.group.rotation.y = spec.dir === 1 ? 0 : Math.PI;
    } else {
      v.group.position.set(spec.lane, 0, spec.start);
      v.group.rotation.y = spec.dir === 1 ? -Math.PI / 2 : Math.PI / 2;
    }
    sceneGroup.add(v.group);
    return {
      mesh: v.group,
      axis: spec.axis,
      speed: spec.speed,
      dir: spec.dir,
      minBound: spec.axis === 'x' ? -485 : -435,
      maxBound: spec.axis === 'x' ? 485 : 22,
      lanePos: spec.lane,
      isBus: Boolean(spec.bus),
    };
  });

  // ── 13. Outer PNR Highway Patrols (Autopista Nacional & Avenida Principal) ──
  const patrolSpecs: Array<{
    axis: 'x' | 'z';
    lane: number;
    start: number;
    speedBase: number;
    dir: 1 | -1;
  }> = [
    { axis: 'x', lane: -217.8, start: -120, speedBase: 14.0, dir: 1 },
    { axis: 'x', lane: -31.0, start: 220, speedBase: 12.5, dir: -1 },
  ];

  const outerPatrols: OuterPatrolUnit[] = patrolSpecs.map((spec) => {
    const p = buildTrafficVehicle(0xf4f6f8, 0xf4f6f8, false, true);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.94, 1.0, 32),
      new THREE.MeshBasicMaterial({
        color: 0xe8483a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.09;
    ring.visible = false;
    p.group.add(ring);
    if (spec.axis === 'x') {
      p.group.position.set(spec.start, 0, spec.lane);
      p.group.rotation.y = spec.dir === 1 ? 0 : Math.PI;
    } else {
      p.group.position.set(spec.lane, 0, spec.start);
      p.group.rotation.y = spec.dir === 1 ? -Math.PI / 2 : Math.PI / 2;
    }
    sceneGroup.add(p.group);
    return {
      group: p.group,
      redMat: p.redMat!,
      blueMat: p.blueMat!,
      scanRing: ring,
      axis: spec.axis,
      speedBase: spec.speedBase,
      dir: spec.dir,
      minBound: -485,
      maxBound: 485,
      lanePos: spec.lane,
    };
  });

  const updateTraffic = (
    dt: number,
    elapsed: number,
    fuelMult: number,
    wantedLevel: number,
    circulado: boolean,
    scanRange: number
  ) => {
    for (const tv of trafficVehicles) {
      const step = tv.speed * fuelMult * tv.dir * dt;
      if (tv.axis === 'x') {
        tv.mesh.position.x += step;
        if (tv.dir === 1 && tv.mesh.position.x > tv.maxBound) tv.mesh.position.x = tv.minBound;
        if (tv.dir === -1 && tv.mesh.position.x < tv.minBound) tv.mesh.position.x = tv.maxBound;
      } else {
        tv.mesh.position.z += step;
        if (tv.dir === 1 && tv.mesh.position.z > tv.maxBound) tv.mesh.position.z = tv.minBound;
        if (tv.dir === -1 && tv.mesh.position.z < tv.minBound) tv.mesh.position.z = tv.maxBound;
      }
      if (tv.isBus) {
        tv.mesh.position.y = Math.sin(elapsed * 12 + tv.lanePos) * 0.015;
      }
    }

    const sirenFlip = Math.floor(elapsed * 7) % 2 === 0;
    for (const op of outerPatrols) {
      const spd = (circulado ? op.speedBase * 1.32 : op.speedBase) * fuelMult * op.dir * dt;
      if (op.axis === 'x') {
        op.group.position.x += spd;
        if (op.dir === 1 && op.group.position.x > op.maxBound) op.group.position.x = op.minBound;
        if (op.dir === -1 && op.group.position.x < op.minBound) op.group.position.x = op.maxBound;
      } else {
        op.group.position.z += spd;
        if (op.dir === 1 && op.group.position.z > op.maxBound) op.group.position.z = op.minBound;
        if (op.dir === -1 && op.group.position.z < op.minBound) op.group.position.z = op.maxBound;
      }
      op.redMat.emissiveIntensity = sirenFlip ? 2.8 : 0.25;
      op.blueMat.emissiveIntensity = sirenFlip ? 0.25 : 2.8;
      op.scanRing.visible = wantedLevel > 0;
      op.scanRing.scale.setScalar(scanRange);
      (op.scanRing.material as THREE.MeshBasicMaterial).color.setHex(
        circulado ? 0xe8483a : 0xf2c464
      );
    }
  };

  return {
    outerColliders,
    outerPatrols,
    disposables,
    updateTraffic,
  };
}
