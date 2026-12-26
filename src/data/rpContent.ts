export interface RoleplayFaction {
  id: 'ciudadano' | 'cuentapropista' | 'policia' | 'inspector' | 'medico' | 'influencer';
  name: string;
  description: string;
  perk: string;
  color: string;
}

export const RP_FACTIONS: RoleplayFaction[] = [
  {
    id: 'ciudadano',
    name: 'Ciudadano',
    description: 'Explora Cuba, alquila vivienda, compra tu solar y participa en el barrio.',
    perk: 'Gasto de energía -10%',
    color: '#9db4c0',
  },
  {
    id: 'cuentapropista',
    name: 'Cuentapropista / Negocio',
    description: 'Cafetería, carretilla, barbería o taller. El motor real del reparto.',
    perk: '+15% en ventas de negocio',
    color: '#e5ab47',
  },
  {
    id: 'policia',
    name: 'Policía (PNR)',
    description: 'Vigila el orden en piqueras, tránsito y calles durante apagones.',
    perk: 'Estipendio estatal + autoridad RP',
    color: '#5b8ec4',
  },
  {
    id: 'inspector',
    name: 'Inspector',
    description: 'Controla licencias TCP, precios justos y zonas autorizadas.',
    perk: 'Conducta protegida + bonos de control',
    color: '#d48252',
  },
  {
    id: 'medico',
    name: 'Médico / Rescate',
    description: 'Atiende emergencias del barrio y cuida la salud de los vecinos.',
    perk: 'Recupera ánimo y energía más rápido',
    color: '#6ec2a4',
  },
  {
    id: 'influencer',
    name: 'Influencer / Creador',
    description: 'Graba directos de apagones, viajes por provincias y vida cotidiana.',
    perk: 'Publica clips virales por CUP y seguidores',
    color: '#c988d6',
  },
];

export interface StateJob {
  id: string;
  name: string;
  shiftDesc: string;
  payCup: number;
  energyCost: number;
  moodCost: number;
  minFaction?: RoleplayFaction['id'];
}

export const STATE_JOBS: StateJob[] = [
  {
    id: 'barrendero',
    name: 'Servicios Comunales',
    shiftDesc: 'Limpieza de la calle y recogida básica (pago automático).',
    payCup: 55,
    energyCost: 14,
    moodCost: 4,
  },
  {
    id: 'cartero',
    name: 'Cartero / Mensajería',
    shiftDesc: 'Entrega de correspondencia en la manzana.',
    payCup: 70,
    energyCost: 16,
    moodCost: 2,
  },
  {
    id: 'cajero_estatal',
    name: 'Dependiente de Bodega',
    shiftDesc: 'Organizar la libreta y atender la cola estatal.',
    payCup: 85,
    energyCost: 18,
    moodCost: 6,
  },
  {
    id: 'sereno',
    name: 'Sereno Nocturno',
    shiftDesc: 'Vigilancia en garaje o almacén durante la noche.',
    payCup: 95,
    energyCost: 20,
    moodCost: 5,
  },
  {
    id: 'electrico',
    name: 'Técnico Eléctrico (UNE)',
    shiftDesc: 'Revisión de transformador y líneas del barrio.',
    payCup: 120,
    energyCost: 22,
    moodCost: 6,
  },
];

export type RevolicoItemKind =
  | 'ecoflow'
  | 'solar_kit'
  | 'charcoal'
  | 'fuel'
  | 'water_jug'
  | 'food_combo'
  | 'cement_bag';

export interface RevolicoListing {
  id: string;
  title: string;
  seller: string;
  province: string;
  kind: RevolicoItemKind;
  priceCup: number;
  isMine?: boolean;
}

export const REVOLICO_TEMPLATES: Array<{
  kind: RevolicoItemKind;
  label: string;
  suggestedCup: number;
  effectText: string;
}> = [
  { kind: 'ecoflow', label: 'Estación EcoFlow / Power Station', suggestedCup: 950, effectText: 'Energía portátil automática en apagones' },
  { kind: 'solar_kit', label: 'Kit Panel Solar Básico', suggestedCup: 650, effectText: 'Recarga lámpara y batería sin luz' },
  { kind: 'charcoal', label: 'Saco de carbón vegetal', suggestedCup: 80, effectText: 'Permite cocinar aunque haya apagón (+45 Hambre)' },
  { kind: 'fuel', label: 'Pomo de combustible (5L)', suggestedCup: 160, effectText: '+35% Combustible para guagua/moto' },
  { kind: 'water_jug', label: 'Bidón de agua limpia', suggestedCup: 45, effectText: '+40% Agua y tanque de reserva' },
  { kind: 'food_combo', label: 'Combo comida criolla', suggestedCup: 95, effectText: '+55% Hambre y +18% Ánimo' },
  { kind: 'cement_bag', label: 'Saco de cemento / bloques', suggestedCup: 140, effectText: 'Descuento rápido o reventa para obra' },
];

