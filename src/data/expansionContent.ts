import type { Transfer, VideoMemory } from './social';
import type { Publication } from './channel';
import type { Business } from './business';
import type { Sale } from './marketplace';
import type { Pet } from '../world/pet';
import type { Identity } from '../ui/IdentityModal';
export type VehicleId = 'pie' | 'bicitaxi' | 'motorina' | 'almendron';

export interface VehicleDef {
  id: VehicleId;
  name: string;
  speed: number;
  buyCostCup: number;
  resourceLabel: string;
  drainPerSec: number;
  description: string;
  colorHex: number;
}

export const VEHICLES: VehicleDef[] = [
  {
    id: 'pie',
    name: 'A pie',
    speed: 7.9,
    buyCostCup: 0,
    resourceLabel: 'Energía',
    drainPerSec: 0,
    description: 'Movimiento base por el barrio sin gastar gasolina ni batería.',
    colorHex: 0xd8cbb4,
  },
  {
    id: 'bicitaxi',
    name: 'Bicitaxi',
    speed: 14.5,
    buyCostCup: 260,
    resourceLabel: 'Energía',
    drainPerSec: 0.45,
    description: 'Ideal para distancias medias entre barrios y calles estrechas.',
    colorHex: 0x3b8c6e,
  },
  {
    id: 'motorina',
    name: 'Motorina eléctrica',
    speed: 22.0,
    buyCostCup: 780,
    resourceLabel: 'Batería',
    drainPerSec: 0.65,
    description: 'Rápida y silenciosa; se recarga en La Bodega, con Reinier o con solar.',
    colorHex: 0x3d7cb8,
  },
  {
    id: 'almendron',
    name: 'Almendrón 56',
    speed: 32.0,
    buyCostCup: 1650,
    resourceLabel: 'Gasolina',
    drainPerSec: 0.55,
    description: 'Clásico cubano de alto empuje para cruzar los 1000 × 1000 m.',
    colorHex: 0xc94236,
  },
];

export type WeatherId = 'soleado' | 'nublado' | 'lluvia' | 'ciclon';

export interface WeatherDef {
  id: WeatherId;
  label: string;
  durationSec: number;
  pnrSightMult: number;
  energyDrainMult: number;
  fogHex: number;
  fogDensity: number;
  skyHex: number;
  sunIntensityMult: number;
  description: string;
}

export const WEATHER_DEFS: Record<WeatherId, WeatherDef> = {
  soleado: {
    id: 'soleado',
    label: 'Soleado',
    durationSec: 75,
    pnrSightMult: 1.0,
    energyDrainMult: 1.0,
    fogHex: 0xd99e75,
    fogDensity: 0.0022,
    skyHex: 0xdf9e6e,
    sunIntensityMult: 1.0,
    description: 'Cielo claro caribeño. Visibilidad normal para la PNR.',
  },
  nublado: {
    id: 'nublado',
    label: 'Nublado',
    durationSec: 50,
    pnrSightMult: 0.88,
    energyDrainMult: 0.92,
    fogHex: 0x9aa4ad,
    fogDensity: 0.0032,
    skyHex: 0x8e99a3,
    sunIntensityMult: 0.72,
    description: 'Frente frío entrando por el Malecón. Baja un poco la visibilidad.',
  },
  lluvia: {
    id: 'lluvia',
    label: 'Lluvia',
    durationSec: 45,
    pnrSightMult: 0.65,
    energyDrainMult: 1.15,
    fogHex: 0x5c6f7e,
    fogDensity: 0.0046,
    skyHex: 0x526473,
    sunIntensityMult: 0.45,
    description: 'Aguacero tropical: la PNR ve 35% menos lejos. Llena tus bidones.',
  },
  ciclon: {
    id: 'ciclon',
    label: 'Alerta Ciclón',
    durationSec: 36,
    pnrSightMult: 0.48,
    energyDrainMult: 1.25,
    fogHex: 0x3b4854,
    fogDensity: 0.0062,
    skyHex: 0x313d47,
    sunIntensityMult: 0.28,
    description: 'Ráfagas fuertes y poca visibilidad. Refuerza el techo para bono pos-ciclón.',
  },
};

