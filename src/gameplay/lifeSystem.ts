import { getProvinceById, getRoleById, RoleDefinition } from '../data/cubaProvinces';
import { SaveData } from '../data/defaultPlot';
import { eventBus } from '../core/eventBus';
import { audioEngine } from '../core/audioEngine';
import { saveSystem } from '../core/saveSystem';

export const DAY_DURATION_SEC = 90;
export const LICENSE_COST_CUP = 300;
export const MEAL_COST_CUP = 35;
export const WATER_COST_CUP = 15;

export class LifeSystem {
  private inspectorCooldownSec = 65;

  update(dt: number, state: SaveData, isPlaying: boolean): void {
    if (!isPlaying) return;

    const province = getProvinceById(state.life.province_id);
    const role = getRoleById(state.life.role_id);
    const n = state.life.needs;

    // Gentle Sims-style needs decay
    n.energy = Math.max(0, n.energy - dt * 0.42 * role.energyDrainMult);
    n.hunger = Math.max(0, n.hunger - dt * 0.34);
    n.water = Math.max(0, n.water - dt * (state.life.water_cut ? 0.56 : 0.32));

    // Mood reacts to blackout, water cut, energy, hunger, and solar house comfort
    const comfortBoost = state.build_plot.current_phase >= 3 ? 0.28 : state.build_plot.current_phase >= 2 ? 0.14 : 0;
    const blackoutPenalty = state.power.is_blackout && state.build_plot.current_phase < 3 ? 0.35 : 0;
    const waterPenalty = state.life.water_cut && state.life.tank_level <= 0 ? 0.28 : 0;
    const lowNeedPenalty = n.energy < 25 || n.hunger < 25 || n.water < 25 ? 0.25 : 0;
    const targetMoodDelta = comfortBoost - blackoutPenalty - waterPenalty - lowNeedPenalty - 0.05;
    n.mood = Math.max(0, Math.min(100, n.mood + dt * targetMoodDelta));

    // Rooftop water tank reserve during water cuts (Phase 3 protects water!)
    if (state.life.water_cut) {
      if (state.build_plot.current_phase >= 3) {
        state.life.tank_level = Math.max(0, state.life.tank_level - dt * 0.4);
      } else {
        state.life.tank_level = Math.max(0, state.life.tank_level - dt * 0.9);
      }
    } else {
      state.life.tank_level = Math.min(100, state.life.tank_level + dt * 2.5);
    }

    // Advance day cycle (triggers daily rent + water cut chance)
    state.life.day_elapsed_sec += dt;
    if (state.life.day_elapsed_sec >= DAY_DURATION_SEC) {
      state.life.day_elapsed_sec = 0;
      state.life.day += 1;

      // Daily rent deduction based on province tier
      const rent = province.dailyRentCup;
      if (state.player.money_cup >= rent) {
        state.player.money_cup -= rent;
        eventBus.emit('toast:show', {
          text: `Día ${state.life.day} en ${province.name} · Alquiler pagado (-${rent} CUP)`,
          tone: 'info',
        });
      } else {
        state.player.money_cup = 0;
        n.mood = Math.max(0, n.mood - 10);
        eventBus.emit('toast:show', {
          text: `Día ${state.life.day} · No alcanzó para el alquiler (-10 ánimo).`,
          tone: 'warn',
        });
      }

      // Dynamic water cut check based on province infrastructure
      const nextWaterCut = Math.random() < province.waterCutRisk;
      if (nextWaterCut !== state.life.water_cut) {
        state.life.water_cut = nextWaterCut;
        if (nextWaterCut) {
          eventBus.emit('toast:show', {
            text: state.build_plot.current_phase >= 3
              ? 'Corte de agua en la zona · Tu tanque elevado te protege.'
              : 'Corte de agua en la zona. Reserva agua en La Bodega.',
            tone: 'warn',
          });
        } else {
          eventBus.emit('toast:show', {
            text: 'Llegó el agua a la red del barrio.',
            tone: 'success',
          });
        }
      }

      saveSystem.saveAtomic(state, false);
    }

    // Periodic Inspector check if operating without TCP license
    this.inspectorCooldownSec -= dt;
    if (this.inspectorCooldownSec <= 0) {
      this.inspectorCooldownSec = 60 + Math.random() * 45;
      if (state.player.total_sales >= 3 && !state.life.has_license) {
        const fine = Math.min(state.player.money_cup, Math.round(45 * province.salesMult));
        state.player.money_cup = Math.max(0, state.player.money_cup - fine);
        state.life.fines_count += 1;
        state.life.conduct_score = Math.max(0, state.life.conduct_score - 6);
        audioEngine.playError();
        saveSystem.saveAtomic(state, false);
        eventBus.emit('toast:show', {
          text: `Inspector: venta sin licencia (-${fine} CUP). Saca tu licencia en Vida.`,
          tone: 'warn',
        });
      } else if (state.life.has_license && state.life.conduct_score < 100) {
        state.life.conduct_score = Math.min(100, state.life.conduct_score + 2);
      }
    }
  }

