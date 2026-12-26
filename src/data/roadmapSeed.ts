export type RoadmapCategory =
  | 'multijugador'
  | 'transporte'
  | 'economia'
  | 'mundo3d'
  | 'social'
  | 'tecnico';

export type RoadmapPriority = 'alta' | 'media' | 'baja';

export type RoadmapStatus = 'pendiente' | 'en_progreso' | 'hecho';

export interface RoadmapItem {
  id: string;
  title: string;
  category: RoadmapCategory;
  priority: RoadmapPriority;
  status: RoadmapStatus;
  phaseLabel: string;
  notes: string;
  isCustom: boolean;
  updatedAt: number;
}

export const ROADMAP_CATEGORIES: Record<RoadmapCategory, string> = {
  multijugador: 'Multijugador',
  transporte: 'Transporte',
  economia: 'Economía',
  mundo3d: 'Mundo 3D',
  social: 'Social',
  tecnico: 'Técnico',
};

export const ROADMAP_PRIORITIES: Record<RoadmapPriority, { label: string; rank: number }> = {
  alta: { label: 'Alta', rank: 0 },
  media: { label: 'Media', rank: 1 },
  baja: { label: 'Baja', rank: 2 },
};

export const ROADMAP_STATUSES: Record<RoadmapStatus, { label: string; next: RoadmapStatus }> = {
  pendiente: { label: 'Pendiente', next: 'en_progreso' },
  en_progreso: { label: 'En progreso', next: 'hecho' },
  hecho: { label: 'Hecho', next: 'pendiente' },
};

const SEED_EPOCH = 1766510400;

export const DEFAULT_ROADMAP_ITEMS: RoadmapItem[] = [
  // ── Pendientes priorizados ──
  {
    id: 'rm_firebase_multiplayer',
    title: 'Multijugador real con Firebase (cuentas, chat y Revolico)',
    category: 'multijugador',
    priority: 'alta',
    status: 'en_progreso',
    phaseLabel: 'Fase Online',
    notes:
      'Firebase Auth (Google popup) + Firestore Enterprise Edition: perfil en players/{uid}, chat en subcolección por provincia con limit(), facciones operadas por jugadores y Revolico global con reglas seguras. Sin escribir por fotograma.',
    isCustom: false,
    updatedAt: SEED_EPOCH,
  },
  {
    id: 'rm_piqueras_transporte',
    title: 'Piqueras, almendrones, bicitaxis y motorinas',
    category: 'transporte',
    priority: 'alta',
    status: 'hecho',
    phaseLabel: 'Fase 1',
    notes:
      'Rutas y paradas en cada barrio con vehículos clásicos, motorinas eléctricas y tarifas dinámicas según disponibilidad de combustible y hora del día.',
    isCustom: false,
    updatedAt: SEED_EPOCH,
  },
  {
    id: 'rm_libreta_colas_bodega',
    title: 'Libreta, colas en La Bodega y escasez diaria',
    category: 'economia',
    priority: 'alta',
    status: 'hecho',
    phaseLabel: 'Fase 1',
    notes:
      'Turnos por día en la bodega, productos racionados con stock limitado, fila de NPCs/jugadores e intercambio de mandados entre vecinos.',
    isCustom: false,
    updatedAt: SEED_EPOCH,
  },
  {
    id: 'rm_clima_ciclon',
    title: 'Clima dinámico, lluvias y temporada ciclónica',
    category: 'mundo3d',
    priority: 'media',
    status: 'hecho',
    phaseLabel: 'Fase 2',
    notes:
      'Nubes y lluvia en 3D, avisos de ciclón, preparación de techos/bidones de agua y eventos comunitarios de recuperación eléctrica.',
    isCustom: false,
    updatedAt: SEED_EPOCH,
  },
  {
    id: 'rm_radio_precios',
    title: 'Radio del reparto y precios dinámicos por provincia',
    category: 'economia',
    priority: 'media',
    status: 'hecho',
    phaseLabel: 'Fase 2',
    notes:
      'Rumores y noticias por provincia que suben o bajan precios de café, carbón, combustible y tasa CUP/USD para premiar viajes y comercio.',
    isCustom: false,
    updatedAt: SEED_EPOCH,
  },
  {
    id: 'rm_clanes_padrinos_subastas',
    title: 'Clanes de barrio, padrinos y subastas semanales',
    category: 'social',
    priority: 'media',
    status: 'hecho',
    phaseLabel: 'Fase 3',
    notes:
      'Metas vecinales, combos/patrocinios cosméticos (estrictamente separados del dinero real, sin pay-to-win ni apuestas) y subastas de locales en zonas caras.',
    isCustom: false,
    updatedAt: SEED_EPOCH,
  },
  {
    id: 'rm_pwa_apk_mobile',
    title: 'Empaquetado PWA instalable / APK Android 4 GB RAM',
    category: 'tecnico',
    priority: 'baja',
    status: 'hecho',
    phaseLabel: 'Fase 3',
    notes:
      'Web App Manifest, caché offline de assets locales, perfilado de memoria y pruebas de rendimiento táctil en dispositivos modestos.',
    isCustom: false,
    updatedAt: SEED_EPOCH,
  },
  {
    id: 'rm_interiores_social',
    title: 'Interiores de casas, más solares y emotes regionales',
    category: 'mundo3d',
    priority: 'baja',
    status: 'hecho',
    phaseLabel: 'Fase 3',
    notes:
      'Decoración interior básica para vivienda propia o rentada, terrenos adicionales por barrio, ropa típica y herramientas de moderación RP.',
    isCustom: false,
    updatedAt: SEED_EPOCH,
  },

  // ── Base ya completada (referencia) ──
  {
    id: 'done_barrio_3d',
    title: 'Barrio 3D low-poly, apagones y solar construible (3 fases)',
    category: 'mundo3d',
    priority: 'alta',
    status: 'hecho',
    phaseLabel: 'Base actual',
    notes:
      'Calle, esquina, bodega, solar con losa/muros/placa solar, ciclo ON/OFF con lámpara portátil, bono +25% en apagón y audio procedural.',
    isCustom: false,
    updatedAt: SEED_EPOCH,
  },
  {
    id: 'done_cuba_sims',
    title: '16 provincias con arquitectura propia y vida tipo Sims',
    category: 'economia',
    priority: 'alta',
    status: 'hecho',
    phaseLabel: 'Base actual',
    notes:
      'Mapa SVG interactivo, perfiles asimétricos de renta/apagones/agua, necesidades (Energía, Hambre, Agua, Ánimo), licencia TCP y cambio CUP/USD.',
    isCustom: false,
    updatedAt: SEED_EPOCH,
  },
  {
    id: 'done_rp_core',
    title: 'Guagua pública, facciones, empleos estatales, Revolico local y avatar 3D',
    category: 'social',
    priority: 'alta',
    status: 'hecho',
    phaseLabel: 'Base actual',
    notes:
      'Velocidad de guagua según combustible, 6 facciones RP, trabajos del Estado automatizados, clips de influencer, EcoFlow/kit solar/carbón y editor de personaje en vivo.',
    isCustom: false,
    updatedAt: SEED_EPOCH,
  },
];