export interface LibretaItem {
  id: string;
  name: string;
  subsidizedCup: number;
  resellCup: number;
  dailyLimit: number;
  hungerGain: number;
  waterGain: number;
  stockGain: number;
  note: string;
}

export const LIBRETA_ITEMS: LibretaItem[] = [
  {
    id: 'arroz',
    name: 'Arroz (5 lb)',
    subsidizedCup: 35,
    resellCup: 75,
    dailyLimit: 2,
    hungerGain: 28,
    waterGain: 0,
    stockGain: 0,
    note: 'Básico de la libreta mensual.',
  },
  {
    id: 'frijoles',
    name: 'Frijoles negros (2 lb)',
    subsidizedCup: 28,
    resellCup: 68,
    dailyLimit: 2,
    hungerGain: 24,
    waterGain: 0,
    stockGain: 0,
    note: 'Rinde para potaje y comida criolla.',
  },
  {
    id: 'pollo',
    name: 'Pollo por módulo',
    subsidizedCup: 55,
    resellCup: 135,
    dailyLimit: 1,
    hungerGain: 45,
    waterGain: 0,
    stockGain: 0,
    note: 'Alta demanda en la cola de La Bodega.',
  },
  {
    id: 'pan',
    name: 'Pan normado (5 uds)',
    subsidizedCup: 12,
    resellCup: 32,
    dailyLimit: 3,
    hungerGain: 16,
    waterGain: 0,
    stockGain: 2,
    note: 'Suma panes al stock de tu carretilla.',
  },
  {
    id: 'aceite',
    name: 'Aceite vegetal (1 L)',
    subsidizedCup: 48,
    resellCup: 115,
    dailyLimit: 1,
    hungerGain: 12,
    waterGain: 0,
    stockGain: 0,
    note: 'Escaso; muy buen margen si lo vendes.',
  },
  {
    id: 'cafe',
    name: 'Café Hola (paquete)',
    subsidizedCup: 32,
    resellCup: 88,
    dailyLimit: 2,
    hungerGain: 0,
    waterGain: 0,
    stockGain: 4,
    note: 'Abastece tu carretilla de café más barato.',
  },
];

export interface RadioBulletin {
  id: string;
  headline: string;
  provinceHint: string;
  coffeeMult: number;
  fuelMult: number;
  charcoalMult: number;
  usdRateCup: number;
}

export const RADIO_BULLETINS: RadioBulletin[] = [
  {
    id: 'b_normal',
    headline: 'Transmisión regular: tráfico fluido por el Malecón y la Autopista Nacional.',
    provinceHint: 'Precios estables en todo el reparto.',
    coffeeMult: 1.0,
    fuelMult: 1.0,
    charcoalMult: 1.0,
    usdRateCup: 320,
  },
  {
    id: 'b_cafe_boom',
    headline: 'Festival de café y apagones largos en Centro Habana: sube la demanda nocturna.',
    provinceHint: 'Café +35% en ventas de la carretilla.',
    coffeeMult: 1.35,
    fuelMult: 1.05,
    charcoalMult: 1.15,
    usdRateCup: 335,
  },
  {
    id: 'b_fuel_tight',
    headline: 'Poca entrada de pipa en Cupet: cola en gasolineras del eje este.',
    provinceHint: 'Combustible +25%; usa bicitaxi o motorina.',
    coffeeMult: 1.1,
    fuelMult: 1.25,
    charcoalMult: 1.1,
    usdRateCup: 345,
  },
  {
    id: 'b_charcoal',
    headline: 'Llegan camiones de carbón de Pinar del Río: oferta fuerte en el Mercado Agro.',
    provinceHint: 'Carbón más barato (-20%) y café +15%.',
    coffeeMult: 1.15,
    fuelMult: 0.95,
    charcoalMult: 0.8,
    usdRateCup: 315,
  },
  {
    id: 'b_tourism',
    headline: 'Temporada alta en Varadero y Miramar: entra divisa fuerte en CADECA.',
    provinceHint: 'USD cotiza más alto y café +25%.',
    coffeeMult: 1.25,
    fuelMult: 1.1,
    charcoalMult: 1.0,
    usdRateCup: 360,
  },
];

