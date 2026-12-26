export type PubKind = 'video' | 'publicacion' | 'directo';

export interface Publication {
  id: string;
  kind: PubKind;
  title: string;
  createdAt: number; // ms
  views: number; // cifras finales
  follows: number;
  subs: number;
  creditedFollows: number; // ya sumados al jugador
  creditedSubs: number;
}

export const PUB_GROW_MS = 180_000; // las cifras crecen durante 3 minutos
export const LIVE_MS = 60_000;
export const PUB_COOLDOWN_MS = 60_000;
export const SUB_INCOME_CUP = 5; // lo que te deja cada suscriptor nuevo

const BOOST: Record<PubKind, number> = { publicacion: 1, video: 1.5, directo: 2 };

export function createPublication(kind: PubKind, title: string, followers: number, now = Date.now()): Publication {
  const luck = 0.6 + Math.random() * 1.2;
  const views = Math.round((40 + followers * 0.8) * BOOST[kind] * luck);
  return {
    id: `p_${now}`, kind, title, createdAt: now, views,
    follows: Math.round(views * 0.08),
    subs: Math.floor(views * 0.015),
    creditedFollows: 0,
    creditedSubs: 0,
  };
}

const NAMES = ['Yosvani', 'Dayana', 'Reinier', 'Mayelín', 'La China', 'Yuniel', 'Tía Cuca', 'El Flaco'];
const COMMENTS = [
  '¡Asere, esto está durísimo!', 'Saludos desde Santiago 👋', '¿Y la segunda parte?', 'Tremendo contenido 🔥',
  'Me vino la luz justo para verte', 'Eso mismo pasa en mi cuadra 😂', 'Seguido y compartido', 'Mejora el audio, mi hermano',
  '¿Dónde es eso?', 'No me gustó mucho 😕',
];

export function statsAt(pub: Publication, now = Date.now()) {
  const progress = Math.max(0, Math.min(1, (now - pub.createdAt) / PUB_GROW_MS));
  const views = Math.floor(pub.views * progress);
  const seed = Math.floor(pub.createdAt / 1000);
  const count = Math.min(COMMENTS.length, Math.floor(progress * (3 + (seed % 8))));
  return {
    progress,
    views,
    likes: Math.floor(views * 0.22),
    loves: Math.floor(views * 0.08),
    laughs: Math.floor(views * 0.05),
    follows: Math.floor(pub.follows * progress),
    subs: Math.floor(pub.subs * progress),
    live: pub.kind === 'directo' && now - pub.createdAt < LIVE_MS,
    comments: Array.from({ length: count }, (_, i) => ({
      name: NAMES[(seed + i * 3) % NAMES.length],
      text: COMMENTS[(seed + i * 7) % COMMENTS.length],
    })),
  };
}

/** Entrega los seguidores y suscriptores ganados desde la última vez */
export function collectAudience(pubs: Publication[], now = Date.now()): { follows: number; subs: number } {
  let follows = 0;
  let subs = 0;
  for (const pub of pubs) {
    const s = statsAt(pub, now);
    follows += s.follows - pub.creditedFollows;
    subs += s.subs - pub.creditedSubs;
    pub.creditedFollows = s.follows;
    pub.creditedSubs = s.subs;
  }
  return { follows, subs };
}