export function cloneDefaultRoadmap(): RoadmapItem[] {
  return DEFAULT_ROADMAP_ITEMS.map((item) => ({ ...item }));
}

export function sortRoadmapItems(items: RoadmapItem[]): RoadmapItem[] {
  const statusRank: Record<RoadmapStatus, number> = {
    en_progreso: 0,
    pendiente: 1,
    hecho: 2,
  };
  return [...items].sort((a, b) => {
    if (a.status !== b.status) return statusRank[a.status] - statusRank[b.status];
    const pa = ROADMAP_PRIORITIES[a.priority].rank;
    const pb = ROADMAP_PRIORITIES[b.priority].rank;
    if (pa !== pb) return pa - pb;
    return b.updatedAt - a.updatedAt;
  });
}

export function formatRoadmapMarkdown(items: RoadmapItem[]): string {
  const sorted = sortRoadmapItems(items);
  const lines: string[] = ['# Hoja de Ruta - El Reparto 3D', ''];
  const groups: Array<{ status: RoadmapStatus; heading: string }> = [
    { status: 'en_progreso', heading: '## En progreso' },
    { status: 'pendiente', heading: '## Pendientes' },
    { status: 'hecho', heading: '## Completadas' },
  ];
  for (const g of groups) {
    const subset = sorted.filter((i) => i.status === g.status);
    if (subset.length === 0) continue;
    lines.push(g.heading);
    for (const item of subset) {
      const check = item.status === 'hecho' ? 'x' : ' ';
      const cat = ROADMAP_CATEGORIES[item.category];
      const prio = ROADMAP_PRIORITIES[item.priority].label;
      lines.push(`- [${check}] **${item.title}** (${prio} · ${cat} · ${item.phaseLabel})`);
      if (item.notes.trim()) {
        lines.push(`  ${item.notes.trim()}`);
      }
    }
    lines.push('');
  }
  return lines.join('\n').trim();
}
