import { EXPANDED_WORLD_COLLIDERS, MAP_EXTENTS } from './worldMap';

export const BALANCE = {
  // Power circuit timing (seconds)
  POWER_ON_DURATION_SEC: 45,
  BLACKOUT_DURATION_SEC: 35,

  // Lamp battery rates (units per second)
  LAMP_DRAIN_PER_SEC: 3.0,
  LAMP_DRAIN_SHELTER_MULT: 0.65,
  LAMP_RECHARGE_GRID_PER_SEC: 14.0,
  LAMP_RECHARGE_SOLAR_PER_SEC: 10.0,
  LAMP_RECHARGE_BODEGA_INSTANT: 40,

  // Player movement (snappier for the large 2.5D city)
  PLAYER_SPEED: 7.9,
  PLAYER_TURN_SPEED: 12.0,
  PLAYER_RADIUS: 0.45,

  // World bounds (huge multi-district 2.5D Cuban city)
  WORLD_BOUNDS: {
    minX: MAP_EXTENTS.minX,
    maxX: MAP_EXTENTS.maxX,
    minZ: MAP_EXTENTS.minZ,
    maxZ: MAP_EXTENTS.maxZ,
  },

  // Key landmark centers (for interaction checks & NPC navigation)
  CART_POS: { x: 2.2, z: 2.6 },
  BODEGA_COUNTER_POS: { x: -7.2, z: -2.4 },
  PLOT_CENTER_POS: { x: 8.6, z: -4.2 },
  PLOT_INTERACT_POS: { x: 7.4, z: -0.4 },

  // Interaction distances
  INTERACT_RADIUS: 3.2,
  BODEGA_INTERACT_RADIUS: 3.3,
  PLOT_INTERACT_RADIUS: 3.6,

  // NPC spawner
  NPC_MIN_ACTIVE: 3,
  NPC_MAX_ACTIVE: 5,
  NPC_SPEED_MIN: 1.55,
  NPC_SPEED_MAX: 2.2,
  NPC_PATIENCE_BASE_SEC: 26,
  NPC_PATIENCE_NO_LIGHT_DRAIN: 2.6,
  NPC_SPAWN_INTERVAL_ON: 5.5,
  NPC_SPAWN_INTERVAL_BLACKOUT: 3.0,

  // Auto-save interval
  AUTO_SAVE_INTERVAL_SEC: 10,

  // Restock batch size
  RESTOCK_BATCH: 5,
} as const;

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

// Static collision footprints in world space (shared with 2.5D city map)
export const WORLD_COLLIDERS: BoxCollider[] = EXPANDED_WORLD_COLLIDERS;