  eatMeal(state: SaveData): boolean {
    if (state.player.money_cup < MEAL_COST_CUP) {
      audioEngine.playError();
      eventBus.emit('toast:show', { text: `Necesitas ${MEAL_COST_CUP} CUP para comer.`, tone: 'warn' });
      return false;
    }
    state.player.money_cup -= MEAL_COST_CUP;
    state.life.needs.hunger = Math.min(100, state.life.needs.hunger + 38);
    state.life.needs.energy = Math.min(100, state.life.needs.energy + 16);
    state.life.needs.mood = Math.min(100, state.life.needs.mood + 10);
    audioEngine.playRestock();
    saveSystem.saveAtomic(state, false);
    eventBus.emit('toast:show', { text: `Frita y refresco (-${MEAL_COST_CUP} CUP). +Hambre`, tone: 'success' });
    return true;
  }

  drinkWater(state: SaveData): boolean {
    if (state.player.money_cup < WATER_COST_CUP) {
      audioEngine.playError();
      eventBus.emit('toast:show', { text: `Necesitas ${WATER_COST_CUP} CUP para agua.`, tone: 'warn' });
      return false;
    }
    state.player.money_cup -= WATER_COST_CUP;
    state.life.needs.water = Math.min(100, state.life.needs.water + 42);
    state.life.tank_level = Math.min(100, state.life.tank_level + 25);
    audioEngine.playRestock();
    saveSystem.saveAtomic(state, false);
    eventBus.emit('toast:show', { text: `Agua fría (-${WATER_COST_CUP} CUP). +Agua`, tone: 'success' });
    return true;
  }

  restAtHome(state: SaveData): boolean {
    if (state.build_plot.current_phase < 1) {
      // Quick street bench rest
      state.life.needs.energy = Math.min(100, state.life.needs.energy + 20);
      state.life.needs.mood = Math.min(100, state.life.needs.mood + 8);
      audioEngine.playUiClick();
      eventBus.emit('toast:show', { text: 'Descanso rápido en el portal (+20 Energía).', tone: 'info' });
      return true;
    }
    const boost = state.build_plot.current_phase >= 2 ? 48 : 30;
    state.life.needs.energy = Math.min(100, state.life.needs.energy + boost);
    state.life.needs.mood = Math.min(100, state.life.needs.mood + 22);
    if (state.build_plot.current_phase >= 3) {
      state.life.needs.water = Math.min(100, state.life.needs.water + 24);
    }
    audioEngine.playPowerRestored();
    saveSystem.saveAtomic(state, false);
    eventBus.emit('toast:show', { text: `Descanso en tu casa F${state.build_plot.current_phase} (+${boost} Energía).`, tone: 'success' });
    return true;
  }

