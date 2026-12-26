import {
  SaveDataV1,
  SaveDataV2,
  SaveDataV3,
  SaveDataV4,
  SaveDataV5,
  cloneDefaultPlotV1,
} from '../data/defaultPlot';
import {
  RoadmapCategory,
  RoadmapItem,
  RoadmapPriority,
  RoadmapStatus,
  cloneDefaultRoadmap,
} from '../data/roadmapSeed';

export const CURRENT_SCHEMA_VERSION = 5;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toSafeInt(value: unknown, fallback: number, min = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.floor(value));
}

function toSafeNum(value: unknown, fallback: number, min = 0, max = Number.POSITIVE_INFINITY): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function validateSaveShape(
  raw: unknown
): raw is SaveDataV1 | SaveDataV2 | SaveDataV3 | SaveDataV4 | SaveDataV5 {
  if (!isRecord(raw)) return false;
  if (
    raw.schema_version !== 1 &&
    raw.schema_version !== 2 &&
    raw.schema_version !== 3 &&
    raw.schema_version !== 4 &&
    raw.schema_version !== 5
  ) {
    return false;
  }
  if (!isRecord(raw.player) || !isRecord(raw.power) || !isRecord(raw.vendor_cart) || !isRecord(raw.build_plot)) {
    return false;
  }
  if (typeof raw.player.money_cup !== 'number' || !Number.isFinite(raw.player.money_cup)) return false;
  if (typeof raw.vendor_cart.stock !== 'number' || !Number.isFinite(raw.vendor_cart.stock)) return false;
  if (!Array.isArray(raw.build_plot.phases) || raw.build_plot.phases.length < 3) return false;
  return true;
}

/**
 * Migrates schema v1 -> v2 without losing any original contract keys.
 */
export function migrateV1ToV2(v1: SaveDataV1): SaveDataV2 {
  const fallback = cloneDefaultPlotV1();
  const maxStock = toSafeInt(v1.vendor_cart?.max_stock, fallback.vendor_cart.max_stock, 1);
  const maxBattery = toSafeNum(v1.power?.lamp_max_battery, fallback.power.lamp_max_battery, 10, 500);

  return {
    schema_version: 2,
    saved_at_epoch: toSafeInt(v1.saved_at_epoch, Math.floor(Date.now() / 1000)),
    player: {
      money_cup: toSafeInt(v1.player?.money_cup, fallback.player.money_cup, 0),
      total_sales: toSafeInt(v1.player?.total_sales, 0, 0),
      reputation: 100,
    },
    power: {
      is_blackout: Boolean(v1.power?.is_blackout),
      cycle_elapsed_sec: toSafeNum(v1.power?.cycle_elapsed_sec, 0, 0),
      lamp_battery: toSafeNum(v1.power?.lamp_battery, maxBattery, 0, maxBattery),
      lamp_max_battery: maxBattery,
    },
    vendor_cart: {
      cart_id: typeof v1.vendor_cart?.cart_id === 'string' ? v1.vendor_cart.cart_id : 'coffee_cart_v1',
      stock: Math.min(maxStock, toSafeInt(v1.vendor_cart?.stock, fallback.vendor_cart.stock, 0)),
      max_stock: maxStock,
      unit_cost: toSafeInt(v1.vendor_cart?.unit_cost, 15, 1),
      unit_price: toSafeInt(v1.vendor_cart?.unit_price, 30, 1),
      blackout_price_bonus: toSafeNum(v1.vendor_cart?.blackout_price_bonus, 1.25, 1, 3),
    },
    build_plot: {
      plot_id: typeof v1.build_plot?.plot_id === 'string' ? v1.build_plot.plot_id : 'barrio_mvp_plot_01',
      current_phase: Math.min(3, toSafeInt(v1.build_plot?.current_phase, 0, 0)),
      phases: fallback.build_plot.phases.map((defPhase, idx) => {
        const existing = v1.build_plot.phases[idx];
        return {
          ...defPhase,
          completed: Boolean(existing?.completed) || toSafeInt(v1.build_plot?.current_phase, 0, 0) >= defPhase.phase,
        };
      }),
    },
    settings: {
      muted: false,
      lamp_enabled: true,
    },
    stats: {
      blackout_sales: 0,
      blackouts_survived: 0,
    },
  };
}

export function migrateV2ToV3(v2: SaveDataV2): SaveDataV3 {
  return {
    ...v2,
    schema_version: 3,
    life: {
      day: 1,
      day_elapsed_sec: 0,
      province_id: 'la_habana',
      role_id: 'cafetero',
      unlocked_roles: ['cafetero'],
      has_license: false,
      conduct_score: 100,
      usd_balance: 0,
      water_cut: false,
      tank_level: 100,
      needs: {
        energy: 92,
        hunger: 88,
        water: 90,
        mood: 84,
      },
      fines_count: 0,
    },
  };
}

