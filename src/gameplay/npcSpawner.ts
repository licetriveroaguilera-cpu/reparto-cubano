import * as THREE from 'three';
import { BALANCE } from '../data/balance';
import { SaveData } from '../data/defaultPlot';
import { BarrioWorld } from '../world/barrioBuilder';

export type OrderKind = 'cafe' | 'pan';

export interface NpcBubbleSnapshot {
  id: number;
  order: OrderKind;
  screenX: number;
  screenY: number;
  visible: boolean;
  patienceRatio: number; // 0..1
  priceCup: number;
  isBonus: boolean;
  ready: boolean;
}

interface ActiveNpc {
  id: number;
  order: OrderKind;
  state: 'arriving' | 'waiting' | 'leaving';
  slotIdx: number;
  speed: number;
  walkPhase: number;
  patience: number;
  maxPatience: number;
  exitX: number;
  mesh: {
    root: THREE.Group;
    leftLeg: THREE.Group;
    rightLeg: THREE.Group;
    leftArm: THREE.Group;
    rightArm: THREE.Group;
  };
}

const QUEUE_SLOTS: Array<{ x: number; z: number }> = [
  { x: 1.4, z: 4.35 },
  { x: 2.35, z: 4.4 },
  { x: 3.3, z: 4.35 },
  { x: 4.15, z: 4.65 },
  { x: 0.55, z: 4.65 },
];

const _proj = new THREE.Vector3();

export class NpcSpawner {
  private readonly world: BarrioWorld;
  private npcs: ActiveNpc[] = [];
  private nextId = 1;
  private spawnCooldown = 1.0;

  constructor(world: BarrioWorld) {
    this.world = world;
  }

  seedInitial(): void {
    // Immediately place 3 friendly vecinos near the cart so the barrio feels alive on frame 1
    this.spawnNpc(0, true);
    this.spawnNpc(1, true);
    this.spawnNpc(2, false);
  }

  private pickFreeSlot(): number {
    const used = new Set(this.npcs.filter((n) => n.state !== 'leaving').map((n) => n.slotIdx));
    for (let i = 0; i < QUEUE_SLOTS.length; i++) {
      if (!used.has(i)) return i;
    }
    return -1;
  }

  private spawnNpc(preferredSlot?: number, placeClose = false): void {
    const slotIdx = preferredSlot ?? this.pickFreeSlot();
    if (slotIdx < 0) return;

    const fromRight = Math.random() > 0.45;
    const spawnX = placeClose
      ? QUEUE_SLOTS[slotIdx].x + (slotIdx % 2 === 0 ? -1.4 : 1.6)
      : fromRight
        ? 14.5
        : -14.5;
    const spawnZ = placeClose ? QUEUE_SLOTS[slotIdx].z + 0.5 : 5.4 + (Math.random() - 0.5) * 1.4;

    const id = this.nextId++;
    const mesh = this.world.createNpcMesh(id);
    mesh.root.position.set(spawnX, 0, spawnZ);
    this.world.sceneGroup.add(mesh.root);

    const npc: ActiveNpc = {
      id,
      order: Math.random() > 0.42 ? 'cafe' : 'pan',
      state: 'arriving',
      slotIdx,
      speed: THREE.MathUtils.randFloat(BALANCE.NPC_SPEED_MIN, BALANCE.NPC_SPEED_MAX),
      walkPhase: Math.random() * Math.PI * 2,
      patience: BALANCE.NPC_PATIENCE_BASE_SEC,
      maxPatience: BALANCE.NPC_PATIENCE_BASE_SEC,
      exitX: Math.random() > 0.5 ? 16.5 : -16.5,
      mesh,
    };
    this.npcs.push(npc);
  }

  getWaitingCount(): number {
    return this.npcs.filter((n) => n.state === 'waiting').length;
  }

  hasReadyCustomer(): boolean {
    return this.npcs.some((n) => n.state === 'waiting');
  }

  serveNextCustomer(): { served: boolean; order?: OrderKind } {
    // Serve customer with lowest remaining patience first
    const waiting = this.npcs
      .filter((n) => n.state === 'waiting')
      .sort((a, b) => a.patience - b.patience);
    if (waiting.length === 0) return { served: false };
    const target = waiting[0];
    target.state = 'leaving';
    target.exitX = Math.random() > 0.5 ? 16.5 : -16.5;
    return { served: true, order: target.order };
  }

