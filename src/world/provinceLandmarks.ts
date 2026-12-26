import { JOB_SITES } from '../data/jobSites';
import * as THREE from 'three';

type Kind = 'box' | 'cyl' | 'cone' | 'dome';
// [forma, color, ancho, alto, fondo, x, yBase]
type Part = [Kind, number, number, number, number, number, number];

const LANDMARKS: Record<string, Array<{ name: string; x: number; parts: Part[] }>> = {
  la_habana: [
    { name: 'CASTILLO DEL MORRO', x: -16, parts: [['box', 0xc9ad7f, 12, 3, 8, 0, 0], ['cyl', 0xe8dcc0, 2.4, 9, 2.4, 3, 3], ['cone', 0x8a3b2c, 3, 1.6, 3, 3, 12]] },
    { name: 'CAPITOLIO', x: 4, parts: [['box', 0xe6ddc8, 16, 4, 7, 0, 0], ['cyl', 0xf0e8d4, 5, 3, 5, 0, 4], ['dome', 0xd9a93f, 5, 3.5, 5, 0, 7]] },
  ],
  santiago_de_cuba: [
    { name: 'MORRO SAN PEDRO DE LA ROCA', x: -16, parts: [['box', 0xa98b68, 14, 3, 9, 0, 0], ['box', 0xb89a74, 10, 3, 7, 0, 3], ['box', 0xc7aa82, 6, 3, 5, 0, 6]] },
    { name: 'CUARTEL MONCADA', x: 4, parts: [['box', 0xe0a93e, 16, 5, 6, 0, 0], ['box', 0xf3e7c9, 16.4, 0.6, 6.4, 0, 5], ['box', 0xe0a93e, 2, 1.2, 2, -6, 5.6], ['box', 0xe0a93e, 2, 1.2, 2, 6, 5.6]] },
  ],
  matanzas: [
    { name: 'HOTEL DE VARADERO', x: -16, parts: [['box', 0xf4f1e6, 13, 8, 6, 0, 0], ['box', 0x3ea4b8, 13.4, 0.5, 6.4, 0, 2.5], ['box', 0x3ea4b8, 13.4, 0.5, 6.4, 0, 5]] },
    { name: 'TEATRO SAUTO', x: 4, parts: [['box', 0x9fc3d1, 13, 6, 7, 0, 0], ['box', 0xf4f1e6, 14, 0.8, 7.6, 0, 6], ['cone', 0xb5603f, 12, 2.5, 7, 0, 6.8]] },
  ],
  villa_clara: [
    { name: 'TREN BLINDADO', x: -16, parts: [['box', 0x5d6b4a, 5, 2.5, 3, -3.5, 1], ['box', 0x6b5a48, 5, 2.5, 3, 2.5, 1], ['cyl', 0x222222, 1, 1, 3, -5, 0], ['cyl', 0x222222, 1, 1, 3, 4, 0]] },
    { name: 'TEATRO LA CARIDAD', x: 4, parts: [['box', 0xe8c98a, 13, 7, 6, 0, 0], ['box', 0xf4f1e6, 14, 0.8, 6.6, 0, 7]] },
  ],
  cienfuegos: [
    { name: 'ARCO DE TRIUNFO', x: -16, parts: [['box', 0xd8c9a3, 2.5, 7, 3, -4, 0], ['box', 0xd8c9a3, 2.5, 7, 3, 4, 0], ['box', 0xd8c9a3, 11, 2, 3, 0, 7]] },
    { name: 'PALACIO DE VALLE', x: 4, parts: [['box', 0xf0dfc0, 11, 6, 7, 0, 0], ['cyl', 0xf0dfc0, 3, 9, 3, -5, 0], ['dome', 0xb5603f, 3.4, 2, 3.4, -5, 9], ['cyl', 0xf0dfc0, 3, 8, 3, 5, 0], ['cone', 0xb5603f, 4, 2.5, 4, 5, 8]] },
  ],
  sancti_spiritus: [
    { name: 'TORRE IZNAGA (TRINIDAD)', x: -16, parts: [['box', 0xe8c277, 5, 5, 5, 0, 0], ['box', 0xf0d495, 4, 4, 4, 0, 5], ['cyl', 0xf4e2b0, 3, 3, 3, 0, 9], ['cone', 0xb5603f, 3.4, 2, 3.4, 0, 12]] },
    { name: 'PUENTE YAYABO', x: 4, parts: [['box', 0xb5603f, 2, 3, 4, -6, 0], ['box', 0xb5603f, 2, 3, 4, -2, 0], ['box', 0xb5603f, 2, 3, 4, 2, 0], ['box', 0xb5603f, 2, 3, 4, 6, 0], ['box', 0xc97a52, 15, 1, 4.4, 0, 3]] },
  ],
  ciego_de_avila: [
    { name: 'GALLO DE MORÓN', x: -16, parts: [['box', 0xd9d0bc, 3, 7, 3, 0, 0], ['box', 0xc0392b, 2.2, 2, 1.4, 0, 7], ['box', 0xc0392b, 1.2, 1.4, 1.2, 1, 9], ['cone', 0xf2c464, 0.8, 1, 0.8, 1.8, 9.4]] },
    { name: 'FUERTE DE LA TROCHA', x: 4, parts: [['box', 0xbfae8a, 8, 5, 6, 0, 0], ['box', 0xa8977a, 9, 1, 7, 0, 5], ['box', 0xbfae8a, 3, 3, 3, 0, 6]] },
  ],
  camaguey: [
    { name: 'TINAJONES', x: -16, parts: [['dome', 0xb5603f, 4, 3, 4, -4, 0], ['cyl', 0xb5603f, 4, 2.5, 4, 2, 0], ['dome', 0xc97a52, 4, 2, 4, 2, 2.5], ['cyl', 0xc97a52, 2.5, 3, 2.5, 6, 0]] },
    { name: 'IGLESIA DE LA MERCED', x: 4, parts: [['box', 0xf1e3c2, 11, 7, 6, 0, 0], ['box', 0xf1e3c2, 4, 5, 4, 0, 7], ['cone', 0xb5603f, 5, 3, 5, 0, 12]] },
  ],
  las_tunas: [
    { name: 'PLAZA MARTIANA', x: -16, parts: [['box', 0xd8d2c4, 14, 0.6, 9, 0, 0], ['cone', 0xf4f1e6, 3, 9, 3, -3, 0.6], ['cone', 0xf4f1e6, 2, 6, 2, 2, 0.6]] },
    { name: 'FUENTE DE LAS ANTILLAS', x: 4, parts: [['cyl', 0x9aa5ad, 11, 1, 8, 0, 0], ['cyl', 0x3ea4b8, 10, 0.3, 7, 0, 1], ['cyl', 0xd8d2c4, 1.5, 4, 1.5, 0, 1], ['dome', 0x8ad8e8, 3, 1.2, 3, 0, 5]] },
  ],
  artemisa: [
    { name: 'CAFETAL ANGERONA', x: -16, parts: [['box', 0xc9ad7f, 12, 1, 8, 0, 0], ['box', 0xd8c29a, 1, 6, 1, -4, 1], ['box', 0xd8c29a, 1, 6, 1, 0, 1], ['box', 0xd8c29a, 1, 6, 1, 4, 1], ['box', 0xb89a74, 10, 0.8, 1.4, 0, 7]] },
    { name: 'ORQUIDEARIO DE SOROA', x: 4, parts: [['box', 0x6b4a2f, 10, 3, 6, 0, 0], ['dome', 0x4d7c42, 11, 4, 7, 0, 3], ['dome', 0xde7c9d, 2, 1.5, 2, -5, 0], ['dome', 0xde7c9d, 2, 1.5, 2, 5, 0]] },
  ],
  mayabeque: [
    { name: 'CENTRAL AZUCARERO', x: -16, parts: [['box', 0x8a7a66, 12, 5, 7, 0, 0], ['cyl', 0xb5603f, 1.8, 12, 1.8, -4, 0], ['cyl', 0xb5603f, 1.8, 10, 1.8, 2, 0]] },
    { name: 'ESCALERAS DE JARUCO', x: 4, parts: [['dome', 0x4d7c42, 13, 8, 9, 0, 0], ['box', 0xd8d2c4, 6, 1, 3, 0, 3], ['box', 0xd8d2c4, 4, 1, 2.5, 0, 4]] },
  ],
  isla_juventud: [
    { name: 'PRESIDIO MODELO', x: -16, parts: [['cyl', 0xd8c9a3, 9, 6, 9, 0, 0], ['cone', 0xb5603f, 11, 2.5, 11, 0, 6]] },
    { name: 'PLAYA BIBIJAGUA', x: 4, parts: [['box', 0x222222, 13, 0.3, 8, 0, 0], ['cyl', 0x8a6a45, 0.6, 6, 0.6, -3, 0], ['dome', 0x3f6b3a, 5, 1.5, 5, -3, 6], ['cone', 0xf2c464, 4, 2, 4, 3, 2], ['cyl', 0x8a6a45, 0.3, 2, 0.3, 3, 0]] },
  ],
  holguin: [
    { name: 'LOMA DE LA CRUZ', x: -16, parts: [['dome', 0x4d7c42, 13, 7, 9, 0, 0], ['box', 0xf4f1e6, 0.7, 5, 0.7, 0, 6.5], ['box', 0xf4f1e6, 3, 0.7, 0.7, 0, 9.5]] },
    { name: 'ALDEA TAÍNA', x: 4, parts: [['cyl', 0x8a6a45, 5, 2.5, 5, -3, 0], ['cone', 0xc9a85c, 8, 4, 8, -3, 2.5], ['cyl', 0x8a6a45, 3.5, 2, 3.5, 4, 0], ['cone', 0xc9a85c, 6, 3, 6, 4, 2]] },
  ],
  granma: [
    { name: 'CAMPANA DE LA DEMAJAGUA', x: -16, parts: [['box', 0xa8977a, 2, 7, 2, -4, 0], ['box', 0xa8977a, 2, 7, 2, 4, 0], ['box', 0xa8977a, 10, 1, 2, 0, 7], ['cone', 0xb5862f, 3, 2.5, 3, 0, 4.5]] },
    { name: 'GLORIETA DE MANZANILLO', x: 4, parts: [['box', 0xd8c9a3, 10, 1, 8, 0, 0], ['cyl', 0xf4f1e6, 0.6, 4, 0.6, -3, 1], ['cyl', 0xf4f1e6, 0.6, 4, 0.6, 3, 1], ['dome', 0xc0563b, 9, 3.5, 7, 0, 5]] },
  ],
  guantanamo: [
    { name: 'EL YUNQUE DE BARACOA', x: -16, parts: [['cyl', 0x3f6b3a, 12, 7, 8, 0, 0], ['box', 0x4d7c42, 10, 1.5, 7, 0, 7]] },
    { name: 'ZOOLÓGICO DE PIEDRA', x: 4, parts: [['box', 0x9a9284, 6, 3, 3, -2, 1.5], ['box', 0x9a9284, 2.5, 2.5, 2.5, 2, 3], ['cyl', 0x9a9284, 1, 1.5, 1, -4, 0], ['cyl', 0x9a9284, 1, 1.5, 1, 0, 0], ['cyl', 0x9a9284, 0.6, 3, 0.6, 3.5, 0.5]] },
  ],
  pinar_del_rio: [
    { name: 'MOGOTES DE VIÑALES', x: -16, parts: [['dome', 0x3f6b3a, 12, 10, 9, -3, 0], ['dome', 0x4d7c42, 9, 7, 8, 5, 0]] },
    { name: 'CASA DE TABACO', x: 4, parts: [['box', 0x8a6a45, 10, 3, 6, 0, 0], ['cone', 0x6b5a34, 12, 5, 8, 0, 3]] },
  ],
};