  buyLicense(state: SaveData): boolean {
    if (state.life.has_license) return false;
    if (state.player.money_cup < LICENSE_COST_CUP) {
      audioEngine.playError();
      eventBus.emit('toast:show', { text: `Necesitas ${LICENSE_COST_CUP} CUP para la licencia TCP.`, tone: 'warn' });
      return false;
    }
    state.player.money_cup -= LICENSE_COST_CUP;
    state.life.has_license = true;
    state.life.conduct_score = Math.min(100, state.life.conduct_score + 10);
    audioEngine.playBuild();
    saveSystem.saveAtomic(state, false);
    eventBus.emit('toast:show', { text: 'Licencia TCP activa. Trabaja tranquilo frente a inspectores.', tone: 'success' });
    return true;
  }

  selectOrUnlockRole(state: SaveData, role: RoleDefinition): boolean {
    const unlocked = state.life.unlocked_roles.includes(role.id);
    if (unlocked) {
      state.life.role_id = role.id;
      audioEngine.playUiClick();
      saveSystem.saveAtomic(state, false);
      eventBus.emit('toast:show', { text: `Oficio activo: ${role.name}`, tone: 'success' });
      return true;
    }
    if (state.player.money_cup < role.unlockCostCup) {
      audioEngine.playError();
      eventBus.emit('toast:show', {
        text: `Faltan ${role.unlockCostCup - state.player.money_cup} CUP para ${role.name}.`,
        tone: 'warn',
      });
      return false;
    }
    state.player.money_cup -= role.unlockCostCup;
    state.life.unlocked_roles.push(role.id);
    state.life.role_id = role.id;
    audioEngine.playBuild();
    saveSystem.saveAtomic(state, false);
    eventBus.emit('toast:show', { text: `Desbloqueado: ${role.name}`, tone: 'success' });
    return true;
  }

  exchangeCupToUsd(state: SaveData): boolean {
    const prov = getProvinceById(state.life.province_id);
    if (state.player.money_cup < prov.exchangeRate) {
      audioEngine.playError();
      eventBus.emit('toast:show', { text: `Necesitas ${prov.exchangeRate} CUP para 1 USD.`, tone: 'warn' });
      return false;
    }
    state.player.money_cup -= prov.exchangeRate;
    state.life.usd_balance += 1;
    audioEngine.playSale(false);
    saveSystem.saveAtomic(state, false);
    eventBus.emit('toast:show', { text: `Cambiaste ${prov.exchangeRate} CUP → 1 USD.`, tone: 'success' });
    return true;
  }

  exchangeUsdToCup(state: SaveData): boolean {
    const prov = getProvinceById(state.life.province_id);
    if (state.life.usd_balance < 1) {
      audioEngine.playError();
      eventBus.emit('toast:show', { text: 'No tienes USD para cambiar.', tone: 'warn' });
      return false;
    }
    state.life.usd_balance -= 1;
    state.player.money_cup += prov.exchangeRate;
    audioEngine.playSale(false);
    saveSystem.saveAtomic(state, false);
    eventBus.emit('toast:show', { text: `Cambiaste 1 USD → ${prov.exchangeRate} CUP.`, tone: 'success' });
    return true;
  }

  travelToProvince(state: SaveData, provinceId: string): boolean {
    if (state.life.province_id === provinceId) return false;
    const dest = getProvinceById(provinceId);
    if (state.player.money_cup < dest.travelCostCup) {
      audioEngine.playError();
      eventBus.emit('toast:show', {
        text: `Pasaje a ${dest.name}: ${dest.travelCostCup} CUP.`,
        tone: 'warn',
      });
      return false;
    }
    state.player.money_cup -= dest.travelCostCup;
    state.life.province_id = dest.id;
    state.power.cycle_elapsed_sec = 0;
    state.life.water_cut = Math.random() < dest.waterCutRisk * 0.65;
    state.life.needs.energy = Math.max(15, state.life.needs.energy - 8);
    state.life.needs.mood = Math.min(100, state.life.needs.mood + 12);
    audioEngine.playPowerRestored();
    saveSystem.saveAtomic(state, false);
    eventBus.emit('toast:show', {
      text: `Llegaste a ${dest.name} (-${dest.travelCostCup} CUP).`,
      tone: 'success',
    });
    return true;
  }
}