export interface ClanGoal {
  id: string;
  name: string;
  description: string;
  targetCup: number;
  rewardText: string;
}

export const CLAN_GOALS: ClanGoal[] = [
  {
    id: 'goal_panel',
    name: 'Panel Solar Comunitario',
    description: 'Iluminar las esquinas del reparto durante los apagones nocturnos.',
    targetCup: 2000,
    rewardText: '+10% propinas y menos alerta PNR local.',
  },
  {
    id: 'goal_cisterna',
    name: 'Cisterna del Bloque',
    description: 'Reserva de agua compartida para afrontar cortes largos.',
    targetCup: 1400,
    rewardText: 'Tanque de agua se llena al máximo gratis.',
  },
  {
    id: 'goal_piquera',
    name: 'Mejorar Piquera del Reparto',
    description: 'Techo y bancas para los choferes de almendrones y bicitaxis.',
    targetCup: 1800,
    rewardText: 'Viaje rápido rebajado a 10 CUP.',
  },
];

export interface PadrinoCombo {
  id: string;
  name: string;
  costCup: number;
  description: string;
  badgeColor: string;
}

export const PADRINO_COMBOS: PadrinoCombo[] = [
  {
    id: 'pad_cafe',
    name: 'Combo Madrina: Café y Pan',
    costCup: 180,
    description: 'Apoyo vecinal cosmético con recarga completa de stock y energía.',
    badgeColor: '#e5ab47',
  },
  {
    id: 'pad_solar',
    name: 'Patrocinio Guayabera Dorada',
    costCup: 420,
    description: 'Emblema honorífico del reparto (solo CUP del juego, sin dinero real).',
    badgeColor: '#74c6b8',
  },
  {
    id: 'pad_bodega',
    name: 'Combo Solidario del Barrio',
    costCup: 320,
    description: 'Sube ánimo y reputación comunitaria y aporta +150 CUP a tu clan.',
    badgeColor: '#df7d5c',
  },
];

export interface AuctionLocale {
  id: string;
  name: string;
  district: string;
  baseBidCup: number;
  incomePerDayCup: number;
  description: string;
}

export const AUCTION_LOCALES: AuctionLocale[] = [
  {
    id: 'loc_malecon',
    name: 'Paladar Vista Malecón',
    district: 'El Malecón',
    baseBidCup: 1100,
    incomePerDayCup: 160,
    description: 'Local frente al mar con flujo turístico constante.',
  },
  {
    id: 'loc_vedado',
    name: 'Cafetería Esquina 23',
    district: 'El Vedado',
    baseBidCup: 920,
    incomePerDayCup: 130,
    description: 'Buena esquina cultural cerca de universidades y oficinas.',
  },
  {
    id: 'loc_miramar',
    name: 'Taller EcoFlow Miramar',
    district: 'Miramar',
    baseBidCup: 1450,
    incomePerDayCup: 210,
    description: 'Zona residencial premium ideal para equipos solares.',
  },
];

export interface HouseUpgrade {
  id: string;
  name: string;
  costCup: number;
  effectLabel: string;
  description: string;
}

export const HOUSE_UPGRADES: HouseUpgrade[] = [
  {
    id: 'up_ventilador',
    name: 'Ventilador recargable',
    costCup: 320,
    effectLabel: '+Ánimo y descanso',
    description: 'Alivia las noches calurosas de apagón y reduce gasto de energía.',
  },
  {
    id: 'up_nevera',
    name: 'Nevera / Freezer',
    costCup: 580,
    effectLabel: 'Conserva comida',
    description: 'Mantiene frescos los víveres de la libreta y el Agro.',
  },
  {
    id: 'up_fogon',
    name: 'Fogón de inducción',
    costCup: 460,
    effectLabel: 'Cocina rápida',
    description: 'Cocina sin gastar carbón cuando hay fluido eléctrico.',
  },
  {
    id: 'up_tv',
    name: 'TV y Equipo de música',
    costCup: 740,
    effectLabel: '+Visitas y clips',
    description: 'Sube el ánimo de tu vivienda y atrae amigos del barrio.',
  },
];

