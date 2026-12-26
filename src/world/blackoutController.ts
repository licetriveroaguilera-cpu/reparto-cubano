import * as THREE from 'three';
import { BALANCE } from '../data/balance';
import { getProvinceById } from '../data/cubaProvinces';
import { SaveData } from '../data/defaultPlot';
import { eventBus } from '../core/eventBus';
import { audioEngine } from '../core/audioEngine';
import { BarrioWorld } from './barrioBuilder';
import { PlotRendererHandle } from './plotRenderer';

const SKY_DAY = new THREE.Color(0xdf9e6e);      // Warm Caribbean golden afternoon
const SKY_NIGHT = new THREE.Color(0x111a2c);    // Tropical indigo blackout night
const FOG_DAY = new THREE.Color(0xd99e75);
const FOG_NIGHT = new THREE.Color(0x131d30);

const SUN_COLOR_DAY = new THREE.Color(0xffe1b8);
const SUN_COLOR_NIGHT = new THREE.Color(0x7090d4);
const HEMI_SKY_DAY = new THREE.Color(0x9bc4e8);
const HEMI_SKY_NIGHT = new THREE.Color(0x283a61);

export interface BlackoutLightingRefs {
  scene: THREE.Scene;
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  world: BarrioWorld;
  plotRenderer: PlotRendererHandle;
}

export class BlackoutController {
  private readonly refs: BlackoutLightingRefs;
  private blend = 0; // 0 = power ON golden hour, 1 = blackout night
  private lastBroadcastBattery = -1;

  constructor(refs: BlackoutLightingRefs) {
    this.refs = refs;
  }

  private getCurrentDuration(state: SaveData): number {
    const prov = getProvinceById(state.life.province_id);
    return state.power.is_blackout ? prov.blackoutSec : prov.powerOnSec;
  }

  applyImmediate(state: SaveData): void {
    this.blend = state.power.is_blackout ? 1 : 0;
    this.updateLighting(state, 1);
    this.refs.plotRenderer.setBlackoutLighting(state.power.is_blackout);
    audioEngine.setBlackoutAmbience(state.power.is_blackout);
  }

  forceBlackout(state: SaveData, blackout: boolean): void {
    if (state.power.is_blackout === blackout) {
      state.power.cycle_elapsed_sec = 0;
      return;
    }
    state.power.is_blackout = blackout;
    state.power.cycle_elapsed_sec = 0;
    if (!blackout) {
      state.stats.blackouts_survived += 1;
      audioEngine.playPowerRestored();
    } else {
      audioEngine.playBlackoutOff();
    }
    this.refs.plotRenderer.setBlackoutLighting(blackout);
    audioEngine.setBlackoutAmbience(blackout);
    eventBus.emit('power:changed', {
      isBlackout: blackout,
      cycleElapsedSec: 0,
      forced: true,
    });
  }

  isCartLit(state: SaveData): boolean {
    if (!state.power.is_blackout) return true;
    if (state.build_plot.current_phase >= 3 || state.rp.ecoflow_owned || state.rp.solar_kit_owned) return true;
    return state.settings.lamp_enabled && state.power.lamp_battery > 0.5;
  }

  getRemainingSec(state: SaveData): number {
    const dur = this.getCurrentDuration(state);
    return Math.max(0, Math.ceil(dur - state.power.cycle_elapsed_sec));
  }

