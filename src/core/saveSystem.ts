import { SaveData, cloneDefaultPlotV1 } from '../data/defaultPlot';
import {
  migrateToLatest,
  migrateV1ToV2,
  migrateV2ToV3,
  migrateV3ToV4,
  migrateV4ToV5,
  validateSaveShape,
} from './migrations';
import { eventBus } from './eventBus';

const STORAGE_MAIN = 'el_reparto_mvp_save.json';
const STORAGE_TMP = 'el_reparto_mvp_save.json.tmp';
const STORAGE_BAK = 'el_reparto_mvp_save.json.bak';

export type SaveRecoverySource = 'main' | 'bak' | 'default' | 'migrated';

export interface LoadResult {
  data: SaveData;
  source: SaveRecoverySource;
}

class SaveSystem {
  private dirty = false;

  markDirty(): void {
    this.dirty = true;
  }

  isDirty(): boolean {
    return this.dirty;
  }

  private normalizeIntegers(data: SaveData): SaveData {
    return {
      ...data,
      schema_version: 5,
      saved_at_epoch: Math.floor(Date.now() / 1000),
      player: {
        ...data.player,
        money_cup: Math.max(0, Math.floor(data.player.money_cup)),
        total_sales: Math.max(0, Math.floor(data.player.total_sales)),
        reputation: Math.max(0, Math.min(100, Math.floor(data.player.reputation))),
      },
      power: {
        ...data.power,
        cycle_elapsed_sec: Number(Math.max(0, data.power.cycle_elapsed_sec).toFixed(2)),
        lamp_battery: Number(
          Math.max(0, Math.min(data.power.lamp_max_battery, data.power.lamp_battery)).toFixed(2)
        ),
      },
      vendor_cart: {
        ...data.vendor_cart,
        stock: Math.max(0, Math.min(data.vendor_cart.max_stock, Math.floor(data.vendor_cart.stock))),
        unit_cost: Math.max(1, Math.floor(data.vendor_cart.unit_cost)),
        unit_price: Math.max(1, Math.floor(data.vendor_cart.unit_price)),
      },
      build_plot: {
        ...data.build_plot,
        current_phase: Math.max(0, Math.min(3, Math.floor(data.build_plot.current_phase))),
        phases: data.build_plot.phases.map((p) => ({ ...p })),
      },
      stats: {
        blackout_sales: Math.max(0, Math.floor(data.stats.blackout_sales)),
        blackouts_survived: Math.max(0, Math.floor(data.stats.blackouts_survived)),
      },
      life: {
        ...data.life,
        day: Math.max(1, Math.floor(data.life.day)),
        day_elapsed_sec: Number(Math.max(0, data.life.day_elapsed_sec).toFixed(2)),
        conduct_score: Math.max(0, Math.min(100, Math.floor(data.life.conduct_score))),
        usd_balance: Math.max(0, Math.floor(data.life.usd_balance)),
        tank_level: Number(Math.max(0, Math.min(100, data.life.tank_level)).toFixed(1)),
        needs: {
          energy: Number(Math.max(0, Math.min(100, data.life.needs.energy)).toFixed(1)),
          hunger: Number(Math.max(0, Math.min(100, data.life.needs.hunger)).toFixed(1)),
          water: Number(Math.max(0, Math.min(100, data.life.needs.water)).toFixed(1)),
          mood: Number(Math.max(0, Math.min(100, data.life.needs.mood)).toFixed(1)),
        },
        fines_count: Math.max(0, Math.floor(data.life.fines_count)),
      },
      rp: {
        ...data.rp,
        fuel_level: Number(Math.max(0, Math.min(100, data.rp.fuel_level)).toFixed(1)),
        charcoal_bags: Math.max(0, Math.floor(data.rp.charcoal_bags)),
        followers: Math.max(0, Math.floor(data.rp.followers)),
        my_listings: data.rp.my_listings.slice(0, 20),
      },
      roadmap: data.roadmap.slice(0, 60).map((r) => ({ ...r })),
    };
  }

