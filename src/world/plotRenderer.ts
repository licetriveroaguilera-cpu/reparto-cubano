import * as THREE from 'three';
import { BALANCE } from '../data/balance';
import { BarrioTextures } from './textures';

export interface PlotRendererHandle {
  group: THREE.Group;
  setPhase: (phase: number, animate?: boolean) => void;
  setBlackoutLighting: (isBlackout: boolean) => void;
  update: (dt: number) => void;
  getSolarBulbPos: () => THREE.Vector3;
}

/**
 * Renders the 3-phase modular construction lot (barrio_mvp_plot_01).
 * Phase 0: Fenced empty lot with stakes and rubble.
 * Phase 1: Losa / Cimentación (concrete slab, rebar corners, cinderblock pile).
 * Phase 2: Muros y puerta (masonry walls, wooden door, shuttered window).
 * Phase 3: Placa y panel solar (roof slab, water tank, angled solar panel, backup light).
 */
export function createPlotRenderer(textures: BarrioTextures): PlotRendererHandle {
  const group = new THREE.Group();
  group.position.set(BALANCE.PLOT_CENTER_POS.x, 0, BALANCE.PLOT_CENTER_POS.z);

  // Materials with distinct roughness/metalness contrast
  const dirtMat = new THREE.MeshStandardMaterial({ color: 0x7c7159, roughness: 0.96, metalness: 0.0 });
  const woodFenceMat = new THREE.MeshStandardMaterial({ color: 0x856347, roughness: 0.88, metalness: 0.0 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xb7b3a9, roughness: 0.9, metalness: 0.04 });
  const brickMat = new THREE.MeshStandardMaterial({ color: 0xc9bca8, roughness: 0.86, metalness: 0.02 });
  const terracottaTrimMat = new THREE.MeshStandardMaterial({ color: 0xb85842, roughness: 0.72, metalness: 0.05 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x565f66, roughness: 0.35, metalness: 0.82 });
  const doorWoodMat = new THREE.MeshStandardMaterial({ color: 0x5e3b24, roughness: 0.76, metalness: 0.04 });
  const shutterTealMat = new THREE.MeshStandardMaterial({ color: 0x2d686b, roughness: 0.58, metalness: 0.12 });
  const tankMat = new THREE.MeshStandardMaterial({ color: 0x224663, roughness: 0.42, metalness: 0.18 });
  const solarGlassMat = new THREE.MeshStandardMaterial({
    map: textures.solarPanel,
    roughness: 0.18,
    metalness: 0.65,
  });
  const solarFrameMat = new THREE.MeshStandardMaterial({ color: 0xd0d6da, roughness: 0.25, metalness: 0.88 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c2,
    emissive: 0xffc660,
    emissiveIntensity: 0.15,
    roughness: 0.2,
    metalness: 0.05,
  });

  // Base lot ground pad (slightly elevated to prevent Z-fighting)
  const groundPad = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.12, 7.6), dirtMat);
  groundPad.position.y = 0.06;
  groundPad.receiveShadow = true;
  group.add(groundPad);

  // Perimeter wooden/zinc fence with front gate gap
  const fencePosts = new THREE.Group();
  const postPositions: Array<[number, number]> = [
    [-4.3, -3.7], [-2.2, -3.7], [0, -3.7], [2.2, -3.7], [4.3, -3.7],
    [-4.3, -1.2], [-4.3, 1.3], [-4.3, 3.7],
    [4.3, -1.2], [4.3, 1.3], [4.3, 3.7],
    [-2.4, 3.7], [2.4, 3.7],
  ];
  const postGeo = new THREE.BoxGeometry(0.18, 1.15, 0.18);
  postPositions.forEach(([px, pz]) => {
    const post = new THREE.Mesh(postGeo, woodFenceMat);
    post.position.set(px, 0.62, pz);
    post.castShadow = true;
    fencePosts.add(post);
  });

  // Fence rails
  const backRail = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.14, 0.08), woodFenceMat);
  backRail.position.set(0, 0.9, -3.7);
  const backRailLow = backRail.clone();
  backRailLow.position.y = 0.45;
  const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 7.4), woodFenceMat);
  leftRail.position.set(-4.3, 0.9, 0);
  const leftRailLow = leftRail.clone();
  leftRailLow.position.y = 0.45;
  const rightRail = leftRail.clone();
  rightRail.position.x = 4.3;
  const rightRailLow = leftRailLow.clone();
  rightRailLow.position.x = 4.3;
  const frontLeftRail = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 0.08), woodFenceMat);
  frontLeftRail.position.set(-3.3, 0.9, 3.7);
  const frontRightRail = frontLeftRail.clone();
  frontRightRail.position.x = 3.3;

  fencePosts.add(backRail, backRailLow, leftRail, leftRailLow, rightRail, rightRailLow, frontLeftRail, frontRightRail);
  group.add(fencePosts);

  // Signboard next to entrance
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.75, 6), woodFenceMat);
  signPost.position.set(-2.2, 0.92, 3.9);
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.68, 0.08),
    new THREE.MeshStandardMaterial({ map: textures.plotSign, roughness: 0.78 })
  );
  signBoard.position.set(-2.2, 1.72, 3.92);
  signBoard.castShadow = true;
  group.add(signPost, signBoard);

  // Phase 0 rubble & tufts (hidden after phase 1)
  const phase0Group = new THREE.Group();
  const rockGeo = new THREE.DodecahedronGeometry(0.28, 0);
  [
    [-1.4, 0.2, 1.1],
    [1.6, 0.18, -0.9],
    [-0.2, 0.16, -1.6],
    [2.1, 0.22, 1.4],
  ].forEach(([rx, ry, rz], idx) => {
    const rock = new THREE.Mesh(rockGeo, concreteMat);
    rock.position.set(rx, ry, rz);
    rock.scale.set(1.2 - idx * 0.1, 0.55, 0.9 + idx * 0.12);
    phase0Group.add(rock);
  });
  group.add(phase0Group);

  // Phase 1: Losa / Cimentación
  const phase1Group = new THREE.Group();
  const slab = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.36, 5.2), concreteMat);
  slab.position.set(0, 0.24, -0.3);
  slab.receiveShadow = true;
  slab.castShadow = true;
  phase1Group.add(slab);

  // Entry concrete step
  const step = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.2, 0.75), concreteMat);
  step.position.set(0, 0.16, 2.65);
  step.receiveShadow = true;
  phase1Group.add(step);

  // Corner rebar bundles (metal contrast)
  const rebarGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.25, 5);
  [
    [-2.85, -2.55], [2.85, -2.55], [-2.85, 1.95], [2.85, 1.95],
  ].forEach(([rx, rz]) => {
    for (let i = 0; i < 3; i++) {
      const bar = new THREE.Mesh(rebarGeo, steelMat);
      bar.position.set(rx + (i - 1) * 0.09, 0.96, rz + (i % 2) * 0.06);
      phase1Group.add(bar);
    }
  });

  // Stack of cinderblocks waiting for Phase 2
  const blockGeo = new THREE.BoxGeometry(0.42, 0.22, 0.22);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const blk = new THREE.Mesh(blockGeo, concreteMat);
      blk.position.set(2.15, 0.53 + row * 0.24, -1.6 + col * 0.26);
      blk.castShadow = true;
      phase1Group.add(blk);
    }
  }
  phase1Group.visible = false;
  group.add(phase1Group);

  // Phase 2: Muros y puerta
  const phase2Group = new THREE.Group();
  const wallH = 2.65;
  const wallY = 0.42 + wallH / 2;

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.1, wallH, 0.26), brickMat);
  backWall.position.set(0, wallY, -2.65);
  backWall.castShadow = true;
  backWall.receiveShadow = true;

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, wallH, 4.7), brickMat);
  leftWall.position.set(-2.92, wallY, -0.3);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, wallH, 4.7), brickMat);
  rightWall.position.set(2.92, wallY, -0.3);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;

  // Front wall split around doorway
  const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(2.35, wallH, 0.26), brickMat);
  frontLeft.position.set(-1.86, wallY, 2.02);
  frontLeft.castShadow = true;
  const frontRight = new THREE.Mesh(new THREE.BoxGeometry(2.35, wallH, 0.26), brickMat);
  frontRight.position.set(1.86, wallY, 2.02);
  frontRight.castShadow = true;
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.58, 0.26), brickMat);
  doorHeader.position.set(0, 0.42 + wallH - 0.29, 2.02);

  // Wooden door with brass handle
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.05, 0.1), doorWoodMat);
  door.position.set(0, 1.46, 1.98);
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xe6be63, metalness: 0.9, roughness: 0.22 })
  );
  knob.position.set(0.42, 1.42, 2.07);

  // Shuttered colonial windows
  const winL = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.14), shutterTealMat);
  winL.position.set(-1.85, 1.92, 2.12);
  const winR = winL.clone();
  winR.position.x = 1.85;

  // Painted base dado band
  const dadoBack = new THREE.Mesh(new THREE.BoxGeometry(6.16, 0.72, 0.3), terracottaTrimMat);
  dadoBack.position.set(0, 0.78, -2.65);
  const dadoLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.72, 4.74), terracottaTrimMat);
  dadoLeft.position.set(-2.92, 0.78, -0.3);
  const dadoRight = dadoLeft.clone();
  dadoRight.position.x = 2.92;

  phase2Group.add(
    backWall, leftWall, rightWall,
    frontLeft, frontRight, doorHeader,
    door, knob, winL, winR,
    dadoBack, dadoLeft, dadoRight
  );
  phase2Group.visible = false;
  group.add(phase2Group);

  // Phase 3: Placa, tanque de agua y panel solar
  const phase3Group = new THREE.Group();
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(6.65, 0.32, 5.45), concreteMat);
  roofSlab.position.set(0, 3.23, -0.3);
  roofSlab.castShadow = true;
  roofSlab.receiveShadow = true;

  // Low parapet lip
  const parapetBack = new THREE.Mesh(new THREE.BoxGeometry(6.65, 0.34, 0.2), terracottaTrimMat);
  parapetBack.position.set(0, 3.56, -2.92);
  const parapetFront = parapetBack.clone();
  parapetFront.position.z = 2.32;
  const parapetLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.34, 5.45), terracottaTrimMat);
  parapetLeft.position.set(-3.22, 3.56, -0.3);
  const parapetRight = parapetLeft.clone();
  parapetRight.position.x = 3.22;

  // Rooftop water tank (tanque elevado)
  const tankStand = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.55, 1.15), steelMat);
  tankStand.position.set(-1.95, 3.66, -1.65);
  const tankBody = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.25, 12), tankMat);
  tankBody.position.set(-1.95, 4.55, -1.65);
  tankBody.castShadow = true;
  const tankLid = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 12), tankMat);
  tankLid.position.set(-1.95, 5.2, -1.65);

  // Angled monocrystalline solar panel array
  const solarMount = new THREE.Group();
  solarMount.position.set(1.1, 3.39, -0.65);
  const legF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.08), steelMat);
  legF.position.set(-1.05, 0.26, 0.62);
  const legFR = legF.clone();
  legFR.position.x = 1.05;
  const legB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.08, 0.08), steelMat);
  legB.position.set(-1.05, 0.54, -0.62);
  const legBR = legB.clone();
  legBR.position.x = 1.05;

  const panelFrame = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.09, 1.85), solarFrameMat);
  panelFrame.position.set(0, 0.72, 0);
  panelFrame.rotation.x = 0.36;
  panelFrame.castShadow = true;

  const panelCells = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.04, 1.68), solarGlassMat);
  panelCells.position.set(0, 0.75, 0);
  panelCells.rotation.x = 0.36;

  // Inverter battery wall box
  const inverterBox = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.68, 0.22), solarFrameMat);
  inverterBox.position.set(1.9, 1.75, 2.24);

  solarMount.add(legF, legFR, legB, legBR, panelFrame, panelCells);

  // Porch backup solar light fixture above door
  const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.42), steelMat);
  lampArm.position.set(0, 2.86, 2.34);
  const solarBulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), bulbMat);
  solarBulb.position.set(0, 2.74, 2.52);

  const solarLight = new THREE.PointLight(0xffd27a, 0, 14, 1.6);
  solarLight.position.set(0, 2.72, 2.8);

  phase3Group.add(
    roofSlab, parapetBack, parapetFront, parapetLeft, parapetRight,
    tankStand, tankBody, tankLid,
    solarMount, inverterBox, lampArm, solarBulb, solarLight
  );
  phase3Group.visible = false;
  group.add(phase3Group);

  let currentPhase = 0;
  let isBlackoutNow = false;
  let popProgress = 1;
  let activePopGroup: THREE.Group | null = null;

  function applyLighting(): void {
    const solarActive = currentPhase >= 3;
    const glow = solarActive && isBlackoutNow;
    bulbMat.emissiveIntensity = glow ? 2.4 : solarActive ? 0.35 : 0.0;
    solarLight.intensity = glow ? 3.8 : 0;
  }

  function setPhase(phase: number, animate = false): void {
    const clamped = Math.max(0, Math.min(3, Math.floor(phase)));
    const upgraded = animate && clamped > currentPhase;
    currentPhase = clamped;

    phase0Group.visible = clamped === 0;
    phase1Group.visible = clamped >= 1;
    phase2Group.visible = clamped >= 2;
    phase3Group.visible = clamped >= 3;

    if (upgraded) {
      activePopGroup =
        clamped === 1 ? phase1Group : clamped === 2 ? phase2Group : phase3Group;
      popProgress = 0;
    }
    applyLighting();
  }

  function update(dt: number): void {
    if (activePopGroup && popProgress < 1) {
      popProgress = Math.min(1, popProgress + dt * 2.8);
      // Elastic settle curve
      const ease = 1 - Math.pow(1 - popProgress, 3);
      const scaleY = 0.25 + 0.75 * ease + Math.sin(popProgress * Math.PI) * 0.08;
      activePopGroup.scale.set(1, scaleY, 1);
      if (popProgress >= 1) {
        activePopGroup.scale.set(1, 1, 1);
        activePopGroup = null;
      }
    }
  }

  return {
    group,
    setPhase,
    setBlackoutLighting: (isBlackout: boolean) => {
      isBlackoutNow = isBlackout;
      applyLighting();
    },
    update,
    getSolarBulbPos: () => new THREE.Vector3(BALANCE.PLOT_CENTER_POS.x, 2.7, BALANCE.PLOT_CENTER_POS.z + 2.6),
  };
}
