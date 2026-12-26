import { FriendId } from './expansionContent';

export type PhoneAppId =
  | 'home'
  | 'camera'
  | 'revolico'
  | 'canal'
  | 'transfer'
  | 'live'
  | 'social'
  | 'messages'
  | 'wallet'
  | 'radio'
  | 'gallery';

export type PhotoFilterId = 'natural' | 'atardecer' | 'vintage' | 'bw';

export interface PhonePhoto {
  id: string;
  dataUrl: string;
  caption: string;
  district: string;
  filter: PhotoFilterId;
  createdAt: string;
}

export interface SocialPost {
  id: string;
  author: string;
  handle: string;
  isMine: boolean;
  district: string;
  text: string;
  photoDataUrl?: string;
  photoFilter?: PhotoFilterId;
  likes: number;
  likedByMe: boolean;
  comments: Array<{ author: string; text: string }>;
  timeLabel: string;
}

export interface ChatMessage {
  id: string;
  fromMe: boolean;
  text: string;
  timeLabel: string;
}

export interface PhoneState {
  photos: PhonePhoto[];
  posts: SocialPost[];
  threads: Record<FriendId, ChatMessage[]>;
  totalStreams: number;
  totalLikesEarned: number;
}

const PHONE_KEY = 'el_reparto_phone_v1';

export const STREAM_TOPICS = [
  { id: 'barrio', label: 'Paseando el reparto', baseViewers: 18, rewardMult: 1.0 },
  { id: 'apagon', label: 'Apagón en vivo', baseViewers: 32, rewardMult: 1.35 },
  { id: 'malecon', label: 'Brisa del Malecón', baseViewers: 28, rewardMult: 1.25 },
  { id: 'negocio', label: 'Vida de luchador', baseViewers: 22, rewardMult: 1.15 },
  { id: 'playa', label: 'Tarde en la playa', baseViewers: 30, rewardMult: 1.3 },
] as const;

export const LIVE_CHAT_LINES = [
  { author: 'Yosvani', text: '¡Saludos desde el taller, asere!' },
  { author: 'Dayana', text: 'Oye se ve tremenda la tarde por allá' },
  { author: 'Reinier', text: '¿Hay luz por tu cuadra o ya la tumbaron?' },
  { author: 'Mayelín', text: 'Pasa por Alamar cuando puedas' },
  { author: 'Carlos_Hab', text: '¡Activo en el directo mi hermano!' },
  { author: 'Lisy23', text: 'Manda saludo pa’ El Vedado' },
  { author: 'ElGuajiro', text: 'Qué buena vibra, bendiciones' },
  { author: 'Yanelis', text: '¡Dale con todo que vas pa’ arriba!' },
  { author: 'Rolo_56', text: 'Avísenme si hay cola en el Cupet' },
  { author: 'Tati_MLC', text: 'Me encanta el ambiente del barrio' },
];

export function defaultPhoneState(): PhoneState {
  return {
    photos: [],
    posts: [
      {
        id: 'seed_1',
        author: 'Dayana',
        handle: '@dayana_oeste',
        isMine: false,
        district: 'Barrio Oeste',
        text: 'Hice café colado y pan tostado por si algún vecino pasa hoy antes del apagón.',
        likes: 24,
        likedByMe: false,
        comments: [{ author: 'Yosvani', text: 'Guárdame un buche que ya voy llegando.' }],
        timeLabel: 'Hace 12 min',
      },
      {
        id: 'seed_2',
        author: 'Reinier',
        handle: '@reinier_solar',
        isMine: false,
        district: 'Residencial Este',
        text: 'Acabo de ajustar el panel solar. Si te quedas sin batería en la lámpara, pásate por acá.',
        likes: 41,
        likedByMe: false,
        comments: [],
        timeLabel: 'Hace 38 min',
      },
      {
        id: 'seed_3',
        author: 'Mayelín',
        handle: '@mayelin_alamar',
        isMine: false,
        district: 'Alamar',
        text: 'Atardecer increíble hoy rumbo a Playa del Este. ¡La gente tirando vara en el muelle!',
        likes: 57,
        likedByMe: false,
        comments: [{ author: 'Dayana', text: 'Qué rico se ve eso.' }],
        timeLabel: 'Hace 1 h',
      },
    ],
    threads: {
      yosvani: [
        {
          id: 'm_y1',
          fromMe: false,
          text: 'Qué bolá, si necesitas dinero rápido pasa por la Ponchera o ayuda en La Bodega.',
          timeLabel: '09:15',
        },
      ],
      dayana: [
        {
          id: 'm_d1',
          fromMe: false,
          text: 'Cuando montes tu carretilla de café me avisas para ser tu primera clienta.',
          timeLabel: '10:02',
        },
      ],
      reinier: [
        {
          id: 'm_r1',
          fromMe: false,
          text: 'Recuerda ahorrar para la Fase 3 solar, así nunca te para un apagón.',
          timeLabel: '11:20',
        },
      ],
      mayelin: [
        {
          id: 'm_m1',
          fromMe: false,
          text: 'En Playa del Este se pesca bien gratis y puedes vender el pescado en el muelle.',
          timeLabel: '12:40',
        },
      ],
    },
    totalStreams: 0,
    totalLikesEarned: 0,
  };
}

export function loadPhoneState(): PhoneState {
  const base = defaultPhoneState();
  try {
    const raw = window.localStorage.getItem(PHONE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<PhoneState>;
    return {
      photos: Array.isArray(parsed.photos) ? parsed.photos.slice(0, 6) : base.photos,
      posts: Array.isArray(parsed.posts) && parsed.posts.length > 0 ? parsed.posts.slice(0, 25) : base.posts,
      threads: {
        yosvani: Array.isArray(parsed.threads?.yosvani) ? parsed.threads.yosvani.slice(-20) : base.threads.yosvani,
        dayana: Array.isArray(parsed.threads?.dayana) ? parsed.threads.dayana.slice(-20) : base.threads.dayana,
        reinier: Array.isArray(parsed.threads?.reinier) ? parsed.threads.reinier.slice(-20) : base.threads.reinier,
        mayelin: Array.isArray(parsed.threads?.mayelin) ? parsed.threads.mayelin.slice(-20) : base.threads.mayelin,
      },
      totalStreams: typeof parsed.totalStreams === 'number' ? parsed.totalStreams : 0,
      totalLikesEarned: typeof parsed.totalLikesEarned === 'number' ? parsed.totalLikesEarned : 0,
    };
  } catch {
    return base;
  }
}

export function savePhoneState(data: PhoneState): void {
  try {
    const trimmed: PhoneState = {
      ...data,
      photos: data.photos.slice(0, 6),
      posts: data.posts.slice(0, 25),
    };
    window.localStorage.setItem(PHONE_KEY, JSON.stringify(trimmed));
  } catch {
    // Gracefully trim photos if storage quota is tight
    try {
      const lite: PhoneState = {
        ...data,
        photos: data.photos.slice(0, 2),
        posts: data.posts.slice(0, 15).map((p) => ({ ...p, photoDataUrl: undefined })),
      };
      window.localStorage.setItem(PHONE_KEY, JSON.stringify(lite));
    } catch {
      // Ignore storage error
    }
  }
}

export function resetPhoneState(): PhoneState {
  const fresh = defaultPhoneState();
  savePhoneState(fresh);
  return fresh;
}
