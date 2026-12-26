import * as THREE from 'three';
import { BoxCollider } from '../data/balance';
import { EXTRA_PLOTS } from '../data/expansionContent';

export interface BarrioLifeRefs {
  colliders: BoxCollider[];
  disposables: THREE.CanvasTexture[];
  updateLife: (dt: number, elapsed: number) => void;
}

interface Walker {
  group: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  axis: 'x' | 'z';
  lane: number;
  min: number;
  max: number;
  speed: number;
  dir: 1 | -1;
  phase: number;
}

interface DogWalker {
  group: THREE.Group;
  baseX: number;
  baseZ: number;
  radius: number;
  speed: number;
  phase: number;
}

function makeCubanSign(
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
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  disposables.push(tex);
  return tex;
}

function makeNeighbor(shirtHex: number, pantsHex: number, skinHex: number, scale = 1): {
  group: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
} {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.8 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.78 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsHex, roughness: 0.85 });

  const legGeo = new THREE.BoxGeometry(0.18, 0.58, 0.18);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.12, 0.29, 0);
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.12, 0.29, 0);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.26), shirtMat);
  torso.position.y = 0.88;
  torso.castShadow = true;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), skinMat);
  head.position.y = 1.38;
  const hair = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.12, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x241d19, roughness: 0.9 })
  );
  hair.position.y = 1.54;

  group.add(leftLeg, rightLeg, torso, head, hair);
  group.scale.setScalar(scale);
  return { group, leftLeg, rightLeg };
}

function makeStrayDog(furHex: number): THREE.Group {
  const g = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: furHex, roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.68), furMat);
  body.position.y = 0.34;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.26), furMat);
  head.position.set(0, 0.46, 0.4);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.08), furMat);
  tail.position.set(0, 0.48, -0.36);
  tail.rotation.x = -0.5;
  [[-0.1, -0.22], [0.1, -0.22], [-0.1, 0.22], [0.1, 0.22]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.08), furMat);
    leg.position.set(lx, 0.12, lz);
    g.add(leg);
  });
  g.add(body, head, tail);
  return g;
}

