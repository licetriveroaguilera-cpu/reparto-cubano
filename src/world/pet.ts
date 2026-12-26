import * as THREE from 'three';

export type PetKind = 'perro' | 'gato';

export interface Pet {
  kind: PetKind;
  hunger: number; // 100 = lleno, 0 = hambriento
}

const HUNGER_PER_SEC = 100 / 600; // se vacía en 10 minutos de juego

function makePet(kind: PetKind): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: kind === 'perro' ? 0xa8743f : 0x6f6a66, flatShading: true });
  const box = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    group.add(mesh);
  };
  box(0.45, 0.4, 0.85, 0, 0.45, 0); // cuerpo
  box(0.4, 0.38, 0.36, 0, 0.75, 0.5); // cabeza
  box(0.1, 0.18, 0.08, -0.13, 1.0, 0.5); // orejas
  box(0.1, 0.18, 0.08, 0.13, 1.0, 0.5);
  box(0.1, 0.1, kind === 'gato' ? 0.6 : 0.35, 0, 0.65, -0.6); // cola
  for (const x of [-0.15, 0.15]) for (const z of [-0.3, 0.3]) box(0.11, 0.28, 0.11, x, 0.14, z);
  group.scale.setScalar(kind === 'gato' ? 0.85 : 1.1);
  return group;
}

export function createPetController(scene: THREE.Scene) {
  let mesh: THREE.Group | null = null;
  let kind: PetKind | null = null;

  const remove = () => {
    if (!mesh) return;
    scene.remove(mesh);
    mesh.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
    mesh = null;
  };

  return {
    update(dt: number, pet: Pet | null, player: THREE.Vector3) {
      if ((pet?.kind ?? null) !== kind) {
        remove();
        kind = pet?.kind ?? null;
        if (kind) {
          mesh = makePet(kind);
          mesh.position.set(player.x + 1.2, 0, player.z + 1.2);
          scene.add(mesh);
        }
      }
      if (!pet || !mesh) return;
      pet.hunger = Math.max(0, pet.hunger - HUNGER_PER_SEC * dt);
      if (pet.hunger <= 0 || dt <= 0) return; // con hambre no te sigue
      const dx = player.x - mesh.position.x;
      const dz = player.z - mesh.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 20) {
        mesh.position.set(player.x + 1.2, 0, player.z + 1.2); // viaje o teletransporte
      } else if (dist > 1.6) {
        const step = Math.min(dist - 1.6, 9 * dt);
        mesh.position.x += (dx / dist) * step;
        mesh.position.z += (dz / dist) * step;
        mesh.rotation.y = Math.atan2(dx, dz);
      }
    },
    dispose: remove,
  };
}