  update(dt: number, state: SaveData, isPlaying: boolean): void {
    if (isPlaying) {
      state.power.cycle_elapsed_sec += dt;
      const dur = this.getCurrentDuration(state);
      if (state.power.cycle_elapsed_sec >= dur) {
        const nextBlackout = !state.power.is_blackout;
        this.forceBlackout(state, nextBlackout);
      }

      // Lamp battery drain/recharge logic
      const hasSolar =
        state.build_plot.current_phase >= 3 || state.rp.ecoflow_owned || state.rp.solar_kit_owned;
      const hasShelter = state.build_plot.current_phase >= 2;
      const prevBatt = state.power.lamp_battery;

      if (state.power.is_blackout) {
        if (hasSolar) {
          state.power.lamp_battery = Math.min(
            state.power.lamp_max_battery,
            state.power.lamp_battery + BALANCE.LAMP_RECHARGE_SOLAR_PER_SEC * dt
          );
        } else if (state.settings.lamp_enabled && state.power.lamp_battery > 0) {
          const drainRate = BALANCE.LAMP_DRAIN_PER_SEC * (hasShelter ? BALANCE.LAMP_DRAIN_SHELTER_MULT : 1);
          state.power.lamp_battery = Math.max(0, state.power.lamp_battery - drainRate * dt);
        }
      } else {
        state.power.lamp_battery = Math.min(
          state.power.lamp_max_battery,
          state.power.lamp_battery + BALANCE.LAMP_RECHARGE_GRID_PER_SEC * dt
        );
      }

      if (Math.abs(state.power.lamp_battery - this.lastBroadcastBattery) >= 1 || (prevBatt > 0 && state.power.lamp_battery === 0)) {
        this.lastBroadcastBattery = state.power.lamp_battery;
        eventBus.emit('battery:changed', {
          battery: state.power.lamp_battery,
          maxBattery: state.power.lamp_max_battery,
        });
      }
    }

    const target = state.power.is_blackout ? 1 : 0;
    const damp = 1 - Math.exp(-3.4 * dt);
    this.blend += (target - this.blend) * damp;
    this.updateLighting(state, this.blend);
  }

  private updateLighting(state: SaveData, t: number): void {
    const { scene, sunLight, hemiLight, world } = this.refs;
    const prov = getProvinceById(state.life.province_id);
    SKY_DAY.setHex(prov.daySkyHex);
    FOG_DAY.setHex(prov.fogHex);

    if (scene.background instanceof THREE.Color) {
      scene.background.lerpColors(SKY_DAY, SKY_NIGHT, t);
    }
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.lerpColors(FOG_DAY, FOG_NIGHT, t);
      scene.fog.density = THREE.MathUtils.lerp(0.004, 0.0085, t);
    }

    sunLight.color.lerpColors(SUN_COLOR_DAY, SUN_COLOR_NIGHT, t);
    sunLight.intensity = THREE.MathUtils.lerp(2.35, 0.55, t);
    hemiLight.color.lerpColors(HEMI_SKY_DAY, HEMI_SKY_NIGHT, t);
    hemiLight.intensity = THREE.MathUtils.lerp(0.95, 0.38, t);

    // Streetlamps & building windows turn ON when power is ON, snap OFF during blackout
    const gridOn = 1 - t;
    const gridFactor = state.power.is_blackout ? 0 : 1;

    world.streetLampBulbs.forEach((m) => {
      m.emissiveIntensity = gridFactor ? 1.8 * Math.max(0.4, gridOn) : 0.0;
    });
    world.streetLights.forEach((l) => {
      l.intensity = gridFactor ? 12 * Math.max(0.45, gridOn) : 0;
    });
    world.windowGlowMats.forEach((m) => {
      m.emissiveIntensity = gridFactor ? 0.65 : 0.0;
    });
    world.bodegaBulbMat.emissiveIntensity = gridFactor ? 2.0 : 0.0;
    world.bodegaLight.intensity = gridFactor ? 10 : 0;

    // Player portable lamp + cart light during blackout
    const lampActive =
      state.power.is_blackout && state.settings.lamp_enabled && state.power.lamp_battery > 0.5;
    const solarActive =
      state.build_plot.current_phase >= 3 || state.rp.ecoflow_owned || state.rp.solar_kit_owned;

    world.player.lampBulbMat.emissiveIntensity = lampActive ? 2.6 : 0.1;
    world.player.lampLight.intensity = lampActive ? 10.5 : 0;

    const cartLit = !state.power.is_blackout || lampActive || solarActive;
    world.cartBulbMat.emissiveIntensity = state.power.is_blackout
      ? cartLit
        ? 2.2
        : 0.05
      : 0.5;
    world.cartLight.intensity = state.power.is_blackout
      ? cartLit
        ? 11
        : 0
      : 2.0;
  }
}
