import type { ExpansionState } from './expansionContent';

export type BusinessType = 'paladar' | 'barberia' | 'tienda';

export interface Business {
  type: BusinessType;
  stock: number;
  priceCup: number;
}

export const BUSINESS_TYPES: Record<BusinessType, { name: string; unit: string; costCup: number; fairCup: number }> = {
  paladar: { name: 'Paladar', unit: 'raciones', costCup: 60, fairCup: 110 },
  barberia: { name: 'Barbería', unit: 'pelados (insumos)', costCup: 15, fairCup: 60 },
  tienda: { name: 'Tienda de aseo', unit: 'productos', costCup: 40, fairCup: 70 },
};

export const BUSINESS_PACK = 5;
export const BUSINESS_MAX_STOCK = 30;
export const BUSINESS_TICK_MS = 30_000;

/** Probabilidad de vender una unidad en cada ciclo: más caro, menos clientes */
export function saleChance(business: Business, salesMult: number): number {
  const ratio = business.priceCup / BUSINESS_TYPES[business.type].fairCup;
  return Math.max(0, Math.min(0.95, (1.6 - 0.9 * ratio) * salesMult));
}

/** Atiende un ciclo de clientes y devuelve lo recaudado */
export function runBusinesses(ex: ExpansionState, salesMult: number, random = Math.random): number {
  let total = 0;
  for (const id of ex.ownedLocales) {
    const business = ex.businesses[id];
    if (!business || business.stock <= 0 || random() >= saleChance(business, salesMult)) continue;
    business.stock -= 1;
    total += business.priceCup;
  }
  return total;
}
