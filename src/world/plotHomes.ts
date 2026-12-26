import * as THREE from 'three';
import type { BoxCollider } from '../data/balance';
import { EXTRA_PLOTS, type ExpansionState } from '../data/expansionContent';
import { HOME_ITEMS, HOME_SIZE } from '../ui/HomeDesignerModal';

/** Dibuja en el mapa las casas diseñadas sobre los solares propios (sin techo, para ver el interior) */
export function createPlotHomes(scene: THREE.Scene, colliders: BoxCollider[]) {
  const root = new THREE.Group();
  scene.add(root);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const materials = new Map<number, THREE.MeshStandardMaterial>();
  let lastHomes: ExpansionState['homes'] | null = null;
  let lastOwned = '';
  let mine: BoxCollider[] = []; // choques añadidos por las casas

  const add = (color: number, w: number, h: number, d: number, x: number, y: number, z: number) => {
    let mat = materials.get(color);
    if (!mat) materials.set(color, (mat = new THREE.MeshStandardMaterial({ color })));
    const mesh = new THREE.Mesh(box, mat);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    root.add(mesh);
  };

  return {
    update(expansion: ExpansionState) {
      const owned = expansion.ownedPlots.join();
      if (expansion.homes === lastHomes && owned === lastOwned) return;
      lastHomes = expansion.homes;
      lastOwned = owned;
      root.clear();
      mine.forEach((c) => colliders.splice(colliders.indexOf(c), 1));
      mine = [];
      EXTRA_PLOTS.forEach((plot) => {
        const sale = scene.getObjectByName(`sale_${plot.id}`);
        if (sale) sale.visible = !expansion.ownedPlots.includes(plot.id);
      });
      EXTRA_PLOTS.forEach((plot) => {
        const cells = expansion.homes[plot.id];
        if (!cells?.some(Boolean) || !expansion.ownedPlots.includes(plot.id)) return;
        add(0xb89a74, HOME_SIZE, 0.06, HOME_SIZE, plot.x, 0.17, plot.z);
        cells.forEach((id, i) => {
          const item = HOME_ITEMS[id];
          if (!item) return;
          const [, , , color, w, h, d] = item;
          const tall = id === 'pared' || id === 'puerta' ? 1.5 : 1;
          const x = plot.x + (i % HOME_SIZE) - HOME_SIZE / 2 + 0.5;
          const z = plot.z + Math.floor(i / HOME_SIZE) - HOME_SIZE / 2 + 0.5;
          // Todo bloquea el paso menos la puerta
          if (id !== 'puerta') mine.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
          add(color, w, h * tall, d, x, 0.2 + (id === 'ventana' ? 1.3 : (h * tall) / 2), z);
        });
      });
      colliders.push(...mine);
    },
    dispose() {
      scene.remove(root);
      box.dispose();
      materials.forEach((m) => m.dispose());
    },
  };
}
