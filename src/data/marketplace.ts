import { AUCTION_LOCALES, EXTRA_PLOTS, HOUSE_UPGRADES, VEHICLES, type ExpansionState, type VehicleId } from './expansionContent';
import { cloneDefaultPlotV1, type SaveData } from './defaultPlot';

export interface Sale {
  id: string;
  itemId: string;
  label: string;
  priceCup: number;
  sellAt: number; // ms: cuándo aparece el comprador
  backup?: unknown; // datos para devolver el artículo si se retira
}

export interface Sellable {
  itemId: string; // "tipo:clave"
  label: string;
  qty: number;
  valueCup: number; // precio justo de segunda mano
}

// El máximo (1,5 × el valor) queda por debajo del precio de compra: no se gana dinero revendiendo
export const MAX_PRICE_MULT = 1.5;
const USED = 0.6;

export function getSellables(state: SaveData, ex: ExpansionState): Sellable[] {
  const list: Sellable[] = [];
  const add = (itemId: string, label: string, qty: number, valueCup: number) => {
    if (qty > 0) list.push({ itemId, label, qty, valueCup: Math.round(valueCup) });
  };
  add('charcoal', 'Saco de carbón', state.rp.charcoal_bags, 50);
  add('fish', 'Pescado', ex.fishCaught, 65);
  add('ecoflow', 'Estación EcoFlow', state.rp.ecoflow_owned ? 1 : 0, 600);
  add('solar_kit', 'Kit panel solar', state.rp.solar_kit_owned ? 1 : 0, 420);
  add('stock', 'Café y pan (unidad)', state.vendor_cart.stock, 10);
  add('cart', 'Carretilla', ex.ownsCart ? 1 : 0, 150);
  const phase = state.build_plot.current_phase;
  const built = state.build_plot.phases.slice(0, phase).reduce((sum, p) => sum + p.cost, 0);
  add('house', phase >= 2 ? 'Tu casa' : 'Tu obra', phase > 0 ? 1 : 0, built * USED);
  if (ex.pet) add('pet', ex.pet.kind === 'perro' ? 'Perro' : 'Gato', 1, 100 * USED);
  VEHICLES.filter((v) => v.id !== 'pie' && ex.ownedVehicles.includes(v.id)).forEach((v) => add(`veh:${v.id}`, v.name, 1, v.buyCostCup * USED));
  HOUSE_UPGRADES.filter((u) => ex.houseUpgrades.includes(u.id)).forEach((u) => add(`up:${u.id}`, u.name, 1, u.costCup * USED));
  EXTRA_PLOTS.filter((p) => ex.ownedPlots.includes(p.id)).forEach((p) => add(`plot:${p.id}`, p.name, 1, p.buyCostCup * USED));
  AUCTION_LOCALES.filter((l) => ex.ownedLocales.includes(l.id)).forEach((l) => add(`local:${l.id}`, l.name, 1, l.baseBidCup * USED));
  return list;
}

function toggle<T>(list: T[], value: T, on: boolean): T[] {
  const rest = list.filter((v) => v !== value);
  return on ? [...rest, value] : rest;
}

/** Saca el artículo del inventario y devuelve lo necesario para restaurarlo */
export function takeItem(state: SaveData, ex: ExpansionState, itemId: string): unknown {
  const [type, key] = itemId.split(':');
  if (type === 'charcoal') state.rp.charcoal_bags -= 1;
  else if (type === 'fish') ex.fishCaught -= 1;
  else if (type === 'stock') state.vendor_cart.stock -= 1;
  else if (type === 'ecoflow') state.rp.ecoflow_owned = false;
  else if (type === 'solar_kit') state.rp.solar_kit_owned = false;
  else if (type === 'cart') ex.ownsCart = false;
  else if (type === 'house') {
    const backup = state.build_plot;
    state.build_plot = cloneDefaultPlotV1().build_plot;
    return backup;
  } else if (type === 'pet') {
    const backup = ex.pet;
    ex.pet = null;
    return backup;
  } else if (type === 'veh') {
    ex.ownedVehicles = toggle(ex.ownedVehicles, key as VehicleId, false);
    if (ex.activeVehicle === key) ex.activeVehicle = 'pie';
  } else if (type === 'up') ex.houseUpgrades = toggle(ex.houseUpgrades, key as (typeof ex.houseUpgrades)[number], false);
  else if (type === 'plot') {
    const rented = ex.rentedPlots.includes(key);
    ex.ownedPlots = toggle(ex.ownedPlots, key, false);
    ex.rentedPlots = toggle(ex.rentedPlots, key, false);
    return rented;
  } else if (type === 'local') ex.ownedLocales = toggle(ex.ownedLocales, key, false);
  return undefined;
}

/** Devuelve el artículo. false si ya tienes otro igual y no cabe */
export function returnItem(state: SaveData, ex: ExpansionState, sale: Sale): boolean {
  const [type, key] = sale.itemId.split(':');
  if (type === 'charcoal') state.rp.charcoal_bags += 1;
  else if (type === 'fish') ex.fishCaught += 1;
  else if (type === 'stock') state.vendor_cart.stock += 1;
  else if (getSellables(state, ex).some((i) => i.itemId === sale.itemId)) return false;
  else if (type === 'ecoflow') state.rp.ecoflow_owned = true;
  else if (type === 'solar_kit') state.rp.solar_kit_owned = true;
  else if (type === 'cart') ex.ownsCart = true;
  else if (type === 'house') state.build_plot = sale.backup as SaveData['build_plot'];
  else if (type === 'pet') ex.pet = sale.backup as ExpansionState['pet'];
  else if (type === 'veh') ex.ownedVehicles = toggle(ex.ownedVehicles, key as VehicleId, true);
  else if (type === 'up') ex.houseUpgrades = toggle(ex.houseUpgrades, key as (typeof ex.houseUpgrades)[number], true);
  else if (type === 'plot') {
    ex.ownedPlots = toggle(ex.ownedPlots, key, true);
    ex.rentedPlots = toggle(ex.rentedPlots, key, sale.backup === true);
  } else if (type === 'local') ex.ownedLocales = toggle(ex.ownedLocales, key, true);
  return true;
}

/** Precio justo: unos 30 s. Más caro tarda más (unos 100 s en el máximo) */
export function saleDelayMs(price: number, value: number): number {
  return Math.round(30_000 * Math.pow(price / value, 3));
}