export function migrateV3ToV4(v3: SaveDataV3): SaveDataV4 {
  return {
    ...v3,
    schema_version: 4,
    rp: {
      player_name: 'Vecino',
      faction_id: 'ciudadano',
      housing_mode: v3.build_plot.current_phase >= 2 ? 'propio' : 'rentado',
      avatar: {
        skin_hex: 0xc68a5e,
        shirt_hex: 0xf3ead7,
        pants_hex: 0x2f4d5e,
        hat_hex: null,
      },
      fuel_level: 0,
      ecoflow_owned: false,
      solar_kit_owned: false,
      charcoal_bags: 0,
      followers: 0,
      my_listings: [],
    },
  };
}

function sanitizeRoadmap(raw: unknown): RoadmapItem[] {
  if (!Array.isArray(raw)) return cloneDefaultRoadmap();
  const validCategories: RoadmapCategory[] = [
    'multijugador',
    'transporte',
    'economia',
    'mundo3d',
    'social',
    'tecnico',
  ];
  const validPriorities: RoadmapPriority[] = ['alta', 'media', 'baja'];
  const validStatuses: RoadmapStatus[] = ['pendiente', 'en_progreso', 'hecho'];

  const cleaned: RoadmapItem[] = [];
  const seen = new Set<string>();

  for (const entry of raw.slice(0, 60)) {
    if (!isRecord(entry)) continue;
    const id = typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim().slice(0, 48) : '';
    const title = typeof entry.title === 'string' ? entry.title.trim().slice(0, 64) : '';
    if (!id || !title || seen.has(id)) continue;
    seen.add(id);

    const category: RoadmapCategory = validCategories.includes(entry.category as RoadmapCategory)
      ? (entry.category as RoadmapCategory)
      : 'economia';
    const priority: RoadmapPriority = validPriorities.includes(entry.priority as RoadmapPriority)
      ? (entry.priority as RoadmapPriority)
      : 'media';
    const status: RoadmapStatus = validStatuses.includes(entry.status as RoadmapStatus)
      ? (entry.status as RoadmapStatus)
      : 'pendiente';

    cleaned.push({
      id,
      title,
      category,
      priority,
      status,
      phaseLabel:
        typeof entry.phaseLabel === 'string' && entry.phaseLabel.trim()
          ? entry.phaseLabel.trim().slice(0, 24)
          : 'Backlog',
      notes: typeof entry.notes === 'string' ? entry.notes.trim().slice(0, 240) : '',
      isCustom: Boolean(entry.isCustom),
      updatedAt: toSafeInt(entry.updatedAt, Math.floor(Date.now() / 1000), 0),
    });
  }

  return cleaned.length > 0 ? cleaned : cloneDefaultRoadmap();
}

export function migrateV4ToV5(v4: SaveDataV4): SaveDataV5 {
  return {
    ...v4,
    schema_version: 5,
    roadmap: cloneDefaultRoadmap(),
  };
}