function makeSign(text: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1f3d42';
  ctx.fillRect(0, 0, 512, 64);
  ctx.fillStyle = '#f9f0de';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 32, 500);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas) }));
  sprite.scale.set(12, 1.5, 1);
  return sprite;
}

function makePart([kind, color, w, h, d, x, y]: Part): THREE.Mesh {
  const geo =
    kind === 'box' ? new THREE.BoxGeometry(1, 1, 1)
    : kind === 'cyl' ? new THREE.CylinderGeometry(0.5, 0.5, 1, 12)
    : kind === 'cone' ? new THREE.ConeGeometry(0.5, 1, 4)
    : new THREE.SphereGeometry(0.5, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, flatShading: true }));
  // La cúpula mide media esfera: su base ya está en y=0
  mesh.scale.set(w, kind === 'dome' ? h * 2 : h, d);
  mesh.position.set(x, kind === 'dome' ? y : y + h / 2, 0);
  return mesh;
}

// Edificios de recreación y aeropuerto, visibles en todas las provincias
const VENUES: Array<{ name: string; x: number; z: number; parts: Part[] }> = [
  { name: 'CINE', x: -16, z: -62, parts: [['box', 0x7a3f5c, 10, 6, 6, 0, 0], ['box', 0xf2c464, 8, 1, 0.6, 0, 3.5]] },
  { name: 'DISCOTECA', x: 4, z: -62, parts: [['box', 0x2b2450, 10, 5, 6, 0, 0], ['dome', 0x8ad8e8, 3, 1.5, 3, 0, 5]] },
  { name: 'AEROPUERTO', x: 33, z: -64, parts: [['box', 0xcfd6d8, 14, 4, 6, 0, 0], ['cyl', 0xcfd6d8, 2, 9, 2, 5, 0], ['box', 0xf4f4f0, 10, 1.4, 1.6, -3, 5], ['box', 0x3ea4b8, 2, 0.3, 8, -3, 5.6]] },
];