export type RadioStationId = 'off' | 'son' | 'malecon';

export type SkillId = 'cocina' | 'mecanica' | 'carisma' | 'electricidad' | 'calle';

export interface SkillDef {
  id: SkillId;
  name: string;
  perk: string;
  color: string;
}

export const SKILL_DEFS: SkillDef[] = [
  { id: 'cocina', name: 'Cocina Criolla', perk: '+Ganancia al vender comida/café', color: '#df7d5c' },
  { id: 'mecanica', name: 'Mecánica', perk: '+Eficiencia de transporte', color: '#e5ab47' },
  { id: 'carisma', name: 'Carisma / Influencer', perk: '+Seguidores y propinas', color: '#8ab8df' },
  { id: 'electricidad', name: 'Electricidad y Solar', perk: '+Ahorro de batería y reparaciones', color: '#74c6b8' },
  { id: 'calle', name: 'Astucia de Calle', perk: '+Botín en atracos y negocios', color: '#d96557' },
];

export type FriendId = 'yosvani' | 'dayana' | 'reinier' | 'mayelin';

export interface FriendDef {
  id: FriendId;
  name: string;
  district: string;
  favorLabel: string;
}

export const FRIEND_DEFS: FriendDef[] = [
  { id: 'yosvani', name: 'Yosvani', district: 'Barrio Oeste', favorLabel: 'Gasolina y taller' },
  { id: 'dayana', name: 'Dayana', district: 'Barrio Oeste', favorLabel: 'Comida caliente' },
  { id: 'reinier', name: 'Reinier', district: 'Residencial Este', favorLabel: 'Carga solar/EcoFlow' },
  { id: 'mayelin', name: 'Mayelín', district: 'Alamar', favorLabel: 'Escondite lejano' },
];

export interface ExtraPlotDef {
  id: string;
  poiId: string;
  name: string;
  district: string;
  buyCostCup: number;
  dailyRentCup: number;
  x: number;
  z: number;
}

export const EXTRA_PLOTS: ExtraPlotDef[] = [
  {
    id: 'solar_miramar',
    poiId: 'poi_solar_miramar',
    name: 'Solar Miramar',
    district: 'Miramar',
    buyCostCup: 1350,
    dailyRentCup: 190,
    x: -175,
    z: -38,
  },
  {
    id: 'solar_vedado',
    poiId: 'poi_solar_vedado',
    name: 'Solar Vedado',
    district: 'El Vedado',
    buyCostCup: 1150,
    dailyRentCup: 165,
    x: 68,
    z: -195,
  },
  {
    id: 'solar_alamar',
    poiId: 'poi_solar_alamar',
    name: 'Solar Alamar',
    district: 'Alamar',
    buyCostCup: 880,
    dailyRentCup: 125,
    x: 315,
    z: -245,
  },
  {
    id: 'solar_playa',
    poiId: 'poi_solar_playa',
    name: 'Solar Playa del Este',
    district: 'Playa del Este',
    buyCostCup: 1650,
    dailyRentCup: 240,
    x: 132,
    z: 28,
  },
];

export type HomeFaultId = 'bombillo' | 'llave_agua' | 'fogon' | 'bateria';

export interface HomeFaultDef {
  id: HomeFaultId;
  label: string;
  repairCostCup: number;
  skill: SkillId;
  description: string;
}

export const HOME_FAULTS: HomeFaultDef[] = [
  { id: 'bombillo', label: 'Bombillo fundido', repairCostCup: 25, skill: 'electricidad', description: 'Se fue la luz del cuarto por un cortocircuito.' },
  { id: 'llave_agua', label: 'Salidero en la llave', repairCostCup: 35, skill: 'mecanica', description: 'El tanque pierde agua poco a poco hasta repararlo.' },
  { id: 'fogon', label: 'Resistencia del fogón', repairCostCup: 40, skill: 'electricidad', description: 'Cuesta más calentar comida en casa.' },
  { id: 'bateria', label: 'Conector de batería', repairCostCup: 30, skill: 'electricidad', description: 'La lámpara carga más lento hasta ajustar el cable.' },
];