  update(dt: number, state: SaveData, cartLit: boolean, isPlaying: boolean, cartOwned = true): void {
    const activeCount = this.npcs.filter((n) => n.state !== 'leaving').length;
    const targetMax = state.power.is_blackout && cartLit ? BALANCE.NPC_MAX_ACTIVE : BALANCE.NPC_MIN_ACTIVE + 1;

    this.spawnCooldown -= dt;
    if (cartOwned && activeCount < targetMax && this.spawnCooldown <= 0) {
      this.spawnNpc();
      this.spawnCooldown =
        state.power.is_blackout && cartLit
          ? BALANCE.NPC_SPAWN_INTERVAL_BLACKOUT
          : BALANCE.NPC_SPAWN_INTERVAL_ON;
    }

    const toRemove: ActiveNpc[] = [];

    for (const npc of this.npcs) {
      const root = npc.mesh.root;
      if (npc.state === 'arriving') {
        const slot = QUEUE_SLOTS[npc.slotIdx];
        const dx = slot.x - root.position.x;
        const dz = slot.z - root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.22) {
          npc.state = 'waiting';
          root.position.set(slot.x, 0, slot.z);
          // Face cart
          root.rotation.y = Math.atan2(
            BALANCE.CART_POS.x - root.position.x,
            BALANCE.CART_POS.z - root.position.z
          );
          npc.mesh.leftLeg.rotation.x = 0;
          npc.mesh.rightLeg.rotation.x = 0;
          npc.mesh.leftArm.rotation.x = 0;
          npc.mesh.rightArm.rotation.x = 0;
        } else {
          const step = Math.min(dist, npc.speed * dt);
          root.position.x += (dx / dist) * step;
          root.position.z += (dz / dist) * step;
          root.rotation.y = Math.atan2(dx, dz);
          npc.walkPhase += dt * 7.5;
          const swing = Math.sin(npc.walkPhase) * 0.45;
          npc.mesh.leftLeg.rotation.x = swing;
          npc.mesh.rightLeg.rotation.x = -swing;
          npc.mesh.leftArm.rotation.x = -swing * 0.7;
          npc.mesh.rightArm.rotation.x = swing * 0.7;
        }
      } else if (npc.state === 'waiting') {
        // Gentle idle bob
        npc.walkPhase += dt * 2.1;
        root.position.y = Math.sin(npc.walkPhase) * 0.025;
        if (isPlaying) {
          const drain = state.power.is_blackout && !cartLit ? BALANCE.NPC_PATIENCE_NO_LIGHT_DRAIN : 1.0;
          npc.patience -= dt * drain;
          if (npc.patience <= 0) {
            npc.state = 'leaving';
            npc.exitX = Math.random() > 0.5 ? 16.5 : -16.5;
          }
        }
      } else {
        const dx = npc.exitX - root.position.x;
        const dz = 6.2 - root.position.z;
        const dist = Math.hypot(dx, dz);
        if (Math.abs(dx) < 0.4 || Math.abs(root.position.x) > 15.8) {
          toRemove.push(npc);
        } else {
          const step = Math.min(dist, npc.speed * 1.15 * dt);
          root.position.x += (dx / dist) * step;
          root.position.z += (dz / dist) * step;
          root.rotation.y = Math.atan2(dx, dz);
          npc.walkPhase += dt * 8.0;
          const swing = Math.sin(npc.walkPhase) * 0.48;
          npc.mesh.leftLeg.rotation.x = swing;
          npc.mesh.rightLeg.rotation.x = -swing;
        }
      }
    }

    if (toRemove.length > 0) {
      for (const rem of toRemove) {
        this.world.sceneGroup.remove(rem.mesh.root);
      }
      this.npcs = this.npcs.filter((n) => !toRemove.includes(n));
    }
  }

  getBubbles(
    camera: THREE.Camera,
    viewportW: number,
    viewportH: number,
    priceCup: number,
    isBonus: boolean
  ): NpcBubbleSnapshot[] {
    const out: NpcBubbleSnapshot[] = [];
    for (const npc of this.npcs) {
      if (npc.state !== 'waiting') continue;
      _proj.set(npc.mesh.root.position.x, 2.38, npc.mesh.root.position.z);
      _proj.project(camera);
      const visible = _proj.z > -1 && _proj.z < 1 && _proj.x >= -1.05 && _proj.x <= 1.05;
      out.push({
        id: npc.id,
        order: npc.order,
        screenX: (_proj.x * 0.5 + 0.5) * viewportW,
        screenY: (-_proj.y * 0.5 + 0.5) * viewportH,
        visible,
        patienceRatio: Math.max(0, Math.min(1, npc.patience / npc.maxPatience)),
        priceCup,
        isBonus,
        ready: true,
      });
    }
    return out;
  }

  dispose(): void {
    for (const npc of this.npcs) {
      this.world.sceneGroup.remove(npc.mesh.root);
    }
    this.npcs = [];
  }
}