export const INITIAL_REVOLICO_LISTINGS: RevolicoListing[] = [
  {
    id: 'rev_1',
    title: 'EcoFlow River 2 nueva en caja',
    seller: 'Yosvani_Vedado',
    province: 'La Habana',
    kind: 'ecoflow',
    priceCup: 920,
  },
  {
    id: 'rev_2',
    title: 'Saco de carbón seco (rinde varios días)',
    seller: 'Mireya_Pinar',
    province: 'Pinar del Río',
    kind: 'charcoal',
    priceCup: 75,
  },
  {
    id: 'rev_3',
    title: 'Kit solar portátil 60W + bombillos',
    seller: 'Frank_Stgo',
    province: 'Santiago de Cuba',
    kind: 'solar_kit',
    priceCup: 620,
  },
  {
    id: 'rev_4',
    title: 'Combustible especial 5 litros',
    seller: 'Chicho_Moto',
    province: 'Matanzas',
    kind: 'fuel',
    priceCup: 155,
  },
  {
    id: 'rev_5',
    title: 'Bidón 20L agua filtrada',
    seller: 'Liset_Aguatera',
    province: 'Camagüey',
    kind: 'water_jug',
    priceCup: 45,
  },
  {
    id: 'rev_6',
    title: 'Combo arroz, frijoles y carne',
    seller: 'Rest_LaEsquina',
    province: 'Holguín',
    kind: 'food_combo',
    priceCup: 90,
  },
];

export const AVATAR_OPTIONS = {
  skin: [
    { label: 'Claro', hex: 0xe3b48c },
    { label: 'Trigueño', hex: 0xc68a5e },
    { label: 'Mestizo', hex: 0xa86f49 },
    { label: 'Moreno', hex: 0x865436 },
    { label: 'Oscuro', hex: 0x5c3823 },
  ],
  shirt: [
    { label: 'Guayabera Blanca', hex: 0xf3ead7 },
    { label: 'Turquesa Malecón', hex: 0x3b9aa1 },
    { label: 'Coral Santiago', hex: 0xd15d47 },
    { label: 'Amarillo Mango', hex: 0xe3b247 },
    { label: 'Verde Palma', hex: 0x4b7d4c },
    { label: 'Azul PNR', hex: 0x2e4e7a },
  ],
  pants: [
    { label: 'Azul Mezclilla', hex: 0x2f4d5e },
    { label: 'Caqui', hex: 0x9b8662 },
    { label: 'Negro', hex: 0x27282b },
    { label: 'Vino', hex: 0x6b2f35 },
  ],
  hat: [
    { label: 'Yarey / Guano', hex: 0xe2c27e },
    { label: 'Gorra Roja', hex: 0x9b3126 },
    { label: 'Gorra Azul', hex: 0x2e5380 },
    { label: 'Sin sombrero', hex: null as number | null },
  ],
};

export type ProvinceArchStyle = 'habana' | 'pinar' | 'centro' | 'oriente';

export function getProvinceArchStyle(provinceId: string): ProvinceArchStyle {
  if (provinceId === 'pinar_del_rio' || provinceId === 'isla_juventud') return 'pinar';
  if (
    provinceId === 'sancti_spiritus' ||
    provinceId === 'cienfuegos' ||
    provinceId === 'villa_clara' ||
    provinceId === 'camaguey' ||
    provinceId === 'ciego_de_avila'
  ) {
    return 'centro';
  }
  if (
    provinceId === 'santiago_de_cuba' ||
    provinceId === 'holguin' ||
    provinceId === 'granma' ||
    provinceId === 'guantanamo' ||
    provinceId === 'las_tunas'
  ) {
    return 'oriente';
  }
  return 'habana';
}

export const ARCH_PALETTES: Record<
  ProvinceArchStyle,
  {
    name: string;
    bodegaWall: number;
    houseColors: [number, number, number, number, number, number];
    shutterColor: number;
    roofColor: number;
    pitchedRoofVisible: boolean;
  }
> = {
  habana: {
    name: 'Colonial Habanero',
    bodegaWall: 0xe0b35e,
    houseColors: [0x4b9aa0, 0xcf6f58, 0xd87c62, 0xeee1ca, 0x5aa3a8, 0xe3b868],
    shutterColor: 0x2f6a70,
    roofColor: 0xb1553b,
    pitchedRoofVisible: false,
  },
  pinar: {
    name: 'Teja Criolla de Vueltabajo',
    bodegaWall: 0xe7dcc5,
    houseColors: [0x6e8f6b, 0xd9a86c, 0xeee4cf, 0x89a385, 0xc87d55, 0xe0c492],
    shutterColor: 0x456343,
    roofColor: 0xa34c33,
    pitchedRoofVisible: true,
  },
  centro: {
    name: 'Señorial del Centro',
    bodegaWall: 0xdca54d,
    houseColors: [0xe9c46a, 0xbc5646, 0xf2e4c9, 0x467985, 0xd47d57, 0xe8bc5b],
    shutterColor: 0x2c4b5c,
    roofColor: 0x99422f,
    pitchedRoofVisible: true,
  },
  oriente: {
    name: 'Caribeño Oriental',
    bodegaWall: 0xe88a5d,
    houseColors: [0x3d72a8, 0xe6a83c, 0xd95f4f, 0xf5e8cf, 0x4ea39e, 0xe87b56],
    shutterColor: 0x244c78,
    roofColor: 0x7b4a3a,
    pitchedRoofVisible: true,
  },
};