export interface BarrioEventDef {
  id: string;
  title: string;
  description: string;
  rewardCup: number;
  moodGain: number;
  socialGain: number;
}

export const BARRIO_EVENTS: BarrioEventDef[] = [
  {
    id: 'pelota_domingo',
    title: 'Juego de Pelota del Domingo',
    description: 'Todo el reparto se junta frente a la cancha con música y dominio.',
    rewardCup: 110,
    moodGain: 28,
    socialGain: 30,
  },
  {
    id: 'fiesta_azotea',
    title: 'Fiesta en la Azotea',
    description: 'Vecinos organizan caldosa y música para pasar el apagón.',
    rewardCup: 95,
    moodGain: 32,
    socialGain: 35,
  },
  {
    id: 'cumple_vecino',
    title: 'Cumpleaños de la Vecina',
    description: 'Hay cake casero, refresco y buen ambiente en la cuadra.',
    rewardCup: 85,
    moodGain: 25,
    socialGain: 28,
  },
  {
    id: 'motor_agua',
    title: 'Arreglo del Motor de Agua',
    description: 'La cuadra coopera para que vuelva el agua a todos los tanques.',
    rewardCup: 140,
    moodGain: 18,
    socialGain: 24,
  },
];

export interface DeliveryGig {
  id: string;
  targetPoiId: string;
  targetLabel: string;
  district: string;
  rewardCup: number;
  x: number;
  z: number;
}

export const DELIVERY_ROUTES: DeliveryGig[] = [
  { id: 'del_miramar', targetPoiId: 'poi_piquera_miramar', targetLabel: 'Piquera Miramar', district: 'Miramar', rewardCup: 155, x: -210, z: 4.4 },
  { id: 'del_vedado', targetPoiId: 'poi_coppelia', targetLabel: 'Heladería Coppelia', district: 'El Vedado', rewardCup: 145, x: -16, z: -220 },
  { id: 'del_alamar', targetPoiId: 'poi_policlinico', targetLabel: 'Policlínico Alamar', district: 'Alamar', rewardCup: 185, x: 262, z: -220 },
  { id: 'del_guanab', targetPoiId: 'poi_panaderia', targetLabel: 'Panadería Guanabacoa', district: 'Guanabacoa', rewardCup: 150, x: 180, z: 4.4 },
  { id: 'del_playa', targetPoiId: 'poi_playa_este', targetLabel: 'Playa del Este', district: 'Playa del Este', rewardCup: 135, x: 112, z: 48 },
];

export interface ExtraNeeds {
  hygiene: number;
  social: number;
  fun: number;
  health: number;
}

export const CART_BUY_COST_CUP = 250;

export interface ExpansionState {
  ownsCart: boolean;
  activeVehicle: VehicleId;
  ownedVehicles: VehicleId[];
  weatherId: WeatherId;
  roofReinforced: boolean;
  waterStoredForCyclone: boolean;
  radioIndex: number;
  radioStation: RadioStationId;
  stashCup: number;
  libretaDay: number;
  libretaQueueDoneDay: number;
  libretaBought: Record<string, number>;
  clanName: string;
  clanContributed: Record<string, number>;
  ownedPadrinos: string[];
  localeBids: Record<string, number>;
  ownedLocales: string[];
  houseUpgrades: string[];
  // Sims & Barrio life additions
  extraNeeds: ExtraNeeds;
  skills: Record<SkillId, number>; // XP 0..1000 (every 100 = 1 level)
  relationships: Record<FriendId, number>; // 0..100
  ownedPlots: string[];
  rentedPlots: string[];
  lastRentDay: number;
  homeFault: HomeFaultId | null;
  activeEventIndex: number;
  lastEventDay: number;
  activeDeliveryId: string | null;
  fishCaught: number;
  police: PoliceState;
  identity: Identity | null;
  careerXp: number;
  drivingLicense: boolean;
  pet: Pet | null;
  sales: Sale[];
  businesses: Record<string, Business>;
  homes: Record<string, string[]>;
  pubs: Publication[];
  subscribers: number;
  following: string[];
  subscribedTo: string[];
  transfers: Transfer[];
  videoMemory: Record<string, VideoMemory>;
  partner: FriendId | null;
  lastChatDay: Partial<Record<FriendId, number>>;
  position: { x: number; z: number } | null; // null = home
}

