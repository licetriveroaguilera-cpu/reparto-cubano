import { RoadmapItem } from './roadmapSeed';

export interface BuildPhase {
  phase: 1 | 2 | 3;
  id: 'phase_1_slab' | 'phase_2_walls' | 'phase_3_solar';
  name: string;
  cost: number;
  completed: boolean;
  effect: 'unlock_plot' | 'shelter_basic' | 'solar_backup_active';
}

export interface SaveDataV1 {
  schema_version: 1;
  saved_at_epoch: number;
  player: {
    money_cup: number;
    total_sales: number;
  };
  power: {
    is_blackout: boolean;
    cycle_elapsed_sec: number;
    lamp_battery: number;
    lamp_max_battery: number;
  };
  vendor_cart: {
    cart_id: string;
    stock: number;
    max_stock: number;
    unit_cost: number;
    unit_price: number;
    blackout_price_bonus: number;
  };
  build_plot: {
    plot_id: string;
    current_phase: number;
    phases: BuildPhase[];
  };
}

export interface SaveDataV2 extends Omit<SaveDataV1, 'schema_version'> {
  schema_version: 2;
  player: SaveDataV1['player'] & {
    reputation: number;
  };
  settings: {
    muted: boolean;
    lamp_enabled: boolean;
  };
  stats: {
    blackout_sales: number;
    blackouts_survived: number;
  };
}

export interface SaveDataV3 extends Omit<SaveDataV2, 'schema_version'> {
  schema_version: 3;
  life: {
    day: number;
    day_elapsed_sec: number;
    province_id: string;
    role_id: 'cafetero' | 'carretillero' | 'aguatero' | 'cargador' | 'gestor';
    unlocked_roles: string[];
    has_license: boolean;
    conduct_score: number;
    usd_balance: number;
    water_cut: boolean;
    tank_level: number;
    needs: {
      energy: number;
      hunger: number;
      water: number;
      mood: number;
    };
    fines_count: number;
  };
}

export interface SaveDataV4 extends Omit<SaveDataV3, 'schema_version'> {
  schema_version: 4;
  rp: {
    player_name: string;
    faction_id: 'ciudadano' | 'cuentapropista' | 'policia' | 'inspector' | 'medico' | 'influencer';
    housing_mode: 'rentado' | 'propio';
    avatar: {
      skin_hex: number;
      shirt_hex: number;
      pants_hex: number;
      hat_hex: number | null;
    };
    fuel_level: number; // 0..100
    ecoflow_owned: boolean;
    solar_kit_owned: boolean;
    charcoal_bags: number;
    followers: number;
    my_listings: Array<{
      id: string;
      title: string;
      kind: 'ecoflow' | 'solar_kit' | 'charcoal' | 'fuel' | 'water_jug' | 'food_combo' | 'cement_bag';
      priceCup: number;
      province: string;
    }>;
  };
}

export interface SaveDataV5 extends Omit<SaveDataV4, 'schema_version'> {
  schema_version: 5;
  roadmap: RoadmapItem[];
}

export type SaveData = SaveDataV5;

export const DEFAULT_PLOT_V1: SaveDataV1 = {
  schema_version: 1,
  saved_at_epoch: 1766464140,
  player: {
    money_cup: 0,
    total_sales: 0,
  },
  power: {
    is_blackout: false,
    cycle_elapsed_sec: 0,
    lamp_battery: 100,
    lamp_max_battery: 100,
  },
  vendor_cart: {
    cart_id: 'coffee_cart_v1',
    stock: 0,
    max_stock: 20,
    unit_cost: 15,
    unit_price: 30,
    blackout_price_bonus: 1.25,
  },
  build_plot: {
    plot_id: 'barrio_mvp_plot_01',
    current_phase: 0,
    phases: [
      {
        phase: 1,
        id: 'phase_1_slab',
        name: 'Losa / Cimentación',
        cost: 400,
        completed: false,
        effect: 'unlock_plot',
      },
      {
        phase: 2,
        id: 'phase_2_walls',
        name: 'Muros y puerta',
        cost: 800,
        completed: false,
        effect: 'shelter_basic',
      },
      {
        phase: 3,
        id: 'phase_3_solar',
        name: 'Placa y panel solar',
        cost: 1500,
        completed: false,
        effect: 'solar_backup_active',
      },
    ],
  },
};

export function cloneDefaultPlotV1(): SaveDataV1 {
  return JSON.parse(JSON.stringify(DEFAULT_PLOT_V1)) as SaveDataV1;
}

export const PHASE_DESCRIPTIONS: Record<BuildPhase['id'], string> = {
  phase_1_slab: 'Fundición de losa y cimentación con cabillas. Desbloquea la obra del solar.',
  phase_2_walls: 'Muros de bloque, puerta de madera y resguardo básico. Reduce el gasto de batería.',
  phase_3_solar: 'Placa terminada, tanque elevado y panel solar. Energía activa durante apagones.',
};