export function buildBarrioLife(
  sceneGroup: THREE.Group,
  creamTrimMat: THREE.MeshStandardMaterial
): BarrioLifeRefs {
  const colliders: BoxCollider[] = [];
  const disposables: THREE.CanvasTexture[] = [];

  const plazaMat = new THREE.MeshStandardMaterial({ color: 0xc9baa0, roughness: 0.92 });
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xe6cfa0, roughness: 0.96 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x2f363c, roughness: 0.45, metalness: 0.72 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7f5534, roughness: 0.88 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xc94236, roughness: 0.65 });
  const tealMat = new THREE.MeshStandardMaterial({ color: 0x3b969c, roughness: 0.72 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xeca6be, roughness: 0.72 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x357ec2, roughness: 0.65 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x5c9447, roughness: 0.78 });
  const ochreMat = new THREE.MeshStandardMaterial({ color: 0xe0b258, roughness: 0.82 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.82 });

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
    const tex = makeCubanSign(text, bg, fg, border, disposables);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 0.18),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 })
    );
    board.position.set(x, y, z);
    board.rotation.y = rotY;
    parent.add(board);
  };

  const addCol = (cx: number, cz: number, w: number, d: number) => {
    colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 });
  };

  // ── 1. ESQUINA DE DOMINÓ (-17.5, -12.5) ──
  const domino = new THREE.Group();
  domino.position.set(-17.5, 0, -12.5);
  const dPad = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 4.4), plazaMat);
  dPad.position.y = 0.08;
  const dTable = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 1.5), whiteMat);
  dTable.position.y = 0.82;
  const dLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.78, 8), darkMetalMat);
  dLeg.position.y = 0.39;
  const dUmbrella = new THREE.Mesh(new THREE.ConeGeometry(2.3, 0.85, 8), tealMat);
  dUmbrella.position.y = 2.65;
  dUmbrella.castShadow = true;
  const dPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.5, 6), darkMetalMat);
  dPole.position.y = 1.3;
  [[-1.05, 0], [1.05, 0], [0, -1.05], [0, 1.05]].forEach(([sx, sz]) => {
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.48, 8), ochreMat);
    stool.position.set(sx, 0.24, sz);
    domino.add(stool);
  });
  domino.add(dPad, dTable, dLeg, dUmbrella, dPole);
  sceneGroup.add(domino);

  // ── 2. KIOSCO DE GUARAPO (11.8, 9.8) ──
  const guarapo = new THREE.Group();
  guarapo.position.set(11.8, 0, 11.4);
  const gBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.4, 2.6), greenMat);
  gBase.position.y = 1.2;
  gBase.castShadow = true;
  const gRoof = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.28, 3.2), ochreMat);
  gRoof.position.y = 2.55;
  addSign(guarapo, 'GUARAPO FRÍO', '#2e5d34', '#f9f0de', '#f2c464', 3.4, 0.65, 0, 3.05, -1.35, Math.PI);
  guarapo.add(gBase, gRoof);
  sceneGroup.add(guarapo);
  addCol(11.8, 11.4, 3.8, 2.6);

  // ── 3. CANCHA DE PELOTA / BASKET (8.5, -21.0) ──
  const cancha = new THREE.Group();
  cancha.position.set(8.5, 0, -21.0);
  const court = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 0.08, 6.4),
    new THREE.MeshStandardMaterial({ color: 0x3b6e75, roughness: 0.9 })
  );
  court.position.y = 0.04;
  court.receiveShadow = true;
  const courtBorder = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.04, 6.7), whiteMat);
  courtBorder.position.y = 0.02;
  const hoopPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 6), darkMetalMat);
  hoopPost.position.set(4.1, 1.6, 0);
  const backboard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.0, 1.5), whiteMat);
  backboard.position.set(3.85, 3.0, 0);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 6, 12), redMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(3.6, 2.72, 0);
  const hoopPost2 = hoopPost.clone();
  hoopPost2.position.x = -4.1;
  const backboard2 = backboard.clone();
  backboard2.position.x = -3.85;
  const rim2 = rim.clone();
  rim2.position.x = -3.6;
  cancha.add(courtBorder, court, hoopPost, backboard, rim, hoopPost2, backboard2, rim2);
  sceneGroup.add(cancha);

  // ── 4. HELADERÍA COPPELIA (-16, -234) ──
  const coppelia = new THREE.Group();
  coppelia.position.set(-16, 0, -235);
  const cPad = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 11.0, 0.3, 18), plazaMat);
  cPad.position.y = 0.15;
  const cCore = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 3.8, 12), whiteMat);
  cCore.position.y = 2.0;
  const cDome = new THREE.Mesh(new THREE.SphereGeometry(7.2, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), pinkMat);
  cDome.position.y = 3.6;
  cDome.castShadow = true;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 4.2, 6), creamTrimMat);
    p.position.set(Math.cos(a) * 6.4, 2.1, Math.sin(a) * 6.4);
    coppelia.add(p);
  }
  addSign(coppelia, 'COPPELIA · VEDADO', '#732e4a', '#fff4f8', '#f2a7c3', 9.2, 1.5, 0, 5.2, 7.6);
  coppelia.add(cPad, cCore, cDome);
  sceneGroup.add(coppelia);
  addCol(-16, -235, 11, 11);

  // ── 5. ZONA WI-FI ETECSA (52, -233) ──
  const etecsa = new THREE.Group();
  etecsa.position.set(52, 0, -233);
  const ePad = new THREE.Mesh(new THREE.BoxGeometry(11, 0.22, 8), plazaMat);
  ePad.position.y = 0.11;
  const eKiosk = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.4, 4.2), blueMat);
  eKiosk.position.y = 1.7;
  eKiosk.castShadow = true;
  const eRoof = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.35, 5.0), whiteMat);
  eRoof.position.y = 3.55;
  const eMast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 9.5, 8), darkMetalMat);
  eMast.position.set(3.4, 4.75, 0);
  const eRing = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.45, 24),
    new THREE.MeshBasicMaterial({ color: 0x5cc5ff, side: THREE.DoubleSide })
  );
  eRing.rotation.x = Math.PI / 2;
  eRing.position.set(3.4, 9.5, 0);
  addSign(etecsa, 'WI-FI ETECSA', '#174e87', '#ffffff', '#6ac9ff', 6.8, 1.3, 0, 4.4, 2.55);
  etecsa.add(ePad, eKiosk, eRoof, eMast, eRing);
  sceneGroup.add(etecsa);
  addCol(52, -233, 6.2, 4.8);

  // ── 6. BARBERÍA EL CLÁSICO (-55, -233) ──
  const barber = new THREE.Group();
  barber.position.set(-55, 0, -233);
  const bBody = new THREE.Mesh(new THREE.BoxGeometry(10, 4.6, 6.8), ochreMat);
  bBody.position.y = 2.3;
  bBody.castShadow = true;
  const bAwning = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.35, 2.2), redMat);
  bAwning.position.set(0, 3.2, 4.1);
  const bPole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.2, 10), blueMat);
  bPole.position.set(4.5, 1.5, 3.8);
  addSign(barber, 'BARBERÍA CLÁSICA', '#2b221e', '#f9f0de', '#e07655', 7.4, 1.3, 0, 4.8, 3.55);
  barber.add(bBody, bAwning, bPole);
  sceneGroup.add(barber);
  addCol(-55, -233, 10, 6.8);

  // ── 7. POLICLÍNICO Y FARMACIA (262, -234) ──
  const clinic = new THREE.Group();
  clinic.position.set(262, 0, -234);
  const clBody = new THREE.Mesh(new THREE.BoxGeometry(16, 6.4, 9.2), whiteMat);
  clBody.position.y = 3.2;
  clBody.castShadow = true;
  const clTrim = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.5, 9.6), tealMat);
  clTrim.position.y = 6.5;
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.8, 0.3), redMat);
  crossV.position.set(0, 4.2, 4.7);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.8, 0.3), redMat);
  crossH.position.set(0, 4.2, 4.7);
  addSign(clinic, 'POLICLÍNICO · FARMACIA', '#1f5a59', '#ffffff', '#e66c65', 9.6, 1.45, 0, 7.3, 4.75);
  clinic.add(clBody, clTrim, crossV, crossH);
  sceneGroup.add(clinic);
  addCol(262, -234, 16, 9.2);

  // ── 8. ESCUELA / UNIVERSIDAD (185, -234) ──
  const school = new THREE.Group();
  school.position.set(185, 0, -234);
  const scBody = new THREE.Mesh(new THREE.BoxGeometry(15, 6.8, 9), new THREE.MeshStandardMaterial({ color: 0xedd38c, roughness: 0.85 }));
  scBody.position.y = 3.4;
  scBody.castShadow = true;
  const scRoof = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.5, 9.6), blueMat);
  scRoof.position.y = 6.9;
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 7.5, 6), whiteMat);
  flagPole.position.set(-6.5, 3.75, 5.8);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1, 0.08), blueMat);
  flag.position.set(-5.5, 6.8, 5.8);
  addSign(school, 'ESCUELA · UNIVERSIDAD', '#1f446b', '#f9f0de', '#f2c464', 9.6, 1.45, 0, 5.4, 4.65);
  school.add(scBody, scRoof, flagPole, flag);
  sceneGroup.add(school);
  addCol(185, -234, 15, 9);

  // ── 9. PONCHERA Y TALLER (-165, -233) ──
  const taller = new THREE.Group();
  taller.position.set(-165, 0, -233);
  const tHall = new THREE.Mesh(new THREE.BoxGeometry(13, 4.8, 8), new THREE.MeshStandardMaterial({ color: 0x62707a, roughness: 0.78 }));
  tHall.position.y = 2.4;
  tHall.castShadow = true;
  const tRoof = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 9.6), ochreMat);
  tRoof.position.set(0, 4.9, 0.6);
  for (let i = 0; i < 4; i++) {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.22, 6, 10), darkMetalMat);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(-4.8, 0.22 + i * 0.36, 5.2);
    taller.add(tire);
  }
  addSign(taller, 'PONCHERA · TALLER', '#2c2f33', '#f2c464', '#d99b43', 8.4, 1.4, 0, 5.8, 4.65);
  taller.add(tHall, tRoof);
  sceneGroup.add(taller);
  addCol(-165, -233, 13, 8);

  // ── 10. PANADERÍA / DULCERÍA (180, -8.5) ──
  const bakery = new THREE.Group();
  bakery.position.set(180, 0, -8.5);
  const bkBody = new THREE.Mesh(new THREE.BoxGeometry(11.5, 4.6, 7.2), new THREE.MeshStandardMaterial({ color: 0xe8a584, roughness: 0.85 }));
  bkBody.position.y = 2.3;
  bkBody.castShadow = true;
  const bkRoof = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.45, 8.0), creamTrimMat);
  bkRoof.position.y = 4.7;
  addSign(bakery, 'PANADERÍA · DULCERÍA', '#5c2e22', '#fff4e6', '#f2c464', 8.4, 1.35, 0, 3.8, 3.78);
  bakery.add(bkBody, bkRoof);
  sceneGroup.add(bakery);
  addCol(180, -8.5, 11.5, 7.2);

  // ── 11. TIENDA MLC MIRAMAR (-255, -8.5) ──
  const mlc = new THREE.Group();
  mlc.position.set(-255, 0, -8.5);
  const mBody = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 9), new THREE.MeshStandardMaterial({ color: 0xdce4e8, roughness: 0.65 }));
  mBody.position.y = 3.1;
  mBody.castShadow = true;
  const mBand = new THREE.Mesh(new THREE.BoxGeometry(16.3, 1.1, 9.3), redMat);
  mBand.position.y = 5.2;
  addSign(mlc, 'TIENDA MLC MIRAMAR', '#8a231c', '#ffffff', '#f2c464', 9.2, 1.45, 0, 7.0, 4.65);
  mlc.add(mBody, mBand);
  sceneGroup.add(mlc);
  addCol(-255, -8.5, 16, 9);

  // ── 12. FÁBRICA DE TABACO (-290, -234) ──
  const tabaco = new THREE.Group();
  tabaco.position.set(-290, 0, -234);
  const tbBody = new THREE.Mesh(new THREE.BoxGeometry(18, 7.4, 10), new THREE.MeshStandardMaterial({ color: 0x8f563b, roughness: 0.85 }));
  tbBody.position.y = 3.7;
  tbBody.castShadow = true;
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.2, 14, 10), new THREE.MeshStandardMaterial({ color: 0x6b3d29, roughness: 0.9 }));
  chimney.position.set(7.5, 7.0, -2.8);
  addSign(tabaco, 'FÁBRICA DE TABACO', '#3a2216', '#f2c464', '#de8268', 9.8, 1.5, 0, 6.0, 5.18);
  tabaco.add(tbBody, chimney);
  sceneGroup.add(tabaco);
  addCol(-290, -234, 18, 10);

  // ── 13. CAMIÓN DE MERCANCÍA EN AUTOPISTA (118, -220) ──
  const truck = new THREE.Group();
  truck.position.set(118, 0, -225.2);
  const trCargo = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.8, 2.5), whiteMat);
  trCargo.position.set(-1.0, 1.9, 0);
  trCargo.castShadow = true;
  const trCab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.1, 2.4), redMat);
  trCab.position.set(3.6, 1.55, 0);
  const trWheelGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.3, 8);
  trWheelGeo.rotateX(Math.PI / 2);
  [[-2.8, -1.2], [0.8, -1.2], [3.6, -1.2], [-2.8, 1.2], [0.8, 1.2], [3.6, 1.2]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(trWheelGeo, darkMetalMat);
    w.position.set(wx, 0.45, wz);
    truck.add(w);
  });
  truck.add(trCargo, trCab);
  sceneGroup.add(truck);

  // ── 14. 4 Extra Buyable Plots (Fenced lots with "SE VENDE" signs) ──
  EXTRA_PLOTS.forEach((plot) => {
    const g = new THREE.Group();
    g.position.set(plot.x, 0, plot.z);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(11, 0.14, 9), new THREE.MeshStandardMaterial({ color: 0x7a8a56, roughness: 0.96 }));
    pad.position.y = 0.07;
    const fenceMat = woodMat;
    [
      [0, 0.55, -4.4, 11, 0.9, 0.2],
      [-5.4, 0.55, 0, 0.2, 0.9, 9],
      [5.4, 0.55, 0, 0.2, 0.9, 9],
    ].forEach(([fx, fy, fz, fw, fh, fd]) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, fd), fenceMat);
      bar.position.set(fx, fy, fz);
      g.add(bar);
    });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.8, 6), woodMat);
    post.position.set(0, 1.4, -3.8);
    const sale = new THREE.Group();
    sale.name = `sale_${plot.id}`;
    addSign(sale, 'SE VENDE SOLAR', '#5c3c18', '#ffe399', '#f2c464', 5.2, 1.2, 0, 2.8, -3.7);
    sale.add(post);
    g.add(pad, sale);
    sceneGroup.add(g);
  });

  // ── 15. PLAYA DEL ESTE (Golden sand strip, animated waves, umbrellas, ranchón, fishing pier & boat) ──
  const beachSand = new THREE.Mesh(new THREE.BoxGeometry(240, 0.34, 15.5), sandMat);
  beachSand.position.set(140, -0.1, 51.0);
  beachSand.receiveShadow = true;
  sceneGroup.add(beachSand);

  const westBeach = new THREE.Mesh(new THREE.BoxGeometry(130, 0.34, 11.5), sandMat);
  westBeach.position.set(-125, -0.1, 49.0);
  westBeach.receiveShadow = true;
  sceneGroup.add(westBeach);

  // Beach umbrellas & ranchón at Playa del Este (x = 112, z = 48)
  const umbColors = [0xe05a47, 0x3b969c, 0xf2c464, 0xde7c9d, 0x6ba34a];
  for (let i = 0; i < 6; i++) {
    const ux = 84 + i * 16;
    const uz = 49.5 + (i % 2) * 3.4;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 6), woodMat);
    pole.position.set(ux, 1.3, uz);
    const top = new THREE.Mesh(
      new THREE.ConeGeometry(2.1, 0.9, 8),
      new THREE.MeshStandardMaterial({ color: umbColors[i % umbColors.length], roughness: 0.8 })
    );
    top.position.set(ux, 2.7, uz);
    top.castShadow = true;
    const towel = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.06, 2.1),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf6efe2 : 0x74c6b8, roughness: 0.95 })
    );
    towel.position.set(ux, 0.1, uz + 1.3);
    sceneGroup.add(pole, top, towel);
  }

  const ranchon = new THREE.Group();
  ranchon.position.set(112, 0, 47.0);
  const rRoof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.8, 8), new THREE.MeshStandardMaterial({ color: 0xbf9b5e, roughness: 0.96 }));
  rRoof.position.y = 4.6;
  rRoof.castShadow = true;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.6, 6), woodMat);
    rp.position.set(Math.cos(a) * 3.4, 1.8, Math.sin(a) * 3.4);
    ranchon.add(rp);
  }
  addSign(ranchon, 'PLAYA DEL ESTE', '#1f5e6e', '#f9f0de', '#f2c464', 6.8, 1.2, 0, 3.3, -3.6, Math.PI);
  ranchon.add(rRoof);
  sceneGroup.add(ranchon);

  // Fishing Pier (`Muelle de Pesca` at x = -110, z = 47..68)
  const pier = new THREE.Group();
  pier.position.set(-110, 0, 56);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.3, 22), woodMat);
  deck.position.y = 0.55;
  deck.castShadow = true;
  for (let pz = -9; pz <= 9; pz += 6) {
    [-2.2, 2.2].forEach((px) => {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 2.6, 6), woodMat);
      piling.position.set(px, -0.2, pz);
      pier.add(piling);
    });
  }
  addSign(pier, 'MUELLE DE PESCA', '#1d4d5e', '#f9f0de', '#74c6b8', 5.8, 1.1, 0, 2.4, -10.5, Math.PI);
  pier.add(deck);
  sceneGroup.add(pier);

  // Bobbing rowboat beside pier
  const boat = new THREE.Group();
  boat.position.set(-103.5, 0.05, 62);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.65, 4.4), tealMat);
  hull.castShadow = true;
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.5), woodMat);
  bench.position.y = 0.28;
  boat.add(hull, bench);
  sceneGroup.add(boat);

  // Gentle animated wave foam ribbons
  const waveStrips: THREE.Mesh[] = [];
  const waveMat = new THREE.MeshBasicMaterial({ color: 0xe6f8fc, transparent: true, opacity: 0.45 });
  for (let i = 0; i < 4; i++) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(520, 1.3), waveMat);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(0, -0.24, 56 + i * 11);
    sceneGroup.add(strip);
    waveStrips.push(strip);
  }

  // ── 16. Cuban Street Furniture (Bus stops, rooftop water tanks, dumpsters, bunting) ──
  // Bus stop shelters along avenues
  [
    [-12, -3.5], [14, -27.5], [-160, 0.2], [120, 0.2], [-120, -215.5], [140, -215.5],
  ].forEach(([bx, bz]) => {
    const stop = new THREE.Group();
    stop.position.set(bx, 0, bz);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 2.0), blueMat);
    roof.position.y = 2.6;
    const back = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.3, 0.12), creamTrimMat);
    back.position.set(0, 1.25, -0.85);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.55), woodMat);
    bench.position.set(0, 0.55, -0.35);
    stop.add(roof, back, bench);
    sceneGroup.add(stop);
  });

  // Elevated black/blue rooftop water tanks scattered on hero houses
  const tankMat = new THREE.MeshStandardMaterial({ color: 0x20272e, roughness: 0.6 });
  [
    [-16.4, 5.2, -7.2], [-6.8, 5.8, -6.5], [-43, 5.9, -22], [35, 6.2, 23],
  ].forEach(([tx, ty, tz]) => {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.78, 1.45, 10), tankMat);
    tank.position.set(tx, ty, tz);
    sceneGroup.add(tank);
  });

  // Street dumpsters (`contenedores`)
  const binMat = new THREE.MeshStandardMaterial({ color: 0x456e4d, roughness: 0.85 });
  [[-21, 1.0], [23, -11.5], [-36, 10.5], [44, 14.5]].forEach(([dx, dz]) => {
    const bin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 1.0), binMat);
    bin.position.set(dx, 0.55, dz);
    sceneGroup.add(bin);
  });

  // Colorful barrio bunting (`banderitas`) strung near the central block
  const buntColors = [0xe05a47, 0xf2c464, 0x3b969c, 0xf4f0e8, 0x4ba3e3];
  for (let i = 0; i < 10; i++) {
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.45, 0.06),
      new THREE.MeshStandardMaterial({ color: buntColors[i % buntColors.length], roughness: 0.7 })
    );
    flag.position.set(-4.5 + i * 0.95, 5.4 - Math.sin((i / 9) * Math.PI) * 0.55, -0.8);
    sceneGroup.add(flag);
  }

  // ── 17. Waiting Queues (Coppelia & Policlínico) ──
  const shirtPool = [0xe05a47, 0x4ba3e3, 0xf2c464, 0x74c6b8, 0xde8268, 0xf4f0e8, 0x9b86c7];
  const skinPool = [0x8c5c3e, 0xc28e67, 0x5d3924, 0xd8a882];
  for (let i = 0; i < 4; i++) {
    const q1 = makeNeighbor(shirtPool[i], 0x2f3b4c, skinPool[i % skinPool.length]);
    q1.group.position.set(-16 - 2.0 * i, 0, -225.2);
    sceneGroup.add(q1.group);

    const q2 = makeNeighbor(shirtPool[(i + 3) % shirtPool.length], 0x363b40, skinPool[(i + 1) % skinPool.length]);
    q2.group.position.set(262 + 1.8 * i, 0, -226.5);
    sceneGroup.add(q2.group);
  }

  // ── 18. Living Strolling Neighbors & Stray Dogs ──
  const walkerSpecs: Array<{ axis: 'x' | 'z'; lane: number; min: number; max: number; speed: number; dir: 1 | -1 }> = [
    { axis: 'x', lane: -0.6, min: -24, max: 14, speed: 1.9, dir: 1 },
    { axis: 'x', lane: 8.6, min: -22, max: 16, speed: 1.7, dir: -1 },
    { axis: 'x', lane: 33.4, min: -45, max: 45, speed: 2.1, dir: 1 },
    { axis: 'x', lane: 39.2, min: -55, max: 55, speed: 1.8, dir: -1 },
    { axis: 'x', lane: -15.5, min: -22, max: 6, speed: 1.6, dir: 1 },
    { axis: 'z', lane: -26.0, min: -26, max: 24, speed: 1.9, dir: 1 },
    { axis: 'z', lane: 14.2, min: -26, max: 24, speed: 2.0, dir: -1 },
    { axis: 'x', lane: -214.0, min: -70, max: 70, speed: 2.3, dir: 1 },
    { axis: 'x', lane: -226.0, min: -240, max: -140, speed: 2.2, dir: -1 },
    { axis: 'x', lane: -226.0, min: 170, max: 280, speed: 2.1, dir: 1 },
    { axis: 'x', lane: 48.0, min: 80, max: 160, speed: 1.5, dir: 1 },
    { axis: 'x', lane: 10.0, min: 160, max: 240, speed: 2.0, dir: -1 },
  ];

  const walkers: Walker[] = walkerSpecs.map((spec, idx) => {
    const n = makeNeighbor(
      shirtPool[idx % shirtPool.length],
      idx % 2 === 0 ? 0x2c3c4d : 0x453b32,
      skinPool[idx % skinPool.length]
    );
    const start = (spec.min + spec.max) * 0.5 + (idx % 3 - 1) * 5;
    if (spec.axis === 'x') {
      n.group.position.set(start, 0, spec.lane);
      n.group.rotation.y = spec.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
    } else {
      n.group.position.set(spec.lane, 0, start);
      n.group.rotation.y = spec.dir === 1 ? 0 : Math.PI;
    }
    sceneGroup.add(n.group);
    return {
      ...spec,
      group: n.group,
      leftLeg: n.leftLeg,
      rightLeg: n.rightLeg,
      phase: idx * 1.1,
    };
  });

  const dogs: DogWalker[] = [
    { group: makeStrayDog(0xc48b54), baseX: -7.5, baseZ: -17.0, radius: 3.4, speed: 0.7, phase: 0 },
    { group: makeStrayDog(0x7a573e), baseX: -3.0, baseZ: 7.5, radius: 2.8, speed: 0.85, phase: 2.1 },
    { group: makeStrayDog(0xd9be93), baseX: 106, baseZ: 51.0, radius: 4.5, speed: 0.65, phase: 4.0 },
  ];
  dogs.forEach((d) => sceneGroup.add(d.group));

  const updateLife = (dt: number, elapsed: number) => {
    for (const w of walkers) {
      w.phase += dt * 7.5;
      const swing = Math.sin(w.phase) * 0.42;
      w.leftLeg.rotation.x = swing;
      w.rightLeg.rotation.x = -swing;

      const step = w.speed * w.dir * dt;
      if (w.axis === 'x') {
        w.group.position.x += step;
        if (w.group.position.x > w.max) {
          w.dir = -1;
          w.group.rotation.y = -Math.PI / 2;
        } else if (w.group.position.x < w.min) {
          w.dir = 1;
          w.group.rotation.y = Math.PI / 2;
        }
      } else {
        w.group.position.z += step;
        if (w.group.position.z > w.max) {
          w.dir = -1;
          w.group.rotation.y = Math.PI;
        } else if (w.group.position.z < w.min) {
          w.dir = 1;
          w.group.rotation.y = 0;
        }
      }
    }

    for (const d of dogs) {
      d.phase += dt * d.speed;
      const nx = d.baseX + Math.cos(d.phase) * d.radius;
      const nz = d.baseZ + Math.sin(d.phase) * d.radius;
      const dx = nx - d.group.position.x;
      const dz = nz - d.group.position.z;
      d.group.position.set(nx, 0, nz);
      if (Math.hypot(dx, dz) > 0.001) {
        d.group.rotation.y = Math.atan2(dx, dz);
      }
    }

    boat.position.y = 0.05 + Math.sin(elapsed * 1.5) * 0.14;
    boat.rotation.z = Math.sin(elapsed * 1.1) * 0.06;

    waveStrips.forEach((ws, i) => {
      ws.position.z = 54 + i * 11 + Math.sin(elapsed * 0.9 + i * 1.3) * 1.6;
    });
  };

  return {
    colliders,
    disposables,
    updateLife,
  };
}