export interface PoliceState {
  wantedLevel: number; // 0..3
  circulado: boolean;
  recognition: number; // 0..100
  evadeSec: number;
  jailSec: number;
}

const EXPANSION_KEY = 'el_reparto_expansion_v1';

export function getSkillLevel(xp: number): number {
  return Math.min(10, 1 + Math.floor(Math.max(0, xp) / 100));
}

export function defaultExpansionState(): ExpansionState {
  return {
    ownsCart: false,
    activeVehicle: 'pie',
    ownedVehicles: ['pie'],
    weatherId: 'soleado',
    roofReinforced: false,
    waterStoredForCyclone: false,
    radioIndex: 0,
    radioStation: 'son',
    stashCup: 0,
    libretaDay: 1,
    libretaQueueDoneDay: 0,
    libretaBought: {},
    clanName: 'Los del Reparto',
    clanContributed: {},
    ownedPadrinos: [],
    localeBids: {
      loc_malecon: 1100,
      loc_vedado: 920,
      loc_miramar: 1450,
    },
    ownedLocales: [],
    houseUpgrades: [],
    extraNeeds: {
      hygiene: 75,
      social: 65,
      fun: 60,
      health: 88,
    },
    skills: {
      cocina: 0,
      mecanica: 0,
      carisma: 0,
      electricidad: 0,
      calle: 0,
    },
    relationships: {
      yosvani: 10,
      dayana: 10,
      reinier: 10,
      mayelin: 10,
    },
    ownedPlots: [],
    rentedPlots: [],
    lastRentDay: 0,
    homeFault: null,
    activeEventIndex: 0,
    lastEventDay: 0,
    activeDeliveryId: null,
    fishCaught: 0,
    police: { wantedLevel: 0, circulado: false, recognition: 0, evadeSec: 0, jailSec: 0 },
    position: null,
    identity: null,
    careerXp: 0,
    drivingLicense: false,
    pet: null,
    sales: [],
    businesses: {},
    homes: {},
    pubs: [],
    subscribers: 0,
    following: [],
    subscribedTo: [],
    transfers: [],
    videoMemory: {},
    partner: null,
    lastChatDay: {},
  };
}

export function needsLicense(id: VehicleId | undefined): boolean {
  return id === 'motorina' || id === 'almendron';
}

function clampNum(value: unknown, max: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(max, value)) : 0;
}