  /**
   * Atomic write flow: write .tmp -> parse & validate -> backup existing main to .bak -> promote .tmp -> main.
   */
  saveAtomic(state: SaveData, notify = false): boolean {
    try {
      const normalized = this.normalizeIntegers(state);
      const serialized = JSON.stringify(normalized);

      // 1. Write temporary key first
      localStorage.setItem(STORAGE_TMP, serialized);

      // 2. Read back and validate JSON before touching main
      const checkRaw = JSON.parse(localStorage.getItem(STORAGE_TMP) ?? 'null');
      if (!validateSaveShape(checkRaw)) {
        localStorage.removeItem(STORAGE_TMP);
        return false;
      }

      // 3. Back up previous valid main save
      const prevMain = localStorage.getItem(STORAGE_MAIN);
      if (prevMain) {
        try {
          const parsedPrev = JSON.parse(prevMain);
          if (validateSaveShape(parsedPrev)) {
            localStorage.setItem(STORAGE_BAK, prevMain);
          }
        } catch {
          // Do not overwrite good backup with corrupted main
        }
      }

      // 4. Promote tmp -> main and clean tmp
      localStorage.setItem(STORAGE_MAIN, serialized);
      localStorage.removeItem(STORAGE_TMP);
      this.dirty = false;

      if (notify) {
        eventBus.emit('save:updated', { status: 'saved', message: 'Partida guardada.' });
      }
      return true;
    } catch (err) {
      console.warn('[SaveSystem] Atomic save failed:', err);
      return false;
    }
  }

  load(): LoadResult {
    // Attempt 1: main save
    const mainRaw = localStorage.getItem(STORAGE_MAIN);
    if (mainRaw) {
      try {
        const parsed = JSON.parse(mainRaw);
        const { data, migrated } = migrateToLatest(parsed);
        if (migrated) {
          // Backup raw v1 before promoting v2
          localStorage.setItem(STORAGE_BAK, mainRaw);
          this.saveAtomic(data, false);
          eventBus.emit('save:updated', {
            status: 'migrated_v2',
            message: 'Guardado migrado a v5 sin perder progreso.',
          });
          return { data, source: 'migrated' };
        }
        return { data, source: 'main' };
      } catch (err) {
        console.warn('[SaveSystem] Main save corrupted, trying .bak:', err);
      }
    }

    // Attempt 2: backup save
    const bakRaw = localStorage.getItem(STORAGE_BAK);
    if (bakRaw) {
      try {
        const parsedBak = JSON.parse(bakRaw);
        const { data } = migrateToLatest(parsedBak);
        this.saveAtomic(data, false);
        eventBus.emit('save:updated', {
          status: 'recovered_bak',
          message: 'JSON dañado: respaldo .bak restaurado correctamente.',
        });
        return { data, source: 'bak' };
      } catch (err) {
        console.warn('[SaveSystem] Backup corrupted, falling back to defaultPlot:', err);
      }
    }

    // Attempt 3: defaultPlot.json
    const fresh = migrateV4ToV5(migrateV3ToV4(migrateV2ToV3(migrateV1ToV2(cloneDefaultPlotV1()))));
    this.saveAtomic(fresh, false);
    if (mainRaw) {
      eventBus.emit('save:updated', {
        status: 'reset_default',
        message: 'Sin respaldo válido: reiniciado a defaultPlot.json.',
      });
    }
    return { data: fresh, source: 'default' };
  }

  simulateCorruptMain(): LoadResult {
    localStorage.setItem(STORAGE_MAIN, '{corrupted_json: [invalid!!');
    eventBus.emit('save:updated', {
      status: 'corrupted_simulated',
      message: 'JSON corrupto inyectado. Recuperando desde respaldo...',
    });
    return this.load();
  }

  simulateV1Migration(current: SaveData): LoadResult {
    const v1Payload = {
      schema_version: 1 as const,
      saved_at_epoch: Math.floor(Date.now() / 1000),
      player: {
        money_cup: Math.floor(current.player.money_cup),
        total_sales: Math.floor(current.player.total_sales),
      },
      power: { ...current.power },
      vendor_cart: { ...current.vendor_cart },
      build_plot: {
        plot_id: current.build_plot.plot_id,
        current_phase: current.build_plot.current_phase,
        phases: current.build_plot.phases.map((p) => ({ ...p })),
      },
    };
    localStorage.setItem(STORAGE_MAIN, JSON.stringify(v1Payload));
    return this.load();
  }

  resetToDefault(): SaveData {
    const fresh = migrateV4ToV5(migrateV3ToV4(migrateV2ToV3(migrateV1ToV2(cloneDefaultPlotV1()))));
    localStorage.removeItem(STORAGE_TMP);
    localStorage.removeItem(STORAGE_BAK);
    this.saveAtomic(fresh, false);
    eventBus.emit('save:updated', {
      status: 'reset_default',
      message: 'Progreso reiniciado a defaultPlot.json.',
    });
    return fresh;
  }

  getRawSnapshot(): { main: string | null; bak: string | null } {
    return {
      main: localStorage.getItem(STORAGE_MAIN),
      bak: localStorage.getItem(STORAGE_BAK),
    };
  }
}

export const saveSystem = new SaveSystem();