export function migrateToLatest(raw: unknown): { data: SaveDataV5; migrated: boolean } {
  if (!validateSaveShape(raw)) {
    throw new Error('Invalid save schema');
  }
  if (raw.schema_version === 1) {
    return { data: migrateV4ToV5(migrateV3ToV4(migrateV2ToV3(migrateV1ToV2(raw)))), migrated: true };
  }
  if (raw.schema_version === 2) {
    return { data: migrateV4ToV5(migrateV3ToV4(migrateV2ToV3(raw))), migrated: true };
  }
  if (raw.schema_version === 3) {
    return { data: migrateV4ToV5(migrateV3ToV4(raw)), migrated: true };
  }
  if (raw.schema_version === 4) {
    return { data: migrateV4ToV5(raw), migrated: true };
  }

  const defaults = migrateV4ToV5(migrateV3ToV4(migrateV2ToV3(migrateV1ToV2(cloneDefaultPlotV1()))));
  const v5 = raw as SaveDataV5;
  const maxStock = toSafeInt(v5.vendor_cart.max_stock, 20, 1);
  const maxBattery = toSafeNum(v5.power.lamp_max_battery, 100, 10, 500);
  const lifeRaw = isRecord(v5.life) ? v5.life : defaults.life;
  const needsRaw = isRecord(lifeRaw.needs) ? lifeRaw.needs : defaults.life.needs;
  const rpRaw = isRecord(v5.rp) ? v5.rp : defaults.rp;
  const avRaw = isRecord(rpRaw.avatar) ? rpRaw.avatar : defaults.rp.avatar;
  const v4 = v5;

  return {
    migrated: false,
    data: {
      ...defaults,
      ...v4,
      schema_version: 5,
      saved_at_epoch: toSafeInt(v4.saved_at_epoch, Math.floor(Date.now() / 1000)),
      player: {
        money_cup: toSafeInt(v4.player.money_cup, 500, 0),
        total_sales: toSafeInt(v4.player.total_sales, 0, 0),
        reputation: toSafeInt(v4.player.reputation ?? 100, 100, 0),
      },
      power: {
        is_blackout: Boolean(v4.power.is_blackout),
        cycle_elapsed_sec: toSafeNum(v4.power.cycle_elapsed_sec, 0, 0),
        lamp_battery: toSafeNum(v4.power.lamp_battery, maxBattery, 0, maxBattery),
        lamp_max_battery: maxBattery,
      },
      vendor_cart: {
        ...defaults.vendor_cart,
        ...v4.vendor_cart,
        stock: Math.min(maxStock, toSafeInt(v4.vendor_cart.stock, 10, 0)),
        max_stock: maxStock,
        unit_cost: toSafeInt(v4.vendor_cart.unit_cost, 15, 1),
        unit_price: toSafeInt(v4.vendor_cart.unit_price, 30, 1),
        blackout_price_bonus: toSafeNum(v4.vendor_cart.blackout_price_bonus, 1.25, 1, 3),
      },
      build_plot: {
        plot_id: v4.build_plot.plot_id || 'barrio_mvp_plot_01',
        current_phase: Math.min(3, toSafeInt(v4.build_plot.current_phase, 0, 0)),
        phases: defaults.build_plot.phases.map((defPhase, idx) => {
          const existing = v4.build_plot.phases[idx];
          return {
            ...defPhase,
            completed: Boolean(existing?.completed) || toSafeInt(v4.build_plot.current_phase, 0, 0) >= defPhase.phase,
          };
        }),
      },
      settings: {
        muted: Boolean(v4.settings?.muted),
        lamp_enabled: v4.settings?.lamp_enabled !== false,
      },
      stats: {
        blackout_sales: toSafeInt(v4.stats?.blackout_sales, 0, 0),
        blackouts_survived: toSafeInt(v4.stats?.blackouts_survived, 0, 0),
      },
      life: {
        day: Math.max(1, toSafeInt(lifeRaw.day, 1, 1)),
        day_elapsed_sec: toSafeNum(lifeRaw.day_elapsed_sec, 0, 0),
        province_id: typeof lifeRaw.province_id === 'string' ? lifeRaw.province_id : 'la_habana',
        role_id:
          lifeRaw.role_id === 'cafetero' ||
          lifeRaw.role_id === 'carretillero' ||
          lifeRaw.role_id === 'aguatero' ||
          lifeRaw.role_id === 'cargador' ||
          lifeRaw.role_id === 'gestor'
            ? lifeRaw.role_id
            : 'cafetero',
        unlocked_roles: Array.isArray(lifeRaw.unlocked_roles) && lifeRaw.unlocked_roles.length > 0
          ? lifeRaw.unlocked_roles.filter((r): r is string => typeof r === 'string')
          : ['cafetero'],
        has_license: Boolean(lifeRaw.has_license),
        conduct_score: toSafeNum(lifeRaw.conduct_score, 100, 0, 100),
        usd_balance: toSafeInt(lifeRaw.usd_balance, 0, 0),
        water_cut: Boolean(lifeRaw.water_cut),
        tank_level: toSafeNum(lifeRaw.tank_level, 100, 0, 100),
        needs: {
          energy: toSafeNum(needsRaw.energy, 92, 0, 100),
          hunger: toSafeNum(needsRaw.hunger, 88, 0, 100),
          water: toSafeNum(needsRaw.water, 90, 0, 100),
          mood: toSafeNum(needsRaw.mood, 84, 0, 100),
        },
        fines_count: toSafeInt(lifeRaw.fines_count, 0, 0),
      },
      rp: {
        player_name: typeof rpRaw.player_name === 'string' && rpRaw.player_name.trim() ? rpRaw.player_name.slice(0, 20) : 'Vecino',
        faction_id:
          rpRaw.faction_id === 'ciudadano' ||
          rpRaw.faction_id === 'cuentapropista' ||
          rpRaw.faction_id === 'policia' ||
          rpRaw.faction_id === 'inspector' ||
          rpRaw.faction_id === 'medico' ||
          rpRaw.faction_id === 'influencer'
            ? rpRaw.faction_id
            : 'cuentapropista',
        housing_mode: rpRaw.housing_mode === 'propio' ? 'propio' : 'rentado',
        avatar: {
          skin_hex: typeof avRaw.skin_hex === 'number' ? avRaw.skin_hex : 0xc68a5e,
          shirt_hex: typeof avRaw.shirt_hex === 'number' ? avRaw.shirt_hex : 0xf3ead7,
          pants_hex: typeof avRaw.pants_hex === 'number' ? avRaw.pants_hex : 0x2f4d5e,
          hat_hex: typeof avRaw.hat_hex === 'number' || avRaw.hat_hex === null ? avRaw.hat_hex : 0xe2c27e,
        },
        fuel_level: toSafeNum(rpRaw.fuel_level, 72, 0, 100),
        ecoflow_owned: Boolean(rpRaw.ecoflow_owned),
        solar_kit_owned: Boolean(rpRaw.solar_kit_owned),
        charcoal_bags: toSafeInt(rpRaw.charcoal_bags, 1, 0),
        followers: toSafeInt(rpRaw.followers, 120, 0),
        my_listings: Array.isArray(rpRaw.my_listings) ? rpRaw.my_listings.slice(0, 20) : [],
      },
      roadmap: sanitizeRoadmap(v5.roadmap),
    },
  };
}