export function loadExpansionState(): ExpansionState {
  const base = defaultExpansionState();
  try {
    const raw = window.localStorage.getItem(EXPANSION_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<ExpansionState>;
    return {
      ...base,
      ...parsed,
      // Backward compatibility: existing saves from before ownsCart existed already had the cart
      ownsCart: typeof parsed.ownsCart === 'boolean' ? parsed.ownsCart : true,
      ownedVehicles:
        Array.isArray(parsed.ownedVehicles) && parsed.ownedVehicles.length > 0
          ? Array.from(new Set(['pie', ...parsed.ownedVehicles])) as VehicleId[]
          : base.ownedVehicles,
      libretaBought: parsed.libretaBought ?? {},
      clanContributed: parsed.clanContributed ?? {},
      ownedPadrinos: Array.isArray(parsed.ownedPadrinos) ? parsed.ownedPadrinos : [],
      localeBids: { ...base.localeBids, ...(parsed.localeBids ?? {}) },
      ownedLocales: Array.isArray(parsed.ownedLocales) ? parsed.ownedLocales : [],
      houseUpgrades: Array.isArray(parsed.houseUpgrades) ? parsed.houseUpgrades : [],
      stashCup: typeof parsed.stashCup === 'number' && Number.isFinite(parsed.stashCup) ? Math.max(0, parsed.stashCup) : 0,
      radioStation:
        parsed.radioStation === 'off' || parsed.radioStation === 'son' || parsed.radioStation === 'malecon'
          ? parsed.radioStation
          : 'son',
      extraNeeds: {
        hygiene: parsed.extraNeeds?.hygiene ?? base.extraNeeds.hygiene,
        social: parsed.extraNeeds?.social ?? base.extraNeeds.social,
        fun: parsed.extraNeeds?.fun ?? base.extraNeeds.fun,
        health: parsed.extraNeeds?.health ?? base.extraNeeds.health,
      },
      skills: {
        ...base.skills,
        ...(parsed.skills ?? {}),
      },
      relationships: {
        ...base.relationships,
        ...(parsed.relationships ?? {}),
      },
      ownedPlots: Array.isArray(parsed.ownedPlots) ? parsed.ownedPlots : [],
      rentedPlots: Array.isArray(parsed.rentedPlots) ? parsed.rentedPlots : [],
      lastRentDay: typeof parsed.lastRentDay === 'number' ? parsed.lastRentDay : 0,
      homeFault: parsed.homeFault ?? null,
      activeEventIndex: typeof parsed.activeEventIndex === 'number' ? parsed.activeEventIndex : 0,
      lastEventDay: typeof parsed.lastEventDay === 'number' ? parsed.lastEventDay : 0,
      activeDeliveryId: typeof parsed.activeDeliveryId === 'string' ? parsed.activeDeliveryId : null,
      fishCaught: typeof parsed.fishCaught === 'number' ? parsed.fishCaught : 0,
      police: {
        wantedLevel: Math.floor(clampNum(parsed.police?.wantedLevel, 3)),
        circulado: parsed.police?.circulado === true,
        recognition: clampNum(parsed.police?.recognition, 100),
        evadeSec: clampNum(parsed.police?.evadeSec, 36),
        jailSec: clampNum(parsed.police?.jailSec, 8),
      },
      partner: parsed.partner && parsed.partner in base.relationships ? parsed.partner : null,
      lastChatDay: parsed.lastChatDay ?? {},
      pubs: Array.isArray(parsed.pubs) ? parsed.pubs : [],
      subscribers: clampNum(parsed.subscribers, 10_000_000),
      following: Array.isArray(parsed.following) ? parsed.following : [],
      subscribedTo: Array.isArray(parsed.subscribedTo) ? parsed.subscribedTo : [],
      transfers: Array.isArray(parsed.transfers) ? parsed.transfers : [],
      videoMemory: parsed.videoMemory ?? {},
      homes: parsed.homes ?? {},
      businesses: parsed.businesses ?? {},
      sales: Array.isArray(parsed.sales) ? parsed.sales : [],
      pet:
        parsed.pet?.kind === 'perro' || parsed.pet?.kind === 'gato'
          ? { kind: parsed.pet.kind, hunger: clampNum(parsed.pet.hunger, 100) }
          : null,
      drivingLicense: parsed.drivingLicense === true,
      // Sin licencia no se puede seguir en un vehículo de motor
      activeVehicle:
        parsed.drivingLicense !== true && needsLicense(parsed.activeVehicle) ? 'pie' : parsed.activeVehicle ?? 'pie',
      careerXp: clampNum(parsed.careerXp, 1_000_000),
      identity: parsed.identity?.id ? parsed.identity : null,
      position:
        Number.isFinite(parsed.position?.x) && Number.isFinite(parsed.position?.z)
          ? { x: parsed.position!.x, z: parsed.position!.z }
          : null,
    };
  } catch {
    return base;
  }
}

export function saveExpansionState(data: ExpansionState): void {
  try {
    window.localStorage.setItem(EXPANSION_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetExpansionState(): ExpansionState {
  const fresh = defaultExpansionState();
  saveExpansionState(fresh);
  return fresh;
}