export function buildVenues(parent: THREE.Object3D): void {
  const offices = JOB_SITES.map((site) => ({
    name: site.name.toUpperCase(),
    x: site.x,
    z: site.z,
    parts: [
      ['box', site.color, 9, 6, 6, 0, 0],
      ['box', 0xf4f1e6, 9.4, 0.5, 6.4, 0, 6],
      ['box', 0x3a2a1c, 1.6, 2.6, 6.2, 0, 0],
    ] as Part[],
  }));
  [...VENUES, ...offices].forEach((venue) => {
    const node = new THREE.Group();
    node.position.set(venue.x, 0, venue.z);
    node.add(...venue.parts.map(makePart));
    const sign = makeSign(venue.name);
    sign.position.set(0, 10.5, 0);
    node.add(sign);
    parent.add(node);
  });
}

/** Crea los lugares emblemáticos y devuelve la función que muestra los de una provincia */
export function buildProvinceLandmarks(parent: THREE.Object3D): (provinceId: string) => void {
  const groups = Object.entries(LANDMARKS).map(([provinceId, places]) => {
    const group = new THREE.Group();
    group.visible = false;
    places.forEach((place) => {
      const node = new THREE.Group();
      node.position.set(place.x, 0, -90);
      node.add(...place.parts.map(makePart));
      const sign = makeSign(place.name);
      sign.position.set(0, 14.5, 0);
      node.add(sign);
      group.add(node);
    });
    parent.add(group);
    return { provinceId, group };
  });
  return (id) => groups.forEach((g) => (g.group.visible = g.provinceId === id));
}
