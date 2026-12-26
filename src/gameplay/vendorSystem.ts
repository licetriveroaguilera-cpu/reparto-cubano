import { BALANCE } from '../data/balance';
import { getProvinceById, getRoleById } from '../data/cubaProvinces';
import { SaveData } from '../data/defaultPlot';
import { eventBus } from '../core/eventBus';
import { audioEngine } from '../core/audioEngine';
import { saveSystem } from '../core/saveSystem';

export interface SaleResult {
  ok: boolean;
  reason?: 'no_stock' | 'no_customer';
  amountCup?: number;
  isBlackoutBonus?: boolean;
}

export interface RestockResult {
  ok: boolean;
  added?: number;
  costCup?: number;
  reason?: 'full' | 'no_money';
}

export class VendorSystem {
  getUnitSalePrice(state: SaveData, cartLit: boolean): { price: number; isBonus: boolean } {
    const prov = getProvinceById(state.life.province_id);
    const role = getRoleById(state.life.role_id);
    const isBonus = state.power.is_blackout && cartLit;
    const blackoutMult = isBonus ? state.vendor_cart.blackout_price_bonus + role.blackoutBonusAdd : 1;
    const raw = state.vendor_cart.unit_price * prov.salesMult * role.priceMult * blackoutMult;
    return { price: Math.round(raw), isBonus };
  }

  sellOne(state: SaveData, cartLit: boolean): SaleResult {
    if (state.vendor_cart.stock <= 0) {
      audioEngine.playError();
      eventBus.emit('cart:empty', { attempted: true });
      eventBus.emit('toast:show', {
        text: 'Sin stock. Ve a La Bodega para abastecer.',
        tone: 'warn',
      });
      return { ok: false, reason: 'no_stock' };
    }

    const { price, isBonus } = this.getUnitSalePrice(state, cartLit);
    state.vendor_cart.stock = Math.max(0, Math.floor(state.vendor_cart.stock - 1));
    state.player.money_cup = Math.floor(state.player.money_cup + price);
    state.player.total_sales = Math.floor(state.player.total_sales + 1);
    state.life.needs.energy = Math.max(0, state.life.needs.energy - 1.2);
    state.life.needs.mood = Math.min(100, state.life.needs.mood + 1.8);
    if (isBonus) {
      state.stats.blackout_sales += 1;
    }

    audioEngine.playSale(isBonus);
    saveSystem.markDirty();
    // Save at end of every round of 3 sales or when stock runs out
    if (state.player.total_sales % 3 === 0 || state.vendor_cart.stock === 0) {
      saveSystem.saveAtomic(state, false);
    }

    eventBus.emit('sale:completed', {
      amountCup: price,
      isBlackoutBonus: isBonus,
      stock: state.vendor_cart.stock,
      totalSales: state.player.total_sales,
    });

    return { ok: true, amountCup: price, isBlackoutBonus: isBonus };
  }

  restock(state: SaveData): RestockResult {
    const space = state.vendor_cart.max_stock - state.vendor_cart.stock;
    if (space <= 0) {
      audioEngine.playError();
      eventBus.emit('toast:show', { text: 'La carretilla ya está llena.', tone: 'info' });
      return { ok: false, reason: 'full' };
    }

    const affordable = Math.floor(state.player.money_cup / state.vendor_cart.unit_cost);
    const toAdd = Math.min(space, BALANCE.RESTOCK_BATCH, affordable);
    if (toAdd <= 0) {
      audioEngine.playError();
      eventBus.emit('toast:show', {
        text: `Necesitas al menos ${state.vendor_cart.unit_cost} CUP para abastecer.`,
        tone: 'warn',
      });
      return { ok: false, reason: 'no_money' };
    }

    const costCup = toAdd * state.vendor_cart.unit_cost;
    state.player.money_cup -= costCup;
    state.vendor_cart.stock += toAdd;

    audioEngine.playRestock();
    saveSystem.saveAtomic(state, false);

    eventBus.emit('cart:restocked', {
      added: toAdd,
      costCup,
      stock: state.vendor_cart.stock,
    });
    eventBus.emit('toast:show', {
      text: `+${toAdd} café/pan (-${costCup} CUP)`,
      tone: 'success',
    });

    return { ok: true, added: toAdd, costCup };
  }

  rechargeAtBodega(state: SaveData): void {
    if (state.power.lamp_battery >= state.power.lamp_max_battery - 0.5) return;
    state.power.lamp_battery = Math.min(
      state.power.lamp_max_battery,
      state.power.lamp_battery + BALANCE.LAMP_RECHARGE_BODEGA_INSTANT
    );
    audioEngine.playPowerRestored();
    eventBus.emit('battery:changed', {
      battery: state.power.lamp_battery,
      maxBattery: state.power.lamp_max_battery,
    });
    eventBus.emit('toast:show', { text: 'Lámpara recargada en La Bodega.', tone: 'success' });
  }
}
