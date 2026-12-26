import { JOB_SITES, JOB_SITE_RANGE, doorZ } from './data/jobSites';
import { createPublication, collectAudience, SUB_INCOME_CUP, PUB_COOLDOWN_MS } from './data/channel';
import { createPlotHomes } from './world/plotHomes';
import { HomeDesignerModal } from './ui/HomeDesignerModal';
import { BusinessModal } from './ui/BusinessModal';
import { runBusinesses, BUSINESS_TICK_MS } from './data/business';
import { getSellables, takeItem, returnItem, saleDelayMs } from './data/marketplace';
import { RomanceModal, DECLARE_MIN, type RomanceAction } from './ui/RomanceModal';
import { createPetController } from './world/pet';
import { DrivingExamModal, LICENSE_FEE_CUP } from './ui/DrivingExamModal';
import { needsLicense } from './data/expansionContent';
import { getPlayerLevel, getTotalXp, jobRequirement, jobPay } from './data/progression';
import { IdentityModal, type Identity } from './ui/IdentityModal';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BALANCE, BoxCollider, WORLD_COLLIDERS } from './data/balance';
import { getProvinceById, getRoleById } from './data/cubaProvinces';
import { SaveData } from './data/defaultPlot';
import { eventBus } from './core/eventBus';
import { saveSystem } from './core/saveSystem';
import { audioEngine } from './core/audioEngine';
import { GameLoop, detectSoftwareGl } from './core/gameLoop';
import { createBarrioTextures } from './world/textures';
import { buildBarrioWorld, BarrioWorld } from './world/barrioBuilder';
import { createPlotRenderer, PlotRendererHandle } from './world/plotRenderer';
import { BlackoutController } from './world/blackoutController';
import { VendorSystem } from './gameplay/vendorSystem';
import { NpcSpawner } from './gameplay/npcSpawner';
import { BuildSystem } from './gameplay/buildSystem';
import { LifeSystem } from './gameplay/lifeSystem';
import { TitleScreen } from './ui/TitleScreen';
import { ContextualAction, FloatingPopup, Hud, HudSnapshot } from './ui/Hud';
import { JoystickVector } from './ui/Joystick';
import { BuildModal } from './ui/BuildModal';
import { CubaMapModal } from './ui/CubaMapModal';
import { LifeModal } from './ui/LifeModal';
import { CharacterEditorModal } from './ui/CharacterEditorModal';
import { JobsFactionsModal } from './ui/JobsFactionsModal';
import { RevolicoModal } from './ui/RevolicoModal';
import { RoadmapModal } from './ui/RoadmapModal';
import { TransportWeatherModal } from './ui/TransportWeatherModal';
import { LibretaModal } from './ui/LibretaModal';
import { CommunityModal } from './ui/CommunityModal';
import { InteriorContext, InteriorModal } from './ui/InteriorModal';
import { PlaceActionModal } from './ui/PlaceActionModal';
import { DebugPanel } from './ui/DebugPanel';
import { GameMenuDrawer } from './ui/GameMenuDrawer';
import { SettingsModal } from './ui/SettingsModal';
import { InntelefonoModal } from './ui/InntelefonoModal';
import { RP_FACTIONS } from './data/rpContent';
import { cloneDefaultRoadmap } from './data/roadmapSeed';
import { WORLD_POIS, WorldPoi, getDistrictAt } from './data/worldMap';
import {
  BARRIO_EVENTS,
  CART_BUY_COST_CUP,
  DELIVERY_ROUTES,
  EXTRA_PLOTS,
  ExpansionState,
  FriendId,
  HOME_FAULTS,
  RADIO_BULLETINS,
  SkillId,
  VEHICLES,
  WEATHER_DEFS,
  WeatherId,
  getSkillLevel,
  loadExpansionState,
  resetExpansionState,
  saveExpansionState,
} from './data/expansionContent';
import {
  UserGameSettings,
  loadUserSettings,
  saveUserSettings,
} from './data/gameSettings';
import {
  PhonePhoto,
  PhoneState,
  PhotoFilterId,
  loadPhoneState,
  resetPhoneState,
  savePhoneState,
} from './data/phoneContent';

type ScreenMode = 'title' | 'playing' | 'paused';

const ISO_OFFSET = new THREE.Vector3(20, 26, 22);
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);

const _camTarget = new THREE.Vector3();
const _camDesired = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _popupProj = new THREE.Vector3();

interface CoinParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
}

interface GameRuntime {
  state: SaveData;
  screenMode: ScreenMode;
  world: BarrioWorld;
  plotRenderer: PlotRendererHandle;
  blackoutCtrl: BlackoutController;
  vendor: VendorSystem;
  npcSpawner: NpcSpawner;
  buildSystem: BuildSystem;
  lifeSystem: LifeSystem;
  camera: THREE.OrthographicCamera;
  renderer: THREE.WebGLRenderer;
  particles: CoinParticle[];
  spawnBurst: (x: number, y: number, z: number, colorHex: number, count?: number) => void;
  getContextualAction: () => ContextualAction;
  performAction: () => void;
  serveCustomer: () => void;
  fastTravelTo: (poi: WorldPoi) => void;
  adjustZoom: (delta: number) => void;
  capturePhoto: (filter: PhotoFilterId, mirror: boolean) => string | null;
  applyLoadedState: (next: SaveData) => void;
}

function resolveCollisions(
  nx: number,
  nz: number,
  oldX: number,
  oldZ: number,
  extraColliders: BoxCollider[] = []
): { x: number; z: number } {
  const r = BALANCE.PLAYER_RADIUS;
  let x = THREE.MathUtils.clamp(nx, BALANCE.WORLD_BOUNDS.minX, BALANCE.WORLD_BOUNDS.maxX);
  let z = THREE.MathUtils.clamp(nz, BALANCE.WORLD_BOUNDS.minZ, BALANCE.WORLD_BOUNDS.maxZ);

  const hits = (px: number, pz: number): boolean => {
    for (const box of WORLD_COLLIDERS) {
      if (px + r > box.minX && px - r < box.maxX && pz + r > box.minZ && pz - r < box.maxZ) {
        return true;
      }
    }
    for (const box of extraColliders) {
      if (px + r > box.minX && px - r < box.maxX && pz + r > box.minZ && pz - r < box.maxZ) {
        return true;
      }
    }
    return false;
  };

  if (hits(x, z)) {
    if (!hits(x, oldZ)) {
      z = oldZ;
    } else if (!hits(oldX, z)) {
      x = oldX;
    } else {
      x = oldX;
      z = oldZ;
    }
  }
  return { x, z };
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const runtimeRef = useRef<GameRuntime | null>(null);
  const joystickRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const keysRef = useRef<Set<string>>(new Set());
  const screenModeRef = useRef<ScreenMode>('title');
  const popupIdRef = useRef(1);
  const toastTimerRef = useRef<number | null>(null);
  const frustumZoomRef = useRef(24);
  const poiCooldownsRef = useRef<Map<string, number>>(new Map());
  const expansionRef = useRef<ExpansionState>(loadExpansionState());
  const wantedLevelRef = useRef(expansionRef.current.police.wantedLevel);
  const circuladoRef = useRef(expansionRef.current.police.circulado);
  const recognitionRef = useRef(expansionRef.current.police.recognition);
  const evadeTimerRef = useRef(expansionRef.current.police.evadeSec);
  const jailSecRef = useRef(expansionRef.current.police.jailSec);
  const weatherTimerRef = useRef(0);
  const heistStreakRef = useRef(0);
  const heistChainSecRef = useRef(0);

  const [screenMode, setScreenMode] = useState<ScreenMode>('title');
  const [buildOpen, setBuildOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [lifeOpen, setLifeOpen] = useState(false);
  const [revolicoOpen, setRevolicoOpen] = useState(false);
  const [jobsOpen, setJobsOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [roadmapOpen, setRoadmapOpen] = useState(false);
  const [transportOpen, setTransportOpen] = useState(false);
  const [libretaOpen, setLibretaOpen] = useState(false);
  const [communityOpen, setCommunityOpen] = useState(false);
  const [interiorContext, setInteriorContext] = useState<InteriorContext | null>(null);
  const [placePoi, setPlacePoi] = useState<WorldPoi | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [debugOpen, setDebugOpen] = useState(false);
  const phoneRef = useRef<PhoneState>(loadPhoneState());
  const [userSettings, setUserSettings] = useState<UserGameSettings>(() => loadUserSettings());
  const userSettingsRef = useRef<UserGameSettings>(userSettings);
  userSettingsRef.current = userSettings;
  const [contextLost, setContextLost] = useState(false);
  const [toast, setToast] = useState<{ text: string; tone: 'info' | 'success' | 'warn' | 'error' } | null>(null);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [, forceUiTick] = useState(0);

  const [hud, setHud] = useState<HudSnapshot>(() => {
    const initial = saveSystem.load().data;
    const prov = getProvinceById(initial.life.province_id);
    const role = getRoleById(initial.life.role_id);
    return {
      moneyCup: initial.player.money_cup,
      stock: initial.vendor_cart.stock,
      maxStock: initial.vendor_cart.max_stock,
      totalSales: initial.player.total_sales,
      ownsCart: expansionRef.current.ownsCart,
      isBlackout: initial.power.is_blackout,
      cycleRemainingSec: prov.powerOnSec,
      lampBattery: initial.power.lamp_battery,
      lampMaxBattery: initial.power.lamp_max_battery,
      lampEnabled: initial.settings.lamp_enabled,
      currentPhase: initial.build_plot.current_phase,
      solarActive: initial.build_plot.current_phase >= 3,
      muted: initial.settings.muted,
      bubbles: [],
      action: { kind: 'none', label: 'Usar', sublabel: '', enabled: false },
      cartLit: true,
      provinceName: prov.name,
      day: initial.life.day,
      roleName: role.name,
      waterCut: initial.life.water_cut,
      needs: { ...initial.life.needs },
      usdBalance: initial.life.usd_balance,
      districtName: getDistrictAt(-0.6, 1.6),
      wantedLevel: 0,
      circulado: false,
      recognitionPct: 0,
      jailSec: 0,
      playerX: -0.6,
      playerZ: 1.6,
      busX: -18,
      busZ: 34.5,
      patrolX: 10,
      patrolZ: -31.0,
      taxiX: -18,
      taxiZ: 37.8,
      vehicleLabel: 'A pie',
      weatherLabel: 'Soleado',
      fastTravelCost: 20,
      heistStreak: 0,
      heistChainSec: 0,
    };
  });

  const [savePhases, setSavePhases] = useState(() => saveSystem.load().data.build_plot.phases);
  const [schemaVersion, setSchemaVersion] = useState(5);

  const showToast = useCallback((text: string, tone: 'info' | 'success' | 'warn' | 'error' = 'info') => {
    setToast({ text, tone });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  // Single save point: main save + expansion (including police status)
  const persistGame = (state: SaveData, notify = false) => {
    expansionRef.current.police = {
      wantedLevel: wantedLevelRef.current,
      circulado: circuladoRef.current,
      recognition: recognitionRef.current,
      evadeSec: evadeTimerRef.current,
      jailSec: jailSecRef.current,
    };
    const pos = runtimeRef.current?.world.player.root.position;
    if (pos) expansionRef.current.position = { x: pos.x, z: pos.z };
    saveExpansionState(expansionRef.current);
    saveSystem.saveAtomic(state, notify);
  };

  const syncMode = useCallback((next: ScreenMode) => {
    screenModeRef.current = next;
    setScreenMode(next);
    if (runtimeRef.current) {
      runtimeRef.current.screenMode = next;
    }
    if (next !== 'playing') {
      keysRef.current.clear();
      joystickRef.current = { x: 0, y: 0 };
    }
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const loadRes = saveSystem.load();
    const state: SaveData = loadRes.data;
    setSavePhases(state.build_plot.phases.map((p) => ({ ...p })));
    setSchemaVersion(state.schema_version);
    audioEngine.setMuted(state.settings.muted);
    audioEngine.setMasterVolume(userSettingsRef.current.masterVolume);
    audioEngine.setAmbienceVolume(userSettingsRef.current.ambienceVolume);
    audioEngine.setSfxVolume(userSettingsRef.current.sfxVolume);
    audioEngine.setRadioStation(expansionRef.current.radioStation);

    const isSoftwareGl = detectSoftwareGl();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    const targetPr =
      isSoftwareGl || userSettingsRef.current.lowPowerMode
        ? 1
        : Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(targetPr);
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdf9e6e);
    scene.fog = new THREE.FogExp2(0xd99e75, 0.004);

    // Zero-dependency procedural RoomEnvironment for PBR metals/glass reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const initW = container.clientWidth || window.innerWidth;
    const initH = Math.max(1, container.clientHeight || window.innerHeight);
    const initAspect = initW / initH;
    const initFrustum = frustumZoomRef.current;
    // Crisp 2.5D Isometric Orthographic Camera sized for 1000 × 1000 open world
    const camera = new THREE.OrthographicCamera(
      (-initFrustum * initAspect) / 2,
      (initFrustum * initAspect) / 2,
      initFrustum / 2,
      -initFrustum / 2,
      0.5,
      500
    );
    camera.position.set(ISO_OFFSET.x, ISO_OFFSET.y, ISO_OFFSET.z);
    camera.lookAt(0, 1.2, 0);

    const updateOrthoProjection = (w: number, h: number) => {
      const asp = w / Math.max(1, h);
      const fs = frustumZoomRef.current;
      camera.left = (-fs * asp) / 2;
      camera.right = (fs * asp) / 2;
      camera.top = fs / 2;
      camera.bottom = -fs / 2;
      camera.updateProjectionMatrix();
    };

    // Balanced 3-point warm/cool outdoor Caribbean lighting rig (shadow frustum tracks player!)
    const hemiLight = new THREE.HemisphereLight(0x9bc4e8, 0x735b43, 0.98);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffe1b8, 2.3);
    sunLight.position.set(22, 32, 20);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 95;
    sunLight.shadow.camera.left = -30;
    sunLight.shadow.camera.right = 30;
    sunLight.shadow.camera.top = 30;
    sunLight.shadow.camera.bottom = -30;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.03;
    scene.add(sunLight);
    scene.add(sunLight.target);

    const rimLight = new THREE.DirectionalLight(0x7cb0d8, 0.45);
    rimLight.position.set(-20, 14, -22);
    scene.add(rimLight);

    const textures = createBarrioTextures(renderer.capabilities.getMaxAnisotropy());
    const world = buildBarrioWorld(textures);
    world.applyProvinceArchitecture(state.life.province_id);
    world.applyPlayerAppearance(state.rp.avatar);
    world.setEcoflowVisible(state.rp.ecoflow_owned);
    world.setCartVisible(expansionRef.current.ownsCart);
    world.setActiveVehicle(expansionRef.current.activeVehicle);
    scene.add(world.sceneGroup);
    const petController = createPetController(scene);
    const plotHomes = createPlotHomes(scene, world.expansion.outerColliders);
    const savedPos = expansionRef.current.position;
    if (savedPos) {
      const b = BALANCE.WORLD_BOUNDS;
      world.player.root.position.set(
        THREE.MathUtils.clamp(savedPos.x, b.minX, b.maxX),
        0,
        THREE.MathUtils.clamp(savedPos.z, b.minZ, b.maxZ)
      );
    }
    // Reloading while arrested keeps you in the police station
    if (jailSecRef.current > 0) world.player.root.position.set(33.0, 0, -15.5);

    const plotRenderer = createPlotRenderer(textures);
    plotRenderer.setPhase(state.build_plot.current_phase, false);
    scene.add(plotRenderer.group);

    const blackoutCtrl = new BlackoutController({
      scene,
      sunLight,
      hemiLight,
      world,
      plotRenderer,
    });
    blackoutCtrl.applyImmediate(state);

    const vendor = new VendorSystem();
    const npcSpawner = new NpcSpawner(world);
    if (expansionRef.current.ownsCart) {
      npcSpawner.seedInitial();
    }
    const buildSystem = new BuildSystem(plotRenderer);
    const lifeSystem = new LifeSystem();

    // Pooled particle meshes for sales & construction feedback
    const particles: CoinParticle[] = [];
    const burstGeo = new THREE.OctahedronGeometry(0.14, 0);
    const spawnBurst = (x: number, y: number, z: number, colorHex: number, count = 8) => {
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: colorHex });
        const mesh = new THREE.Mesh(burstGeo, mat);
        mesh.position.set(x, y, z);
        scene.add(mesh);
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const spd = 1.6 + Math.random() * 2.2;
        particles.push({
          mesh,
          vx: Math.cos(angle) * spd,
          vy: 3.2 + Math.random() * 2.2,
          vz: Math.sin(angle) * spd,
          life: 0.75 + Math.random() * 0.25,
        });
      }
    };

    const spawnSalePopup = (worldX: number, worldY: number, worldZ: number, text: string, isBonus: boolean) => {
      _popupProj.set(worldX, worldY, worldZ);
      _popupProj.project(camera);
      const sx = (_popupProj.x * 0.5 + 0.5) * (container.clientWidth || window.innerWidth);
      const sy = (-_popupProj.y * 0.5 + 0.5) * (container.clientHeight || window.innerHeight);
      const id = popupIdRef.current++;
      setPopups((prev) => [...prev.slice(-4), { id, text, x: sx, y: sy, isBonus }]);
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 1150);
    };

    const getContextualAction = (): ContextualAction => {
      const px = world.player.root.position.x;
      const pz = world.player.root.position.z;

      const distCart = Math.hypot(px - BALANCE.CART_POS.x, pz - (BALANCE.CART_POS.z + 1.0));
      const distBodega = Math.hypot(px - BALANCE.BODEGA_COUNTER_POS.x, pz - BALANCE.BODEGA_COUNTER_POS.z);
      const distPlot = Math.hypot(px - BALANCE.PLOT_INTERACT_POS.x, pz - BALANCE.PLOT_INTERACT_POS.z);

      const cartLit = blackoutCtrl.isCartLit(state);
      const { price, isBonus } = vendor.getUnitSalePrice(state, cartLit);

      if (distCart <= BALANCE.INTERACT_RADIUS) {
        if (!expansionRef.current.ownsCart) {
          return {
            kind: 'buy_cart',
            label: 'Montar café',
            sublabel: `${CART_BUY_COST_CUP} CUP`,
            enabled: true,
          };
        }
        if (state.vendor_cart.stock <= 0) {
          return { kind: 'sell', label: 'Sin stock', sublabel: 'Bodega', enabled: false };
        }
        const hasCust = npcSpawner.hasReadyCustomer();
        return {
          kind: 'sell',
          label: hasCust ? 'Cobrar' : 'Vender',
          sublabel: isBonus ? `+${price} ★` : `+${price}`,
          enabled: hasCust,
        };
      }

      if (distBodega <= BALANCE.BODEGA_INTERACT_RADIUS) {
        if (!expansionRef.current.ownsCart) {
          const nowB = performance.now() / 1000;
          const cdB = Math.ceil((poiCooldownsRef.current.get('bodega_help') ?? 0) - nowB);
          return {
            kind: 'help_bodega',
            label: cdB > 0 ? 'Luego' : 'Ayudar',
            sublabel: cdB > 0 ? `${cdB}s` : '+45 CUP',
            enabled: cdB <= 0,
          };
        }
        if (state.vendor_cart.stock < state.vendor_cart.max_stock) {
          const canAdd = Math.min(
            BALANCE.RESTOCK_BATCH,
            state.vendor_cart.max_stock - state.vendor_cart.stock
          );
          return {
            kind: 'restock',
            label: 'Abastecer',
            sublabel: `+${canAdd} (-${canAdd * state.vendor_cart.unit_cost})`,
            enabled: state.player.money_cup >= state.vendor_cart.unit_cost,
          };
        }
        if (state.power.lamp_battery < state.power.lamp_max_battery - 1) {
          return {
            kind: 'recharge',
            label: 'Recargar',
            sublabel: 'Lámpara',
            enabled: true,
          };
        }
        return { kind: 'restock', label: 'Lleno', sublabel: '20/20', enabled: false };
      }

      if (distPlot <= BALANCE.PLOT_INTERACT_RADIUS) {
        const next = buildSystem.getNextPhase(state);
        if (next) {
          return {
            kind: 'build',
            label: `Obra F${next.phase}`,
            sublabel: `${next.cost} CUP`,
            enabled: true,
          };
        }
        return { kind: 'build', label: 'Solar OK', sublabel: 'F3/3', enabled: true };
      }

      // Expanded 2.5D city POIs (friend houses, PNR, Cupet, CADECA, Agro, Parque, Malecón, risk spots)
      const nowSec = performance.now() / 1000;
      const isPolice = state.rp.faction_id === 'policia';
      for (const poi of WORLD_POIS) {
        if (poi.kind === 'cart' || poi.kind === 'bodega' || poi.kind === 'plot') continue;
        const d = Math.hypot(px - poi.x, pz - poi.z);
        if (d > poi.radius) continue;
        const cdRem = Math.ceil((poiCooldownsRef.current.get(poi.id) ?? 0) - nowSec);

        if (poi.kind === 'friend_house') {
          return {
            kind: 'visit',
            label: cdRem > 0 ? 'Luego' : `Visitar`,
            sublabel: cdRem > 0 ? `${cdRem}s` : poi.friendName ?? poi.shortLabel,
            enabled: cdRem <= 0,
            poiId: poi.id,
          };
        }
        if (poi.kind === 'risk_spot') {
          if (isPolice) {
            return {
              kind: 'pnr',
              label: cdRem > 0 ? 'Segura' : 'Patrullar',
              sublabel: cdRem > 0 ? `${cdRem}s` : 'PNR +CUP',
              enabled: cdRem <= 0,
              poiId: poi.id,
            };
          }
          return {
            kind: 'risk',
            label: poi.shortLabel,
            sublabel: `${poi.riskPayoutMin}-${poi.riskPayoutMax}`,
            enabled: jailSecRef.current <= 0,
            poiId: poi.id,
          };
        }
        if (poi.kind === 'pnr') {
          if (wantedLevelRef.current > 0) {
            const fine = wantedLevelRef.current * 90;
            return {
              kind: 'pnr',
              label: 'Pagar multa',
              sublabel: `${fine} CUP`,
              enabled: state.player.money_cup >= fine,
              poiId: poi.id,
            };
          }
          return {
            kind: 'pnr',
            label: cdRem > 0 ? 'Guardia' : 'Turno PNR',
            sublabel: cdRem > 0 ? `${cdRem}s` : '+95 CUP',
            enabled: cdRem <= 0,
            poiId: poi.id,
          };
        }
        if (poi.kind === 'cupet') {
          return {
            kind: 'cupet',
            label: 'Gasolina',
            sublabel: '65 CUP',
            enabled: state.player.money_cup >= 65 && state.rp.fuel_level < 100,
            poiId: poi.id,
          };
        }
        if (poi.kind === 'cadeca') {
          return {
            kind: 'cadeca',
            label: 'Cambiar',
            sublabel: 'CUP/USD',
            enabled: true,
            poiId: poi.id,
          };
        }
        if (poi.kind === 'mercado') {
          return {
            kind: 'mercado',
            label: 'Combo Agro',
            sublabel: '45 CUP',
            enabled: state.player.money_cup >= 45,
            poiId: poi.id,
          };
        }
        if (poi.kind === 'parque') {
          return {
            kind: 'parque',
            label: cdRem > 0 ? 'Relax' : 'Socializar',
            sublabel: cdRem > 0 ? `${cdRem}s` : '+Ánimo',
            enabled: cdRem <= 0,
            poiId: poi.id,
          };
        }
        if (poi.kind === 'malecon') {
          return {
            kind: 'malecon',
            label: cdRem > 0 ? 'Brisa' : 'Directo',
            sublabel: cdRem > 0 ? `${cdRem}s` : '+Segs/CUP',
            enabled: cdRem <= 0,
            poiId: poi.id,
          };
        }
        if (poi.kind === 'piquera') {
          return {
            kind: 'piquera',
            label: 'Piquera',
            sublabel: 'Vehículo',
            enabled: true,
            poiId: poi.id,
          };
        }
        if (poi.kind === 'service') {
          return {
            kind: 'service',
            label: 'Entrar',
            sublabel: poi.shortLabel,
            enabled: true,
            poiId: poi.id,
          };
        }
        if (poi.kind === 'extra_plot') {
          return {
            kind: 'extra_plot',
            label: 'Solar',
            sublabel: poi.shortLabel,
            enabled: true,
            poiId: poi.id,
          };
        }
      }

      return { kind: 'none', label: 'Explorar', sublabel: '', enabled: false };
    };

    const serveCustomer = () => {
      const cartLit = blackoutCtrl.isCartLit(state);
      if (!npcSpawner.hasReadyCustomer()) {
        showToast('Espera a que un vecino llegue a la carretilla.', 'info');
        return;
      }
      const res = vendor.sellOne(state, cartLit);
      if (res.ok && res.amountCup) {
        const bulletin = RADIO_BULLETINS[expansionRef.current.radioIndex % RADIO_BULLETINS.length];
        const radioExtra = Math.max(0, Math.round(res.amountCup * (bulletin.coffeeMult - 1)));
        const cocinaLvl = getSkillLevel(expansionRef.current.skills.cocina);
        const skillExtra = Math.round(res.amountCup * (cocinaLvl - 1) * 0.04);
        if (radioExtra + skillExtra > 0) state.player.money_cup += radioExtra + skillExtra;
        expansionRef.current.skills.cocina = Math.min(1000, expansionRef.current.skills.cocina + 8);
        const totalEarn = res.amountCup + radioExtra + skillExtra;
        npcSpawner.serveNextCustomer();
        spawnBurst(
          BALANCE.CART_POS.x,
          1.75,
          BALANCE.CART_POS.z + 0.4,
          res.isBlackoutBonus ? 0xffd666 : 0xf6eed7,
          res.isBlackoutBonus ? 12 : 8
        );
        spawnSalePopup(
          BALANCE.CART_POS.x,
          2.6,
          BALANCE.CART_POS.z,
          res.isBlackoutBonus
            ? `+${totalEarn} CUP · Apagón`
            : radioExtra > 0
              ? `+${totalEarn} CUP · Radio`
              : `+${totalEarn} CUP`,
          Boolean(res.isBlackoutBonus || radioExtra > 0)
        );
      }
    };

    const performAction = () => {
      audioEngine.unlock();
      if (jailSecRef.current > 0) {
        showToast(`Detenido en calabozo (${Math.ceil(jailSecRef.current)}s).`, 'warn');
        return;
      }
      const act = getContextualAction();
      const nowSec = performance.now() / 1000;
      const poi = act.poiId ? WORLD_POIS.find((p) => p.id === act.poiId) : undefined;

      if (act.kind === 'buy_cart') {
        if (state.player.money_cup < CART_BUY_COST_CUP) {
          audioEngine.playError();
          showToast(
            `Necesitas ${CART_BUY_COST_CUP} CUP para montar tu carretilla. Ayuda en La Bodega, Ponchera o Pesca.`,
            'warn'
          );
          return;
        }
        state.player.money_cup -= CART_BUY_COST_CUP;
        expansionRef.current.ownsCart = true;
        state.vendor_cart.stock = Math.max(state.vendor_cart.stock, 3);
        state.rp.faction_id = 'cuentapropista';
        world.setCartVisible(true);
        npcSpawner.seedInitial();
        spawnBurst(BALANCE.CART_POS.x, 1.8, BALANCE.CART_POS.z, 0xf2c464, 18);
        audioEngine.playBuild();
        saveExpansionState(expansionRef.current);
        saveSystem.saveAtomic(state, false);
        showToast('¡Montaste tu carretilla de café y pan! Incluye 3 de stock inicial.', 'success');
      } else if (act.kind === 'help_bodega') {
        poiCooldownsRef.current.set('bodega_help', nowSec + 18);
        state.player.money_cup += 45;
        state.life.needs.energy = Math.max(0, state.life.needs.energy - 8);
        expansionRef.current.skills.carisma = Math.min(1000, expansionRef.current.skills.carisma + 10);
        saveExpansionState(expansionRef.current);
        saveSystem.saveAtomic(state, false);
        audioEngine.playSale(false);
        spawnBurst(BALANCE.BODEGA_COUNTER_POS.x, 1.6, BALANCE.BODEGA_COUNTER_POS.z, 0x74c6b8, 10);
        showToast('Descargaste cajas en La Bodega: +45 CUP.', 'success');
      } else if (act.kind === 'sell') {
        serveCustomer();
      } else if (act.kind === 'restock') {
        vendor.restock(state);
        vendor.rechargeAtBodega(state);
        spawnBurst(BALANCE.BODEGA_COUNTER_POS.x, 1.5, BALANCE.BODEGA_COUNTER_POS.z, 0x56c2c7, 8);
      } else if (act.kind === 'recharge') {
        vendor.rechargeAtBodega(state);
        spawnBurst(BALANCE.BODEGA_COUNTER_POS.x, 1.5, BALANCE.BODEGA_COUNTER_POS.z, 0xf2c464, 8);
      } else if (act.kind === 'build') {
        setBuildOpen(true);
      } else if (act.kind === 'piquera') {
        audioEngine.playUiClick();
        setTransportOpen(true);
      } else if ((act.kind === 'service' || act.kind === 'extra_plot') && poi) {
        audioEngine.playUiClick();
        setPlacePoi(poi);
      } else if (act.kind === 'cadeca') {
        audioEngine.playUiClick();
        setLifeOpen(true);
      } else if (act.kind === 'cupet' && poi) {
        if (state.player.money_cup < 65) return;
        state.player.money_cup -= 65;
        state.rp.fuel_level = Math.min(100, state.rp.fuel_level + 35);
        audioEngine.playRestock();
        spawnBurst(poi.x, 1.6, poi.z, 0xf2b950, 10);
        showToast('Combustible cargado (+35%): transporte más rápido.', 'success');
        saveSystem.saveAtomic(state, false);
      } else if (act.kind === 'mercado' && poi) {
        if (state.player.money_cup < 45) return;
        state.player.money_cup -= 45;
        state.life.needs.hunger = Math.min(100, state.life.needs.hunger + 40);
        state.life.needs.water = Math.min(100, state.life.needs.water + 25);
        state.rp.charcoal_bags += 1;
        audioEngine.playRestock();
        spawnBurst(poi.x, 1.4, poi.z, 0x74c6b8, 10);
        showToast('Combo Agro: +40 Hambre, +25 Agua y +1 saco de carbón.', 'success');
        saveSystem.saveAtomic(state, false);
      } else if (act.kind === 'visit' && poi) {
        poiCooldownsRef.current.set(poi.id, nowSec + 28);
        audioEngine.playUiClick();
        const friendId: InteriorContext['id'] =
          poi.id === 'poi_friend_yosvani'
            ? 'yosvani'
            : poi.id === 'poi_friend_dayana'
              ? 'dayana'
              : poi.id === 'poi_friend_mayelin'
                ? 'mayelin'
                : 'reinier';
        setInteriorContext({
          id: friendId,
          title: poi.label,
          subtitle: poi.district,
          isOwn: false,
        });
        spawnBurst(poi.x, 1.8, poi.z, 0x74c6b8, 10);
        saveSystem.saveAtomic(state, false);
      } else if (act.kind === 'parque' && poi) {
        poiCooldownsRef.current.set(poi.id, nowSec + 25);
        const tips = 20 + Math.floor(Math.random() * 18);
        state.player.money_cup += tips;
        state.life.needs.mood = Math.min(100, state.life.needs.mood + 24);
        audioEngine.playSale(false);
        spawnBurst(poi.x, 1.6, poi.z, 0xf2c464, 10);
        showToast(`Rato en Parque Central: +24 Ánimo y +${tips} CUP en propinas.`, 'success');
        saveSystem.saveAtomic(state, false);
      } else if (act.kind === 'malecon' && poi) {
        poiCooldownsRef.current.set(poi.id, nowSec + 30);
        const gainSegs = Math.round(24 + Math.random() * 25) * (state.rp.faction_id === 'influencer' ? 1.6 : 1);
        const gainCup = Math.round(35 + Math.random() * 30);
        state.rp.followers += Math.round(gainSegs);
        state.player.money_cup += gainCup;
        state.life.needs.mood = Math.min(100, state.life.needs.mood + 20);
        audioEngine.playSale(true);
        spawnBurst(poi.x, 1.9, poi.z, 0x62c4d9, 14);
        showToast(`Directo en el Malecón: +${Math.round(gainSegs)} seguidores y +${gainCup} CUP.`, 'success');
        saveSystem.saveAtomic(state, false);
      } else if (act.kind === 'pnr' && poi) {
        if (poi.id === 'poi_pnr') {
          if (wantedLevelRef.current > 0) {
            const fine = wantedLevelRef.current * 90;
            if (state.player.money_cup >= fine) {
              state.player.money_cup -= fine;
              wantedLevelRef.current = 0;
              circuladoRef.current = false;
              recognitionRef.current = 0;
              evadeTimerRef.current = 0;
              state.life.conduct_score = Math.min(100, state.life.conduct_score + 10);
              audioEngine.playUiClick();
              showToast(`Multa pagada (${fine} CUP). Expediente limpio.`, 'success');
              saveSystem.saveAtomic(state, false);
            }
          } else {
            poiCooldownsRef.current.set(poi.id, nowSec + 32);
            state.player.money_cup += 95;
            state.life.conduct_score = Math.min(100, state.life.conduct_score + 6);
            audioEngine.playSale(false);
            spawnBurst(poi.x, 1.8, poi.z, 0x5c9cf0, 10);
            showToast('Turno de guardia PNR completado: +95 CUP.', 'success');
            saveSystem.saveAtomic(state, false);
          }
        } else {
          // Police patrolling a hotspot
          poiCooldownsRef.current.set(poi.id, nowSec + 36);
          const reward = 110 + Math.floor(Math.random() * 40);
          state.player.money_cup += reward;
          state.life.conduct_score = Math.min(100, state.life.conduct_score + 8);
          wantedLevelRef.current = Math.max(0, wantedLevelRef.current - 1);
          if (wantedLevelRef.current === 0) circuladoRef.current = false;
          audioEngine.playSale(true);
          spawnBurst(poi.x, 1.8, poi.z, 0x5c9cf0, 12);
          showToast(`Zona asegurada por PNR: +${reward} CUP y +8 Conducta.`, 'success');
          saveSystem.saveAtomic(state, false);
        }
      } else if (act.kind === 'risk' && poi) {
        // Player can rob/strike whenever they want — no long lockout, real witness/PNR sight stealth!
        // Chained heist combo streak (90s window, up to x2.0 payout!)
        if (heistChainSecRef.current > 0) {
          heistStreakRef.current = Math.min(5, heistStreakRef.current + 1);
        } else {
          heistStreakRef.current = 1;
        }
        heistChainSecRef.current = 90;
        const streakMult = 1 + Math.min(1, (heistStreakRef.current - 1) * 0.25);

        const minP = poi.riskPayoutMin ?? 80;
        const maxP = poi.riskPayoutMax ?? 180;
        const rawLoot = Math.floor(minP + Math.random() * (maxP - minP));
        const calleLvl = getSkillLevel(expansionRef.current.skills.calle);
        const calleMult = 1 + (calleLvl - 1) * 0.05;
        const loot = Math.round(rawLoot * streakMult * calleMult);
        expansionRef.current.skills.calle = Math.min(1000, expansionRef.current.skills.calle + 16);
        state.player.money_cup += loot;
        if (poi.id === 'poi_cupet_risk') {
          state.rp.fuel_level = Math.min(100, state.rp.fuel_level + 25);
        } else if (poi.id === 'poi_mercado_risk') {
          state.vendor_cart.stock = Math.min(state.vendor_cart.max_stock, state.vendor_cart.stock + 5);
        }
        state.life.conduct_score = Math.max(0, state.life.conduct_score - 10);
        wantedLevelRef.current = Math.min(3, wantedLevelRef.current + (poi.riskWanted ?? 1));
        evadeTimerRef.current = 0;

        // Check if PNR actually saw you directly or if a witness gave a tip-off
        const px = world.player.root.position.x;
        const pz = world.player.root.position.z;
        const distPatrol = Math.hypot(
          px - world.expansion.patrolCar.position.x,
          pz - world.expansion.patrolCar.position.z
        );
        const distStation = Math.hypot(px - 33.0, pz - -15.8);
        const sightRange = state.power.is_blackout ? 7.5 : 13.5;
        const seenByOuterPatrol = world.expansion.outerPatrols.some(
          (op) => Math.hypot(px - op.group.position.x, pz - op.group.position.z) < sightRange
        );
        const seenDirectly = distPatrol < sightRange || distStation < sightRange || seenByOuterPatrol;
        const witnessChance = state.power.is_blackout ? 0.1 : 0.28;
        const witnessSnitched = !seenDirectly && Math.random() < witnessChance;

        audioEngine.playSale(true);
        spawnBurst(poi.x, 1.8, poi.z, 0xffd166, 14);

        if (seenDirectly) {
          circuladoRef.current = true;
          recognitionRef.current = Math.max(recognitionRef.current, 45);
          spawnSalePopup(poi.x, 2.5, poi.z, `+${loot} CUP · ¡Visto!`, true);
          showToast(
            `¡La PNR te vio en ${poi.shortLabel}! Estás circulado (${wantedLevelRef.current}/3). Huye antes que te agarren.`,
            'error'
          );
        } else if (witnessSnitched) {
          circuladoRef.current = true;
          spawnSalePopup(poi.x, 2.5, poi.z, `+${loot} CUP · Circulado`, true);
          showToast(
            `Alguien dio chivatazo en ${poi.shortLabel}: estás circulado (${wantedLevelRef.current}/3). Evita que te reconozca la PNR.`,
            'warn'
          );
        } else {
          // Stay unidentified fugitive (Prófugo · sin ID) — nobody knows it was you!
          spawnSalePopup(poi.x, 2.5, poi.z, `+${loot} CUP · Limpio`, true);
          showToast(
            `Golpe en ${poi.shortLabel}: +${loot} CUP. Nadie te vio — prófugo sin identificar.`,
            'success'
          );
        }
        persistGame(state);
      }
    };

    const fastTravelTo = (poi: WorldPoi) => {
      audioEngine.unlock();
      if (jailSecRef.current > 0) {
        showToast('No puedes viajar mientras estás detenido.', 'warn');
        return;
      }
      const piqueraDone = (expansionRef.current.clanContributed['goal_piquera'] ?? 0) >= 1800;
      const fare = piqueraDone ? 10 : 20;
      if (state.player.money_cup < fare) {
        audioEngine.playError();
        showToast(`Necesitas ${fare} CUP para coger almendrón/botella.`, 'warn');
        return;
      }
      state.player.money_cup -= fare;
      world.player.root.position.set(poi.x, 0, poi.z + 0.6);
      audioEngine.playUiClick();
      spawnBurst(poi.x, 1.4, poi.z + 0.6, 0x74c6b8, 10);
      showToast(`Llegaste a ${poi.label} (-${fare} CUP).`, 'info');
      saveSystem.saveAtomic(state, false);
    };

    const adjustZoom = (delta: number) => {
      frustumZoomRef.current = THREE.MathUtils.clamp(frustumZoomRef.current + delta, 16, 58);
      updateOrthoProjection(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    };

    const applyLoadedState = (next: SaveData) => {
      runtimeRef.current!.state = next;
      buildSystem.syncRenderer(next);
      world.applyProvinceArchitecture(next.life.province_id);
      world.applyPlayerAppearance(next.rp.avatar);
      world.setEcoflowVisible(next.rp.ecoflow_owned);
      world.setCartVisible(expansionRef.current.ownsCart);
      world.setActiveVehicle(expansionRef.current.activeVehicle);
      npcSpawner.dispose();
      if (expansionRef.current.ownsCart) {
        npcSpawner.seedInitial();
      }
      blackoutCtrl.applyImmediate(next);
      audioEngine.setMuted(next.settings.muted);
      setSavePhases(next.build_plot.phases.map((p) => ({ ...p })));
      setSchemaVersion(next.schema_version);
    };

    const capturePhoto = (_filter: PhotoFilterId, mirror: boolean): string | null => {
      try {
        renderer.render(scene, camera);
        const src = renderer.domElement;
        const w = 420;
        const h = Math.max(240, Math.round((src.height / Math.max(1, src.width)) * w));
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const ctx2d = off.getContext('2d');
        if (!ctx2d) return null;
        if (mirror) {
          ctx2d.translate(w, 0);
          ctx2d.scale(-1, 1);
        }
        ctx2d.drawImage(src, 0, 0, w, h);
        return off.toDataURL('image/jpeg', 0.78);
      } catch {
        return null;
      }
    };

    runtimeRef.current = {
      state,
      screenMode: screenModeRef.current,
      world,
      plotRenderer,
      blackoutCtrl,
      vendor,
      npcSpawner,
      buildSystem,
      lifeSystem,
      camera,
      renderer,
      particles,
      spawnBurst,
      getContextualAction,
      performAction,
      serveCustomer,
      fastTravelTo,
      adjustZoom,
      capturePhoto,
      applyLoadedState,
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // EventBus listeners for toasts & save notices
    const offToast = eventBus.on('toast:show', (p) => showToast(p.text, p.tone));
    const offSave = eventBus.on('save:updated', (p) => showToast(p.message, p.status === 'corrupted_simulated' ? 'warn' : 'success'));
    const offUpgraded = eventBus.on('plot:upgraded', () => {
      const rt = runtimeRef.current;
      if (!rt) return;
      setSavePhases(rt.state.build_plot.phases.map((p) => ({ ...p })));
      rt.spawnBurst(BALANCE.PLOT_CENTER_POS.x, 2.2, BALANCE.PLOT_CENTER_POS.z + 1.5, 0xf2c464, 18);
    });
    const offPower = eventBus.on('power:changed', (p) => {
      if (p.isBlackout) {
        showToast('¡Apagón en el reparto! Enciende tu lámpara (+25% en ventas).', 'warn');
      } else {
        showToast('Volvió la luz al circuito. Batería recargando.', 'success');
      }
    });

    // Window, wheel zoom & visibility lifecycle
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      updateOrthoProjection(w, h);
      renderer.setSize(w, h);
    };
    const onWheel = (e: WheelEvent) => {
      if (screenModeRef.current !== 'playing') return;
      adjustZoom(e.deltaY > 0 ? 2.2 : -2.2);
    };
    const onBlur = () => {
      keysRef.current.clear();
      joystickRef.current = { x: 0, y: 0 };
    };
    const onVisibility = () => {
      if (document.hidden && runtimeRef.current) {
        keysRef.current.clear();
        joystickRef.current = { x: 0, y: 0 };
        persistGame(runtimeRef.current.state);
      }
    };
    const onPageHide = () => {
      if (runtimeRef.current) {
        persistGame(runtimeRef.current.state);
      }
    };

    window.addEventListener('resize', onResize);
    container.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);

    let hudTimer = 0;
    let saveTimer = 0;
    let titleAngle = 0.55;

    const loop = new GameLoop(
      isSoftwareGl,
      () => renderer.getContext(),
      (dt, elapsed) => {
        const rt = runtimeRef.current;
        if (!rt) return;
        const activeState = rt.state;
        const isPlaying = rt.screenMode === 'playing';

        // Gentle tropical breeze on royal palm crowns
        world.palmCrowns.forEach((crown, idx) => {
          crown.rotation.z = Math.sin(elapsed * 0.9 + idx * 1.1) * 0.045;
          crown.rotation.x = Math.cos(elapsed * 0.7 + idx * 0.8) * 0.03;
        });

        // Subtle interactive ground beacons pulse (all city POIs)
        const beaconScale = 1 + Math.sin(elapsed * 2.6) * 0.06;
        world.interactBeaconCart.scale.setScalar(beaconScale);
        world.interactBeaconBodega.scale.setScalar(beaconScale);
        world.interactBeaconPlot.scale.setScalar(beaconScale);
        world.expansion.poiBeacons.forEach((b) => {
          b.mesh.scale.setScalar(beaconScale);
        });

        // Calabozo timer decay
        plotHomes.update(expansionRef.current);
        petController.update(isPlaying ? dt : 0, expansionRef.current.pet, world.player.root.position);
        if (isPlaying && jailSecRef.current > 0) {
          jailSecRef.current = Math.max(0, jailSecRef.current - dt);
        }

        // Camera-aligned 2.5D isometric movement
        if (isPlaying && jailSecRef.current <= 0) {
          let inputX = joystickRef.current.x;
          let inputY = joystickRef.current.y;
          const k = keysRef.current;
          if (k.has('KeyA') || k.has('ArrowLeft')) inputX -= 1;
          if (k.has('KeyD') || k.has('ArrowRight')) inputX += 1;
          if (k.has('KeyW') || k.has('ArrowUp')) inputY -= 1;
          if (k.has('KeyS') || k.has('ArrowDown')) inputY += 1;

          const mag = Math.hypot(inputX, inputY);
          const pr = world.player;
          if (mag > 0.08) {
            const clampedMag = Math.min(1, mag);
            // Project camera forward & right onto XZ ground plane so UP moves up-screen!
            camera.getWorldDirection(_camForward);
            _camForward.y = 0;
            _camForward.normalize();
            _camRight.crossVectors(_camForward, _worldUp).normalize();

            const moveX = _camRight.x * inputX - _camForward.x * inputY;
            const moveZ = _camRight.z * inputX - _camForward.z * inputY;
            const wMag = Math.hypot(moveX, moveZ) || 1;
            const nxDir = moveX / wMag;
            const nzDir = moveZ / wMag;

            const activeVeh =
              VEHICLES.find((v) => v.id === expansionRef.current.activeVehicle) ?? VEHICLES[0];
            let speed = activeVeh.speed;
            if (activeVeh.id === 'almendron' && activeState.rp.fuel_level <= 2) speed = 10.5;
            if (activeVeh.id === 'motorina' && activeState.power.lamp_battery <= 2) speed = 9.0;

            const mecLvl = getSkillLevel(expansionRef.current.skills.mecanica);
            const effMult = Math.max(0.55, 1 - (mecLvl - 1) * 0.05);
            if (activeVeh.id === 'bicitaxi') {
              activeState.life.needs.energy = Math.max(0, activeState.life.needs.energy - activeVeh.drainPerSec * effMult * dt);
            } else if (activeVeh.id === 'motorina') {
              activeState.power.lamp_battery = Math.max(0, activeState.power.lamp_battery - activeVeh.drainPerSec * effMult * dt);
            } else if (activeVeh.id === 'almendron') {
              activeState.rp.fuel_level = Math.max(0, activeState.rp.fuel_level - activeVeh.drainPerSec * effMult * dt);
            }

            const nextX = pr.root.position.x + nxDir * speed * clampedMag * dt;
            const nextZ = pr.root.position.z + nzDir * speed * clampedMag * dt;
            const resolved = resolveCollisions(
              nextX,
              nextZ,
              pr.root.position.x,
              pr.root.position.z,
              world.expansion.outerColliders
            );
            pr.root.position.x = resolved.x;
            pr.root.position.z = resolved.z;

            const desiredYaw = Math.atan2(nxDir, nzDir);
            let diff = desiredYaw - pr.root.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            pr.root.rotation.y += diff * (1 - Math.exp(-BALANCE.PLAYER_TURN_SPEED * dt));

            pr.walkPhase += dt * 11.2 * clampedMag;
            const swing = Math.sin(pr.walkPhase) * 0.52;
            pr.leftLeg.rotation.x = swing;
            pr.rightLeg.rotation.x = -swing;
            pr.leftArm.rotation.x = -swing * 0.72;
            pr.rightArm.rotation.x = activeState.power.is_blackout ? -0.45 : swing * 0.65;
            pr.body.position.y = Math.abs(Math.sin(pr.walkPhase)) * 0.055;
          } else {
            const settle = 1 - Math.exp(-10 * dt);
            pr.leftLeg.rotation.x *= 1 - settle;
            pr.rightLeg.rotation.x *= 1 - settle;
            pr.leftArm.rotation.x *= 1 - settle;
            pr.rightArm.rotation.x = THREE.MathUtils.lerp(
              pr.rightArm.rotation.x,
              activeState.power.is_blackout ? -0.45 : 0,
              settle
            );
            pr.body.position.y = Math.sin(elapsed * 2.4) * 0.015;
          }
        }

        // Animate Cuban public bus (Malecón north lane), PNR patrol (Av Norte), & taxi (Malecón south lane)
        const fuelMult = activeState.rp.fuel_level > 15 ? 1 : 0.4;
        world.busGroup.position.x += 5.4 * fuelMult * dt;
        if (world.busGroup.position.x > 64) world.busGroup.position.x = -64;
        world.busGroup.position.y = Math.sin(elapsed * 14) * 0.015;

        // Animate PNR patrol car (speeds up slightly when player is circulado!)
        const patrolSpeed = (circuladoRef.current ? 9.4 : 7.2) * fuelMult;
        world.expansion.patrolCar.position.x += patrolSpeed * dt;
        if (world.expansion.patrolCar.position.x > 64) world.expansion.patrolCar.position.x = -64;
        const sirenFlip = Math.floor(elapsed * 7) % 2 === 0;
        world.expansion.patrolRedMat.emissiveIntensity = sirenFlip ? 2.8 : 0.25;
        world.expansion.patrolBlueMat.emissiveIntensity = sirenFlip ? 0.25 : 2.8;

        // Dynamic weather cycle (Soleado -> Nublado -> Lluvia -> Alerta Ciclón)
        const weatherOrder: WeatherId[] = ['soleado', 'nublado', 'lluvia', 'ciclon'];
        const curWeatherDef = WEATHER_DEFS[expansionRef.current.weatherId];
        if (isPlaying) {
          weatherTimerRef.current += dt;
          if (weatherTimerRef.current >= curWeatherDef.durationSec) {
            weatherTimerRef.current = 0;
            const prevW = expansionRef.current.weatherId;
            const nextW = weatherOrder[(weatherOrder.indexOf(prevW) + 1) % weatherOrder.length];
            expansionRef.current.weatherId = nextW;
            if (prevW === 'ciclon' && expansionRef.current.roofReinforced) {
              activeState.player.money_cup += 220;
              activeState.life.needs.mood = Math.min(100, activeState.life.needs.mood + 18);
              expansionRef.current.roofReinforced = false;
              expansionRef.current.waterStoredForCyclone = false;
              showToast('Pasó el ciclón sin daños gracias a tu techo reforzado (+220 CUP).', 'success');
            } else {
              showToast(`Cambio de clima: ${WEATHER_DEFS[nextW].label}.`, 'info');
            }
            saveExpansionState(expansionRef.current);
          }
        }
        const activeWeather = WEATHER_DEFS[expansionRef.current.weatherId];
        const rainIntensity =
          activeWeather.id === 'ciclon' ? 1.0 : activeWeather.id === 'lluvia' ? 0.65 : 0;
        if (scene.fog instanceof THREE.FogExp2 && !activeState.power.is_blackout) {
          scene.fog.color.setHex(activeWeather.fogHex);
          scene.fog.density = activeWeather.fogDensity;
        }
        if (scene.background instanceof THREE.Color && !activeState.power.is_blackout) {
          scene.background.setHex(activeWeather.skyHex);
        }
        world.expansion.updateRain(dt, _camTarget.x, _camTarget.z, rainIntensity);

        // Live PNR patrol vision ring & recognition arrest system (weather reduces sight!)
        const scanRange =
          (activeState.power.is_blackout ? 6.8 : 11.2) * activeWeather.pnrSightMult;
        const scanRing = world.expansion.patrolScanRing;
        scanRing.visible = wantedLevelRef.current > 0;
        scanRing.scale.setScalar(scanRange);
        (scanRing.material as THREE.MeshBasicMaterial).color.setHex(
          circuladoRef.current ? 0xe8483a : 0xf2c464
        );

        // Update outer avenue traffic and highway PNR patrols across the full 1000 × 1000 city
        world.expansion.updateTraffic(
          dt,
          elapsed,
          fuelMult,
          wantedLevelRef.current,
          circuladoRef.current,
          scanRange
        );
        // Update strolling neighbors, queues, stray dogs, beach waves & fishing boat
        world.expansion.updateLife(dt, elapsed);

        if (isPlaying && wantedLevelRef.current > 0 && jailSecRef.current <= 0) {
          const px = world.player.root.position.x;
          const pz = world.player.root.position.z;
          const distPatrol = Math.hypot(
            px - world.expansion.patrolCar.position.x,
            pz - world.expansion.patrolCar.position.z
          );
          const distStation = Math.hypot(px - 33.0, pz - -15.8);
          const inOuterSight = world.expansion.outerPatrols.some(
            (op) => Math.hypot(px - op.group.position.x, pz - op.group.position.z) <= scanRange
          );
          const inSight = distPatrol <= scanRange || distStation <= 8.2 || inOuterSight;

          if (circuladoRef.current && inSight) {
            const fillRate = activeState.power.is_blackout ? 24 : 40;
            recognitionRef.current = Math.min(100, recognitionRef.current + fillRate * dt);
            evadeTimerRef.current = 0;
            if (recognitionRef.current >= 100) {
              const bail = Math.min(activeState.player.money_cup, 100 + wantedLevelRef.current * 60);
              activeState.player.money_cup -= bail;
              activeState.life.fines_count += 1;
              activeState.life.conduct_score = Math.max(0, activeState.life.conduct_score - 15);
              wantedLevelRef.current = 0;
              circuladoRef.current = false;
              recognitionRef.current = 0;
              jailSecRef.current = 8.0;
              heistStreakRef.current = 0;
              heistChainSecRef.current = 0;
              world.player.root.position.set(33.0, 0, -15.5);
              audioEngine.playError();
              showToast(`¡La PNR te reconoció y detuvo! Fianza ${bail} CUP (tu caleta está a salvo) y 8s en calabozo.`, 'error');
              persistGame(activeState);
            }
          } else {
            recognitionRef.current = Math.max(0, recognitionRef.current - 26 * dt);
            evadeTimerRef.current += dt;
            if (evadeTimerRef.current >= 36) {
              evadeTimerRef.current = 0;
              wantedLevelRef.current = Math.max(0, wantedLevelRef.current - 1);
              if (wantedLevelRef.current === 0) {
                circuladoRef.current = false;
                showToast('Bajó la alerta policial: ya no te buscan.', 'info');
              }
            }
          }
        } else {
          recognitionRef.current = 0;
        }

        world.expansion.taxiCar.position.x -= 6.8 * fuelMult * dt;
        world.expansion.taxiCar.rotation.y = Math.PI;
        world.expansion.taxiCar.position.z = 37.8;
        if (world.expansion.taxiCar.position.x < -64) world.expansion.taxiCar.position.x = 64;

        // Subtle Caribbean ocean shimmer
        world.expansion.oceanMesh.position.y = -0.35 + Math.sin(elapsed * 1.1) * 0.05;

        // Update blackout cycle, life/needs/day/water cuts, plot animation, and NPCs
        blackoutCtrl.update(dt, activeState, isPlaying);
        lifeSystem.update(dt, activeState, isPlaying);
        if (isPlaying) {
          const ex = expansionRef.current;
          ex.extraNeeds.hygiene = Math.max(0, ex.extraNeeds.hygiene - 0.16 * dt);
          ex.extraNeeds.social = Math.max(0, ex.extraNeeds.social - 0.14 * dt);
          ex.extraNeeds.fun = Math.max(0, ex.extraNeeds.fun - 0.15 * dt);
          if (ex.extraNeeds.hygiene < 20 || activeState.life.needs.hunger < 18) {
            ex.extraNeeds.health = Math.max(15, ex.extraNeeds.health - 0.12 * dt);
          }
          if (ex.homeFault === null && activeState.build_plot.current_phase >= 2 && activeState.life.day > 1 && Math.random() < 0.0022 * dt) {
            ex.homeFault = HOME_FAULTS[Math.floor(Math.random() * HOME_FAULTS.length)].id;
            saveExpansionState(ex);
            showToast('Ocurrió una avería en tu casa. Revísala con la tecla I.', 'warn');
          }
          if (ex.activeDeliveryId) {
            const del = DELIVERY_ROUTES.find((d) => d.id === ex.activeDeliveryId);
            if (del) {
              const distDel = Math.hypot(
                world.player.root.position.x - del.x,
                world.player.root.position.z - del.z
              );
              if (distDel <= 12.0) {
                activeState.player.money_cup += del.rewardCup;
                ex.skills.mecanica = Math.min(1000, ex.skills.mecanica + 24);
                ex.skills.calle = Math.min(1000, ex.skills.calle + 18);
                ex.activeDeliveryId = null;
                saveExpansionState(ex);
                saveSystem.saveAtomic(activeState, false);
                audioEngine.playSale(true);
                showToast(`¡Entrega completada en ${del.targetLabel}! +${del.rewardCup} CUP.`, 'success');
              }
            }
          }
        }
        const cartLit = blackoutCtrl.isCartLit(activeState);
        plotRenderer.update(dt);
        npcSpawner.update(dt, activeState, cartLit, isPlaying, expansionRef.current.ownsCart);

        // Update burst particles
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life -= dt;
          if (p.life <= 0) {
            scene.remove(p.mesh);
            (p.mesh.material as THREE.Material).dispose();
            particles.splice(i, 1);
            continue;
          }
          p.vy -= 9.5 * dt;
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.z += p.vz * dt;
          p.mesh.rotation.x += dt * 7;
          p.mesh.rotation.y += dt * 6;
          p.mesh.scale.setScalar(Math.max(0.01, p.life));
        }

        // Smooth 2.5D Isometric Camera choreography + shadow camera tracking
        const camDamp = 1 - Math.exp(-5.0 * dt);
        if (rt.screenMode === 'title') {
          titleAngle += dt * 0.1;
          _lookTarget.set(Math.sin(titleAngle) * 6.0, 1.2, -2.0 + Math.cos(titleAngle) * 3.0);
        } else {
          _lookTarget.set(world.player.root.position.x, 1.0, world.player.root.position.z);
        }
        _camTarget.lerp(_lookTarget, camDamp);
        _camDesired.copy(_camTarget).add(ISO_OFFSET);
        camera.position.lerp(_camDesired, camDamp);
        camera.lookAt(_camTarget);

        // Keep directional shadow frustum centered on player across the entire massive city
        sunLight.position.set(_camTarget.x + 22, 32, _camTarget.z + 20);
        sunLight.target.position.set(_camTarget.x, 0, _camTarget.z);
        sunLight.target.updateMatrixWorld();

        renderer.render(scene, camera);

        // Auto-save timer (every 35s if dirty)
        if (isPlaying) {
          saveTimer += dt;
          if (saveTimer >= BALANCE.AUTO_SAVE_INTERVAL_SEC) {
            saveTimer = 0;
            persistGame(activeState);
          }
        }

        // Throttled HUD snapshot push (~12 Hz)
        hudTimer += dt;
        if (hudTimer >= 0.08 && isPlaying) {
          hudTimer = 0;
          const { price, isBonus } = vendor.getUnitSalePrice(activeState, cartLit);
          const w = container.clientWidth || window.innerWidth;
          const h = container.clientHeight || window.innerHeight;
          const prov = getProvinceById(activeState.life.province_id);
          const role = getRoleById(activeState.life.role_id);
          setHud({
            moneyCup: activeState.player.money_cup,
            stock: activeState.vendor_cart.stock,
            maxStock: activeState.vendor_cart.max_stock,
            totalSales: activeState.player.total_sales,
            ownsCart: expansionRef.current.ownsCart,
            isBlackout: activeState.power.is_blackout,
            cycleRemainingSec: blackoutCtrl.getRemainingSec(activeState),
            lampBattery: activeState.power.lamp_battery,
            lampMaxBattery: activeState.power.lamp_max_battery,
            lampEnabled: activeState.settings.lamp_enabled,
            currentPhase: activeState.build_plot.current_phase,
            solarActive: activeState.build_plot.current_phase >= 3,
            muted: activeState.settings.muted,
            bubbles: npcSpawner.getBubbles(camera, w, h, price, isBonus),
            action: getContextualAction(),
            cartLit,
            provinceName: prov.name,
            day: activeState.life.day,
            roleName: role.name,
            waterCut: activeState.life.water_cut,
            needs: { ...activeState.life.needs },
            usdBalance: activeState.life.usd_balance,
            districtName: getDistrictAt(world.player.root.position.x, world.player.root.position.z),
            wantedLevel: wantedLevelRef.current,
            circulado: circuladoRef.current,
            recognitionPct: recognitionRef.current,
            jailSec: Math.ceil(jailSecRef.current),
            playerX: world.player.root.position.x,
            playerZ: world.player.root.position.z,
            busX: world.busGroup.position.x,
            busZ: world.busGroup.position.z,
            patrolX: world.expansion.patrolCar.position.x,
            patrolZ: world.expansion.patrolCar.position.z,
            taxiX: world.expansion.taxiCar.position.x,
            taxiZ: world.expansion.taxiCar.position.z,
            extraPatrols: world.expansion.outerPatrols.map((op) => ({
              x: op.group.position.x,
              z: op.group.position.z,
            })),
            vehicleLabel:
              VEHICLES.find((v) => v.id === expansionRef.current.activeVehicle)?.name ?? 'A pie',
            weatherLabel: WEATHER_DEFS[expansionRef.current.weatherId].label,
            fastTravelCost:
              (expansionRef.current.clanContributed['goal_piquera'] ?? 0) >= 1800 ? 10 : 20,
            heistStreak: heistStreakRef.current,
            heistChainSec: Math.ceil(heistChainSecRef.current),
            activeDeliveryLabel: expansionRef.current.activeDeliveryId
              ? DELIVERY_ROUTES.find((d) => d.id === expansionRef.current.activeDeliveryId)?.district ?? null
              : null,
          });
        }
        if (isPlaying && heistChainSecRef.current > 0) {
          heistChainSecRef.current = Math.max(0, heistChainSecRef.current - dt);
          if (heistChainSecRef.current === 0) heistStreakRef.current = 0;
        }
      }
    );
    loop.start();

    return () => {
      loop.stop();
      petController.dispose();
      plotHomes.dispose();
      offToast();
      offSave();
      offUpgraded();
      offPower();
      window.removeEventListener('resize', onResize);
      container.removeEventListener('wheel', onWheel);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      npcSpawner.dispose();
      world.expansion.disposables.forEach((t) => t.dispose());
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
      runtimeRef.current = null;
    };
  }, [showToast]);

  // Global keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target !== null &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (!isTyping && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (screenModeRef.current === 'title' && !isTyping && (e.code === 'Enter' || e.code === 'Space')) {
        audioEngine.unlock();
        handleStart();
        return;
      }
      if (e.code === 'Escape') {
        if (settingsOpen) {
          setSettingsOpen(false);
        } else if (phoneOpen) {
          setPhoneOpen(false);
        } else if (menuOpen) {
          setMenuOpen(false);
        } else if (buildOpen) {
          setBuildOpen(false);
        } else if (mapOpen) {
          setMapOpen(false);
        } else if (lifeOpen) {
          setLifeOpen(false);
        } else if (revolicoOpen) {
          setRevolicoOpen(false);
        } else if (jobsOpen) {
          setJobsOpen(false);
        } else if (avatarOpen) {
          setAvatarOpen(false);
        } else if (roadmapOpen) {
          setRoadmapOpen(false);
        } else if (transportOpen) {
          setTransportOpen(false);
        } else if (libretaOpen) {
          setLibretaOpen(false);
        } else if (communityOpen) {
          setCommunityOpen(false);
        } else if (interiorContext) {
          setInteriorContext(null);
        } else if (placePoi) {
          setPlacePoi(null);
        } else if (debugOpen) {
          setDebugOpen(false);
        } else if (screenModeRef.current === 'playing') {
          syncMode('paused');
        } else if (screenModeRef.current === 'paused') {
          syncMode('playing');
        }
        return;
      }
      if (screenModeRef.current !== 'playing' || isTyping) return;

      if (e.code === 'Tab') {
        e.preventDefault();
        setMenuOpen((prev) => !prev);
        return;
      }
      if (e.code === 'KeyP') {
        setPhoneOpen((prev) => !prev);
        return;
      }
      keysRef.current.add(e.code);
      if (e.code === 'KeyE' || e.code === 'Space') {
        runtimeRef.current?.performAction();
      } else if (e.code === 'KeyL') {
        const rt = runtimeRef.current;
        if (!rt) return;
        rt.state.settings.lamp_enabled = !rt.state.settings.lamp_enabled;
        audioEngine.playUiClick();
        showToast(rt.state.settings.lamp_enabled ? 'Lámpara encendida.' : 'Lámpara apagada.', 'info');
      } else if (e.code === 'KeyB') {
        setBuildOpen((prev) => !prev);
      } else if (e.code === 'KeyM') {
        setMapOpen((prev) => !prev);
      } else if (e.code === 'KeyV') {
        setLifeOpen((prev) => !prev);
      } else if (e.code === 'KeyR') {
        setRevolicoOpen((prev) => !prev);
      } else if (e.code === 'KeyJ') {
        setJobsOpen((prev) => !prev);
      } else if (e.code === 'KeyC') {
        setAvatarOpen((prev) => !prev);
      } else if (e.code === 'KeyH') {
        setRoadmapOpen((prev) => !prev);
      } else if (e.code === 'KeyT') {
        setTransportOpen((prev) => !prev);
      } else if (e.code === 'KeyK') {
        setLibretaOpen((prev) => !prev);
      } else if (e.code === 'KeyN') {
        setCommunityOpen((prev) => !prev);
      } else if (e.code === 'KeyI') {
        const rt = runtimeRef.current;
        if (rt && rt.state.build_plot.current_phase < 2) {
          showToast('Aún no tienes casa propia. Construye hasta la Fase 2 en tu Solar (tecla B).', 'warn');
          return;
        }
        setInteriorContext((prev) =>
          prev ? null : { id: 'own', title: 'Tu Vivienda', subtitle: 'Solar #01 · Centro del Reparto', isOwn: true }
        );
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    settingsOpen,
    phoneOpen,
    menuOpen,
    buildOpen,
    mapOpen,
    lifeOpen,
    revolicoOpen,
    jobsOpen,
    avatarOpen,
    roadmapOpen,
    transportOpen,
    libretaOpen,
    communityOpen,
    interiorContext,
    placePoi,
    debugOpen,
    showToast,
    syncMode,
  ]);

  const [identityOpen, setIdentityOpen] = useState(false);
  const [examOpen, setExamOpen] = useState(false);
  const [romanceOpen, setRomanceOpen] = useState(false);
  const [businessOpen, setBusinessOpen] = useState(false);
  const [homeOpen, setHomeOpen] = useState(false);

  const handleStart = () => {
    if (!expansionRef.current.identity) {
      setIdentityOpen(true);
      return;
    }
    audioEngine.unlock();
    audioEngine.playUiClick();
    syncMode('playing');
  };

  const handleCreateIdentity = (identity: Identity) => {
    const rt = runtimeRef.current;
    if (!rt) return;
    expansionRef.current.identity = identity;
    rt.state.life.province_id = identity.provinceId as typeof rt.state.life.province_id;
    rt.world.applyProvinceArchitecture(rt.state.life.province_id);
    rt.blackoutCtrl.applyImmediate(rt.state);
    persistGame(rt.state);
    setIdentityOpen(false);
    handleStart();
  };

  const handleRomance = (action: RomanceAction, id: FriendId) => {
    const rt = runtimeRef.current;
    if (!rt) return;
    const ex = expansionRef.current;
    const s = rt.state;
    const trust = ex.relationships[id] ?? 0;
    const cost = action === 'regalo' ? 80 : action === 'cita' ? 150 : 0;
    if (s.player.money_cup < cost) return;
    s.player.money_cup -= cost;
    let gain = 0;
    if (action === 'charlar') {
      if (ex.lastChatDay[id] === s.life.day) return;
      ex.lastChatDay[id] = s.life.day;
      gain = 6;
      showToast('Buena conversación (+6 confianza).', 'success');
    } else if (action === 'regalo') {
      gain = 8;
      showToast('Le encantó el regalo (+8 confianza).', 'success');
    } else if (action === 'cita') {
      gain = 14;
      ex.extraNeeds.fun = Math.min(100, ex.extraNeeds.fun + 25);
      ex.extraNeeds.social = Math.min(100, ex.extraNeeds.social + 25);
      showToast('Tremenda cita: helado y película (+14 confianza).', 'success');
    } else if (action === 'declarar') {
      if (ex.partner || trust < DECLARE_MIN) return;
      ex.partner = id;
      s.life.needs.mood = 100;
      showToast('¡Dijo que sí! Ya tienes pareja.', 'success');
    } else {
      ex.partner = null;
      gain = -30;
      s.life.needs.mood = Math.max(0, s.life.needs.mood - 25);
      showToast('Terminaron la relación.', 'warn');
    }
    ex.relationships[id] = Math.max(0, Math.min(100, trust + gain));
    persistGame(s);
    forceUiTick((n) => n + 1);
  };

  const syncInventory = () => {
    const rt = runtimeRef.current;
    if (!rt) return;
    rt.applyLoadedState(rt.state); // refresca casa, carretilla, vehículo y EcoFlow
    persistGame(rt.state);
    forceUiTick((n) => n + 1);
  };

  // Compradores de Revolico: cobra las ventas cuyo tiempo ya llegó
  useEffect(() => {
    const timer = window.setInterval(() => {
      const rt = runtimeRef.current;
      const ex = expansionRef.current;
      if (!rt || screenModeRef.current !== 'playing') return;
      const due = ex.sales.filter((v) => v.sellAt <= Date.now());
      if (due.length === 0) return;
      ex.sales = ex.sales.filter((v) => !due.includes(v));
      const total = due.reduce((sum, v) => sum + v.priceCup, 0);
      rt.state.player.money_cup += total;
      persistGame(rt.state);
      audioEngine.playSale(true);
      showToast(`Revolico: vendiste ${due.map((v) => v.label).join(', ')} (+${total} CUP).`, 'success');
      forceUiTick((n) => n + 1);
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  // Clientes de tus negocios, solo mientras juegas
  useEffect(() => {
    const timer = window.setInterval(() => {
      const rt = runtimeRef.current;
      if (!rt || screenModeRef.current !== 'playing') return;
      const mult = getProvinceById(rt.state.life.province_id).salesMult;
      const total = runBusinesses(expansionRef.current, mult);
      if (total === 0) return;
      rt.state.player.money_cup += total;
      persistGame(rt.state);
      showToast(`Tus negocios vendieron: +${total} CUP.`, 'success');
      forceUiTick((n) => n + 1);
    }, BUSINESS_TICK_MS);
    return () => window.clearInterval(timer);
  }, []);

  // Audiencia de tus publicaciones: crece poco a poco
  useEffect(() => {
    const timer = window.setInterval(() => {
      const rt = runtimeRef.current;
      const ex = expansionRef.current;
      if (!rt || screenModeRef.current !== 'playing') return;
      const { follows, subs } = collectAudience(ex.pubs);
      if (follows === 0 && subs === 0) return;
      rt.state.rp.followers += follows;
      ex.subscribers += subs;
      rt.state.player.money_cup += subs * SUB_INCOME_CUP;
      persistGame(rt.state);
      if (subs > 0) showToast(`Nuevos suscriptores: ${subs} (+${subs * SUB_INCOME_CUP} CUP)`, 'success');
      forceUiTick((n) => n + 1);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const handleResetFromZero = (enterGame = true) => {
    const rt = runtimeRef.current;
    if (!rt) return;
    expansionRef.current = resetExpansionState();
    phoneRef.current = resetPhoneState();
    wantedLevelRef.current = 0;
    circuladoRef.current = false;
    recognitionRef.current = 0;
    evadeTimerRef.current = 0;
    jailSecRef.current = 0;
    heistStreakRef.current = 0;
    heistChainSecRef.current = 0;
    poiCooldownsRef.current.clear();
    const fresh = saveSystem.resetToDefault();
    rt.applyLoadedState(fresh);
    rt.world.player.root.position.set(-0.6, 0, 1.6);
    setInteriorContext(null);
    setPlacePoi(null);
    setMenuOpen(false);
    setPhoneOpen(false);
    setHud((prev) => ({
      ...prev,
      moneyCup: 0,
      stock: 0,
      totalSales: 0,
      ownsCart: false,
      currentPhase: 0,
      solarActive: false,
      day: 1,
      usdBalance: 0,
      wantedLevel: 0,
      circulado: false,
      recognitionPct: 0,
      jailSec: 0,
      heistStreak: 0,
      heistChainSec: 0,
      activeDeliveryLabel: null,
      vehicleLabel: 'A pie',
    }));
    showToast('Partida nueva desde cero: 0 CUP, sin casa y sin negocio.', 'info');
    if (enterGame) {
      // A new game starts by creating the character
      syncMode('title');
      setIdentityOpen(true);
    }
    forceUiTick((n) => n + 1);
  };

  const handleOpenOwnInterior = () => {
    const rt = runtimeRef.current;
    if (rt && rt.state.build_plot.current_phase < 2) {
      showToast('Aún no tienes casa propia. Construye hasta la Fase 2 en tu Solar.', 'warn');
      return;
    }
    setInteriorContext({
      id: 'own',
      title: 'Tu Vivienda',
      subtitle: 'Solar #01 · Centro del Reparto',
      isOwn: true,
    });
  };

  const handleUpdateUserSettings = (patch: Partial<UserGameSettings>) => {
    setUserSettings((prev) => {
      const next = { ...prev, ...patch };
      saveUserSettings(next);
      audioEngine.setMasterVolume(next.masterVolume);
      audioEngine.setAmbienceVolume(next.ambienceVolume);
      audioEngine.setSfxVolume(next.sfxVolume);
      if (patch.lowPowerMode !== undefined && runtimeRef.current) {
        const isSw = detectSoftwareGl();
        runtimeRef.current.renderer.setPixelRatio(
          isSw || next.lowPowerMode ? 1 : Math.min(window.devicePixelRatio || 1, 1.75)
        );
      }
      return next;
    });
  };

  const handleChangeZoom = (nextZoom: number) => {
    const clamped = Math.max(16, Math.min(58, nextZoom));
    const delta = clamped - frustumZoomRef.current;
    runtimeRef.current?.adjustZoom(delta);
    forceUiTick((n) => n + 1);
  };

  const handleToggleLamp = () => {
    const rt = runtimeRef.current;
    if (!rt) return;
    audioEngine.unlock();
    audioEngine.playUiClick();
    rt.state.settings.lamp_enabled = !rt.state.settings.lamp_enabled;
    saveSystem.markDirty();
    setHud((prev) => ({ ...prev, lampEnabled: rt.state.settings.lamp_enabled }));
  };

  const handleToggleMute = () => {
    const rt = runtimeRef.current;
    if (!rt) return;
    audioEngine.unlock();
    const nextMuted = !rt.state.settings.muted;
    rt.state.settings.muted = nextMuted;
    audioEngine.setMuted(nextMuted);
    saveSystem.saveAtomic(rt.state, false);
    setHud((prev) => ({ ...prev, muted: nextMuted }));
  };

  const handleBuyNextPhase = () => {
    const rt = runtimeRef.current;
    if (!rt) return;
    audioEngine.unlock();
    rt.buildSystem.purchaseNextPhase(rt.state);
    if (rt.state.build_plot.current_phase >= 2) {
      rt.state.rp.housing_mode = 'propio';
    }
    setSavePhases(rt.state.build_plot.phases.map((p) => ({ ...p })));
  };

  const hasSavedProgress =
    hud.moneyCup > 0 ||
    hud.totalSales > 0 ||
    hud.currentPhase > 0 ||
    hud.ownsCart ||
    hud.day > 1;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#1e1b18]">
      {/* Isolated WebGL canvas host */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e1b18]/95 p-6 text-center text-[#f6efe2]">
          <div>
            <p className="text-lg font-bold">Contexto gráfico WebGL perdido</p>
            <p className="mt-1 text-sm text-[#d8cbb4]">Recarga la página para restaurar el barrio 3D.</p>
          </div>
        </div>
      )}

      {screenMode === 'title' && (
        <TitleScreen
          onContinue={handleStart}
          onOpenIdCard={expansionRef.current.identity ? () => setIdentityOpen(true) : undefined}
          onNewGame={() => handleResetFromZero(true)}
          onOpenSettings={() => {
            audioEngine.unlock();
            audioEngine.playUiClick();
            setSettingsOpen(true);
          }}
          onOpenRoadmap={() => {
            audioEngine.unlock();
            audioEngine.playUiClick();
            setRoadmapOpen(true);
          }}
          hasSavedProgress={hasSavedProgress}
          savedMoneyCup={hud.moneyCup}
          savedPhase={hud.currentPhase}
          savedDay={hud.day}
          savedOwnsCart={hud.ownsCart}
        />
      )}

      {examOpen && runtimeRef.current && (
        <DrivingExamModal
          moneyCup={runtimeRef.current.state.player.money_cup}
          onClose={() => setExamOpen(false)}
          onFinish={(passed) => {
            const rt = runtimeRef.current;
            if (!rt || rt.state.player.money_cup < LICENSE_FEE_CUP) return;
            rt.state.player.money_cup -= LICENSE_FEE_CUP;
            expansionRef.current.drivingLicense = passed;
            persistGame(rt.state);
            setExamOpen(false);
            showToast(
              passed ? '¡Aprobado! Ya tienes licencia de conducción.' : 'Suspendido. Puedes volver a intentarlo.',
              passed ? 'success' : 'error'
            );
            forceUiTick((n) => n + 1);
          }}
        />
      )}

      {romanceOpen && runtimeRef.current && (
        <RomanceModal
          expansion={expansionRef.current}
          day={runtimeRef.current.state.life.day}
          moneyCup={runtimeRef.current.state.player.money_cup}
          onAction={handleRomance}
          onClose={() => setRomanceOpen(false)}
        />
      )}

      {businessOpen && runtimeRef.current && (
        <BusinessModal
          expansion={expansionRef.current}
          moneyCup={runtimeRef.current.state.player.money_cup}
          onClose={() => setBusinessOpen(false)}
          onChange={(localeId, business, costCup) => {
            const rt = runtimeRef.current;
            if (!rt || rt.state.player.money_cup < costCup) return;
            rt.state.player.money_cup -= costCup;
            expansionRef.current.businesses = { ...expansionRef.current.businesses, [localeId]: business };
            persistGame(rt.state);
            forceUiTick((n) => n + 1);
          }}
        />
      )}

      {homeOpen && runtimeRef.current && (
        <HomeDesignerModal
          expansion={expansionRef.current}
          moneyCup={runtimeRef.current.state.player.money_cup}
          onClose={() => setHomeOpen(false)}
          onChange={(plotId, cells, costCup) => {
            const rt = runtimeRef.current;
            if (!rt || rt.state.player.money_cup < costCup) return;
            rt.state.player.money_cup -= costCup;
            expansionRef.current.homes = { ...expansionRef.current.homes, [plotId]: cells };
            persistGame(rt.state);
            forceUiTick((n) => n + 1);
          }}
        />
      )}

      {identityOpen && (
        <IdentityModal
          identity={expansionRef.current.identity}
          drivingLicense={expansionRef.current.drivingLicense}
          onCreate={handleCreateIdentity}
          onClose={() => setIdentityOpen(false)}
        />
      )}

      {screenMode === 'playing' && (
        <Hud
          snapshot={hud}
          popups={popups}
          toast={toast}
          showMinimap={userSettings.showMinimap}
          showControlsHint={userSettings.showControlsHint}
          onMove={(vec) => {
            joystickRef.current = vec;
          }}
          onAction={() => runtimeRef.current?.performAction()}
          onBubbleServe={() => runtimeRef.current?.serveCustomer()}
          onToggleLamp={handleToggleLamp}
          onOpenPhone={() => {
            audioEngine.unlock();
            audioEngine.playUiClick();
            setPhoneOpen(true);
          }}
          onOpenMenu={() => {
            audioEngine.unlock();
            audioEngine.playUiClick();
            setMenuOpen(true);
          }}
          onOpenSettings={() => {
            audioEngine.unlock();
            audioEngine.playUiClick();
            setSettingsOpen(true);
          }}
          onOpenMap={() => {
            audioEngine.unlock();
            audioEngine.playUiClick();
            setMapOpen(true);
          }}
          onOpenLife={() => {
            audioEngine.unlock();
            audioEngine.playUiClick();
            setLifeOpen(true);
          }}
          onFastTravel={(poi) => runtimeRef.current?.fastTravelTo(poi)}
          onPause={() => {
            audioEngine.playUiClick();
            syncMode('paused');
          }}
        />
      )}

      <GameMenuDrawer
        open={screenMode === 'playing' && menuOpen}
        moneyCup={hud.moneyCup}
        ownsCart={hud.ownsCart}
        currentPhase={hud.currentPhase}
        districtName={hud.districtName}
        day={hud.day}
        onClose={() => setMenuOpen(false)}
        onOpenPhone={() => {
          audioEngine.unlock();
          audioEngine.playUiClick();
          setPhoneOpen(true);
        }}
        onOpenLife={() => {
          audioEngine.unlock();
          audioEngine.playUiClick();
          setLifeOpen(true);
        }}
        onOpenInterior={() => {
          audioEngine.unlock();
          audioEngine.playUiClick();
          handleOpenOwnInterior();
        }}
        onOpenBuild={() => {
          audioEngine.unlock();
          audioEngine.playUiClick();
          setBuildOpen(true);
        }}
        onOpenAvatar={() => {
          audioEngine.unlock();
          audioEngine.playUiClick();
          setAvatarOpen(true);
        }}
        onOpenMap={() => {
          audioEngine.unlock();
          audioEngine.playUiClick();
          setMapOpen(true);
        }}
        onOpenRevolico={() => {
          audioEngine.unlock();
          audioEngine.playUiClick();
          setRevolicoOpen(true);
        }}
        onOpenLibreta={() => {
          audioEngine.unlock();
          audioEngine.playUiClick();
          setLibretaOpen(true);
        }}
        onOpenJobs={() => {
          audioEngine.unlock();
          audioEngine.playUiClick();
          setJobsOpen(true);
        }}
        onOpenTransport={() => {
          audioEngine.unlock();
          audioEngine.playUiClick();
          setTransportOpen(true);
        }}
        onOpenCommunity={() => {
          audioEngine.unlock();
          audioEngine.playUiClick();
          setCommunityOpen(true);
        }}
        onOpenRoadmap={() => {
          audioEngine.unlock();
          audioEngine.playUiClick();
          setRoadmapOpen(true);
        }}
        onOpenSettings={() => {
          audioEngine.unlock();
          audioEngine.playUiClick();
          setSettingsOpen(true);
        }}
        onSaveNow={() => {
          if (runtimeRef.current) persistGame(runtimeRef.current.state, true);
        }}
        onPause={() => syncMode('paused')}
      />

      <SettingsModal
        open={settingsOpen}
        muted={hud.muted}
        radioStation={expansionRef.current.radioStation}
        zoom={frustumZoomRef.current}
        settings={userSettings}
        onClose={() => setSettingsOpen(false)}
        onToggleMute={handleToggleMute}
        onChangeRadio={(station) => {
          audioEngine.unlock();
          expansionRef.current.radioStation = station;
          audioEngine.setRadioStation(station);
          saveExpansionState(expansionRef.current);
          forceUiTick((n) => n + 1);
        }}
        onUpdateSettings={handleUpdateUserSettings}
        onChangeZoom={handleChangeZoom}
        onSaveNow={() => {
          if (runtimeRef.current) persistGame(runtimeRef.current.state, true);
        }}
        onOpenDebug={() => setDebugOpen(true)}
        onResetFromZero={() => handleResetFromZero(screenMode === 'playing')}
      />

      <InntelefonoModal
        transfer={{
          myId: expansionRef.current.identity?.id ?? '—',
          moneyCup: runtimeRef.current?.state.player.money_cup ?? 0,
          history: expansionRef.current.transfers,
          onSend: (to, amount) => {
            const rt = runtimeRef.current;
            const ex = expansionRef.current;
            if (!rt || !Number.isInteger(amount) || amount < 1 || amount > rt.state.player.money_cup) return;
            const day = rt.state.life.day;
            const friend = to.toLowerCase().replace('í', 'i') as FriendId;
            // La confianza solo sube con el primer envío del día a cada amigo
            const first = !ex.transfers.some((t) => t.to === to && t.day === day && t.amount >= 50);
            if (first && amount >= 50) ex.relationships[friend] = Math.min(100, (ex.relationships[friend] ?? 0) + 3);
            rt.state.player.money_cup -= amount;
            ex.transfers = [{ to, amount, day }, ...ex.transfers].slice(0, 15);
            persistGame(rt.state);
            showToast(`Enviaste ${amount} CUP a ${to}.`, 'success');
            forceUiTick((n) => n + 1);
          },
        }}
        channel={{
          feed: {
            day: runtimeRef.current?.state.life.day ?? 1,
            subscribedTo: expansionRef.current.subscribedTo,
            memory: expansionRef.current.videoMemory,
            onWatch: (key) => {
              const rt = runtimeRef.current;
              const ex = expansionRef.current;
              if (!rt || ex.videoMemory[key]?.seen) return;
              ex.videoMemory = { ...ex.videoMemory, [key]: { ...ex.videoMemory[key], seen: true } };
              ex.extraNeeds.fun = Math.min(100, ex.extraNeeds.fun + 5);
              persistGame(rt.state);
              forceUiTick((n) => n + 1);
            },
            onLike: (key) => {
              const rt = runtimeRef.current;
              const ex = expansionRef.current;
              if (!rt) return;
              ex.videoMemory = { ...ex.videoMemory, [key]: { ...ex.videoMemory[key], liked: !ex.videoMemory[key]?.liked } };
              persistGame(rt.state);
              forceUiTick((n) => n + 1);
            },
            onComment: (key, text) => {
              const rt = runtimeRef.current;
              const ex = expansionRef.current;
              if (!rt) return;
              const comments = [...(ex.videoMemory[key]?.comments ?? []), text].slice(-5);
              ex.videoMemory = { ...ex.videoMemory, [key]: { ...ex.videoMemory[key], comments } };
              persistGame(rt.state);
              forceUiTick((n) => n + 1);
            },
          },
          pubs: expansionRef.current.pubs,
          followers: runtimeRef.current?.state.rp.followers ?? 0,
          subscribers: expansionRef.current.subscribers,
          following: expansionRef.current.following,
          subscribedTo: expansionRef.current.subscribedTo,
          onPublish: (kind, title) => {
            const rt = runtimeRef.current;
            const ex = expansionRef.current;
            if (!rt || (ex.pubs[0] && Date.now() - ex.pubs[0].createdAt < PUB_COOLDOWN_MS)) return;
            ex.pubs = [createPublication(kind, title, rt.state.rp.followers), ...ex.pubs].slice(0, 10);
            persistGame(rt.state);
            forceUiTick((n) => n + 1);
          },
          onFollow: (name) => {
            const rt = runtimeRef.current;
            const ex = expansionRef.current;
            if (!rt) return;
            ex.following = ex.following.includes(name) ? ex.following.filter((n) => n !== name) : [...ex.following, name];
            persistGame(rt.state);
            forceUiTick((n) => n + 1);
          },
          onSubscribe: (name) => {
            const rt = runtimeRef.current;
            const ex = expansionRef.current;
            if (!rt || ex.subscribedTo.includes(name)) return;
            if (rt.state.player.money_cup < 30) {
              showToast('No te alcanza para suscribirte (30 CUP).', 'warn');
              return;
            }
            rt.state.player.money_cup -= 30;
            ex.subscribedTo = [...ex.subscribedTo, name];
            persistGame(rt.state);
            forceUiTick((n) => n + 1);
          },
        }}
        onCallFriend={(friendId) => {
          const rt = runtimeRef.current;
          if (!rt) return;
          const ex = expansionRef.current;
          const today = rt.state.life.day;
          if (ex.lastChatDay[friendId] === today) return;
          if (rt.state.player.money_cup < 10) {
            showToast('No tienes saldo para llamar (10 CUP).', 'warn');
            return;
          }
          rt.state.player.money_cup -= 10;
          ex.lastChatDay[friendId] = today;
          ex.relationships[friendId] = Math.min(100, (ex.relationships[friendId] ?? 0) + 6);
          persistGame(rt.state);
          showToast('Buena llamada (+6 confianza).', 'success');
          forceUiTick((n) => n + 1);
        }}
        market={{
          items: runtimeRef.current ? getSellables(runtimeRef.current.state, expansionRef.current) : [],
          sales: expansionRef.current.sales,
          onSell: (itemId, priceCup) => {
            const rt = runtimeRef.current;
            if (!rt) return;
            const ex = expansionRef.current;
            const item = getSellables(rt.state, ex).find((i) => i.itemId === itemId);
            if (!item) return;
            const backup = takeItem(rt.state, ex, itemId);
            ex.sales = [
              ...ex.sales,
              { id: `v_${Date.now()}`, itemId, label: item.label, priceCup, sellAt: Date.now() + saleDelayMs(priceCup, item.valueCup), backup },
            ];
            syncInventory();
            showToast(`Publicado: ${item.label} por ${priceCup} CUP.`, 'success');
          },
          onCancel: (saleId) => {
            const rt = runtimeRef.current;
            const ex = expansionRef.current;
            const sale = ex.sales.find((v) => v.id === saleId);
            if (!rt || !sale) return;
            if (!returnItem(rt.state, ex, sale)) {
              showToast('Ya tienes otro igual: no puedes retirar este anuncio.', 'warn');
              return;
            }
            ex.sales = ex.sales.filter((v) => v.id !== saleId);
            syncInventory();
          },
        }}
        open={screenMode === 'playing' && phoneOpen}
        playerName={runtimeRef.current?.state.rp.player_name ?? 'Vecino'}
        districtName={hud.districtName}
        provinceName={hud.provinceName}
        day={hud.day}
        moneyCup={hud.moneyCup}
        usdBalance={hud.usdBalance}
        followers={runtimeRef.current?.state.rp.followers ?? 0}
        isBlackout={hud.isBlackout}
        wantedLevel={hud.wantedLevel}
        circulado={hud.circulado}
        batteryPct={Math.round((hud.lampBattery / Math.max(1, hud.lampMaxBattery)) * 100)}
        currentPhase={hud.currentPhase}
        revolicoCount={runtimeRef.current?.state.rp.my_listings.length ?? 0}
        expansion={expansionRef.current}
        phone={phoneRef.current}
        onClose={() => setPhoneOpen(false)}
        onCapturePhoto={(f, m) => runtimeRef.current?.capturePhoto(f, m) ?? null}
        onSavePhoto={(photo: PhonePhoto, publish: boolean) => {
          const rt = runtimeRef.current;
          if (!rt) return;
          phoneRef.current.photos = [photo, ...phoneRef.current.photos].slice(0, 6);
          if (publish) {
            const pName = rt.state.rp.player_name || 'Vecino';
            phoneRef.current.posts = [
              {
                id: `post_${Date.now()}`,
                author: pName,
                handle: `@${pName.toLowerCase().replace(/\s+/g, '_')}`,
                isMine: true,
                district: hud.districtName,
                text: photo.caption,
                photoDataUrl: photo.dataUrl,
                photoFilter: photo.filter,
                likes: 4 + Math.floor(Math.random() * 8),
                likedByMe: false,
                comments: [],
                timeLabel: 'Ahora',
              },
              ...phoneRef.current.posts,
            ].slice(0, 25);
            const segGain = 8 + Math.floor(getSkillLevel(expansionRef.current.skills.carisma) * 2);
            rt.state.rp.followers += segGain;
            expansionRef.current.skills.carisma = Math.min(1000, expansionRef.current.skills.carisma + 18);
            expansionRef.current.extraNeeds.fun = Math.min(100, expansionRef.current.extraNeeds.fun + 10);
            rt.state.life.needs.mood = Math.min(100, rt.state.life.needs.mood + 10);
            saveExpansionState(expansionRef.current);
            saveSystem.saveAtomic(rt.state, false);
            audioEngine.playSale(false);
            showToast(`Selfie publicada en El Muro: +${segGain} seguidores.`, 'success');
          } else {
            audioEngine.playUiClick();
            showToast('Foto guardada en la galería del Innteléfono.', 'info');
          }
          savePhoneState(phoneRef.current);
          forceUiTick((n) => n + 1);
        }}
        onDeletePhoto={(photoId) => {
          phoneRef.current.photos = phoneRef.current.photos.filter((p) => p.id !== photoId);
          savePhoneState(phoneRef.current);
          audioEngine.playUiClick();
          forceUiTick((n) => n + 1);
        }}
        onPublishTextPost={(text) => {
          const rt = runtimeRef.current;
          if (!rt) return;
          const pName = rt.state.rp.player_name || 'Vecino';
          phoneRef.current.posts = [
            {
              id: `post_${Date.now()}`,
              author: pName,
              handle: `@${pName.toLowerCase().replace(/\s+/g, '_')}`,
              isMine: true,
              district: hud.districtName,
              text,
              likes: 2 + Math.floor(Math.random() * 5),
              likedByMe: false,
              comments: [],
              timeLabel: 'Ahora',
            },
            ...phoneRef.current.posts,
          ].slice(0, 25);
          rt.state.rp.followers += 4;
          expansionRef.current.skills.carisma = Math.min(1000, expansionRef.current.skills.carisma + 8);
          savePhoneState(phoneRef.current);
          saveExpansionState(expansionRef.current);
          saveSystem.saveAtomic(rt.state, false);
          audioEngine.playUiClick();
          showToast('Publicado en El Muro (+4 seguidores).', 'success');
          forceUiTick((n) => n + 1);
        }}
        onToggleLikePost={(postId) => {
          const target = phoneRef.current.posts.find((p) => p.id === postId);
          if (!target) return;
          target.likedByMe = !target.likedByMe;
          target.likes = Math.max(0, target.likes + (target.likedByMe ? 1 : -1));
          if (target.likedByMe) phoneRef.current.totalLikesEarned += 1;
          savePhoneState(phoneRef.current);
          audioEngine.playUiClick();
          forceUiTick((n) => n + 1);
        }}
        onCommentPost={(postId, text) => {
          const rt = runtimeRef.current;
          const target = phoneRef.current.posts.find((p) => p.id === postId);
          if (!rt || !target) return;
          target.comments.push({ author: rt.state.rp.player_name || 'Vecino', text });
          expansionRef.current.extraNeeds.social = Math.min(100, expansionRef.current.extraNeeds.social + 6);
          savePhoneState(phoneRef.current);
          saveExpansionState(expansionRef.current);
          audioEngine.playUiClick();
          forceUiTick((n) => n + 1);
        }}
        onFinishStream={(topicLabel, viewers, durationSec, rewardCup, followersGain) => {
          const rt = runtimeRef.current;
          if (!rt) return;
          rt.state.player.money_cup += rewardCup;
          rt.state.rp.followers += followersGain;
          expansionRef.current.skills.carisma = Math.min(1000, expansionRef.current.skills.carisma + 24);
          expansionRef.current.extraNeeds.social = Math.min(100, expansionRef.current.extraNeeds.social + 18);
          expansionRef.current.extraNeeds.fun = Math.min(100, expansionRef.current.extraNeeds.fun + 16);
          phoneRef.current.totalStreams += 1;
          const pName = rt.state.rp.player_name || 'Vecino';
          phoneRef.current.posts = [
            {
              id: `stream_${Date.now()}`,
              author: pName,
              handle: `@${pName.toLowerCase().replace(/\s+/g, '_')}`,
              isMine: true,
              district: hud.districtName,
              text: `Directo terminado: "${topicLabel}" (${viewers} viendo · ${durationSec}s). ¡Gracias por las propinas!`,
              likes: Math.max(6, Math.round(viewers * 0.6)),
              likedByMe: false,
              comments: [{ author: 'Dayana', text: 'Estuvo bueno el directo.' }],
              timeLabel: 'Ahora',
            },
            ...phoneRef.current.posts,
          ].slice(0, 25);
          savePhoneState(phoneRef.current);
          saveExpansionState(expansionRef.current);
          saveSystem.saveAtomic(rt.state, false);
          audioEngine.playSale(true);
          showToast(`¡Directo finalizado! +${rewardCup} CUP y +${followersGain} seguidores.`, 'success');
          forceUiTick((n) => n + 1);
        }}
        onSendFriendMessage={(friendId, text, giftCup) => {
          const rt = runtimeRef.current;
          if (!rt) return;
          if (giftCup > 0) {
            if (rt.state.player.money_cup < giftCup) {
              audioEngine.playError();
              showToast(`Necesitas ${giftCup} CUP para mandar la recarga.`, 'warn');
              return;
            }
            rt.state.player.money_cup -= giftCup;
          }
          const hhmm = `D${hud.day}`;
          const list = phoneRef.current.threads[friendId] ?? [];
          list.push({ id: `m_${Date.now()}`, fromMe: true, text, timeLabel: hhmm });
          const replies = [
            '¡Qué bueno saber de ti! Pasa cuando quieras.',
            'Dale, activo en el reparto. Cuídate de la PNR.',
            'Gracias asere, nos vemos ahorita.',
            '¡Mil gracias! Eso me resuelve el día.',
          ];
          list.push({
            id: `r_${Date.now() + 1}`,
            fromMe: false,
            text: giftCup > 0 ? replies[3] : replies[Math.floor(Math.random() * 3)],
            timeLabel: hhmm,
          });
          phoneRef.current.threads[friendId] = list.slice(-20);
          expansionRef.current.relationships[friendId] = Math.min(
            100,
            (expansionRef.current.relationships[friendId] ?? 0) + (giftCup > 0 ? 15 : 4)
          );
          expansionRef.current.extraNeeds.social = Math.min(100, expansionRef.current.extraNeeds.social + 8);
          savePhoneState(phoneRef.current);
          saveExpansionState(expansionRef.current);
          saveSystem.saveAtomic(rt.state, false);
          audioEngine.playUiClick();
          if (giftCup > 0) {
            showToast(`Recarga enviada (-${giftCup} CUP). +15 Confianza.`, 'success');
          }
          forceUiTick((n) => n + 1);
        }}
        onChangeRadio={(station) => {
          audioEngine.unlock();
          expansionRef.current.radioStation = station;
          audioEngine.setRadioStation(station);
          saveExpansionState(expansionRef.current);
          forceUiTick((n) => n + 1);
        }}
        onCycleBulletin={() => {
          expansionRef.current.radioIndex =
            (expansionRef.current.radioIndex + 1) % RADIO_BULLETINS.length;
          saveExpansionState(expansionRef.current);
          audioEngine.playUiClick();
          forceUiTick((n) => n + 1);
        }}
        onOpenExternalApp={(target) => {
          audioEngine.unlock();
          audioEngine.playUiClick();
          if (target === 'revolico') setRevolicoOpen(true);
          else if (target === 'map') setMapOpen(true);
          else if (target === 'jobs') setJobsOpen(true);
          else if (target === 'libreta') setLibretaOpen(true);
          else if (target === 'transport') setTransportOpen(true);
          else if (target === 'settings') setSettingsOpen(true);
          else if (target === 'avatar') setAvatarOpen(true);
          else if (target === 'build') setBuildOpen(true);
          else if (target === 'life') setLifeOpen(true);
        }}
      />

      {screenMode === 'paused' && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(15, 13, 11, 0.72)' }}
        >
          <div
            className="w-full max-w-xs rounded-xl p-6 text-center text-[#f7efe0]"
            style={{
              backgroundColor: '#24201c',
              border: '1px solid rgba(242, 224, 186, 0.28)',
            }}
          >
            <h2 className="font-[var(--font-display)] text-2xl font-bold text-[#f9f0de]">
              Pausa
            </h2>
            <p className="mt-1 font-mono text-xs tabular-nums text-[#d8cbb4]">
              {hud.moneyCup} CUP · {hud.ownsCart ? 'Con negocio' : 'Sin negocio'} · Fase {hud.currentPhase}/3
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => syncMode('playing')}
                className="min-h-[44px] w-full rounded-lg bg-[#e5ab47] text-sm font-bold text-[#1c1712] hover:bg-[#f0ba5a] cursor-pointer"
              >
                Reanudar
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="min-h-[42px] w-full rounded-lg bg-[#352f29] text-sm font-semibold text-[#f7efe0] hover:bg-[#443d35] cursor-pointer"
              >
                Opciones
              </button>
              <button
                type="button"
                onClick={() => {
                  if (runtimeRef.current) persistGame(runtimeRef.current.state, true);
                }}
                className="min-h-[42px] w-full rounded-lg bg-[#2f7261] text-sm font-semibold text-[#f7efe0] hover:bg-[#3a8a76] cursor-pointer"
              >
                Guardar ahora
              </button>
              <button
                type="button"
                onClick={() => syncMode('title')}
                className="min-h-[42px] w-full rounded-lg border border-[#f2e0ba]/25 text-sm font-semibold text-[#d8cbb4] hover:bg-white/5 cursor-pointer"
              >
                Menú principal
              </button>
            </div>
          </div>
        </div>
      )}

      <BuildModal
        open={buildOpen}
        moneyCup={hud.moneyCup}
        currentPhase={hud.currentPhase}
        phases={savePhases}
        ownedUpgrades={expansionRef.current.houseUpgrades}
        onClose={() => setBuildOpen(false)}
        onBuyNext={handleBuyNextPhase}
        onBuyUpgrade={(up) => {
          const rt = runtimeRef.current;
          if (!rt || expansionRef.current.houseUpgrades.includes(up.id)) return;
          if (rt.state.player.money_cup < up.costCup) return;
          rt.state.player.money_cup -= up.costCup;
          expansionRef.current.houseUpgrades.push(up.id);
          saveExpansionState(expansionRef.current);
          rt.state.life.needs.mood = Math.min(100, rt.state.life.needs.mood + 20);
          audioEngine.playBuild();
          saveSystem.saveAtomic(rt.state, false);
          showToast(`Instalado: ${up.name}.`, 'success');
          forceUiTick((n) => n + 1);
        }}
        onEnterHome={() => {
          audioEngine.playUiClick();
          setInteriorContext({
            id: 'own',
            title: 'Tu Vivienda',
            subtitle: 'Solar #01 · Centro del Reparto',
            isOwn: true,
          });
        }}
      />

      {runtimeRef.current && (
        <>
          <CubaMapModal
            open={mapOpen}
            currentProvinceId={runtimeRef.current.state.life.province_id}
            moneyCup={runtimeRef.current.state.player.money_cup}
            onClose={() => setMapOpen(false)}
            onTravel={(provinceId) => {
              const rt = runtimeRef.current;
              if (!rt) return;
              if (rt.lifeSystem.travelToProvince(rt.state, provinceId)) {
                rt.world.applyProvinceArchitecture(provinceId);
                rt.blackoutCtrl.applyImmediate(rt.state);
                setMapOpen(false);
                forceUiTick((n) => n + 1);
              }
            }}
          />

          <LifeModal
            open={lifeOpen}
            state={runtimeRef.current.state}
            expansion={expansionRef.current}
            onClose={() => setLifeOpen(false)}
            onEat={() => {
              runtimeRef.current?.lifeSystem.eatMeal(runtimeRef.current.state);
              forceUiTick((n) => n + 1);
            }}
            onDrink={() => {
              runtimeRef.current?.lifeSystem.drinkWater(runtimeRef.current.state);
              forceUiTick((n) => n + 1);
            }}
            onRest={() => {
              runtimeRef.current?.lifeSystem.restAtHome(runtimeRef.current.state);
              forceUiTick((n) => n + 1);
            }}
            onBuyLicense={() => {
              runtimeRef.current?.lifeSystem.buyLicense(runtimeRef.current.state);
              forceUiTick((n) => n + 1);
            }}
            onSelectRole={(role) => {
              runtimeRef.current?.lifeSystem.selectOrUnlockRole(runtimeRef.current.state, role);
              forceUiTick((n) => n + 1);
            }}
            onCupToUsd={() => {
              runtimeRef.current?.lifeSystem.exchangeCupToUsd(runtimeRef.current.state);
              forceUiTick((n) => n + 1);
            }}
            onUsdToCup={() => {
              runtimeRef.current?.lifeSystem.exchangeUsdToCup(runtimeRef.current.state);
              forceUiTick((n) => n + 1);
            }}
            onGiftFriend={(friendId: FriendId) => {
              const rt = runtimeRef.current;
              if (!rt || rt.state.player.money_cup < 25) return;
              rt.state.player.money_cup -= 25;
              const ex = expansionRef.current;
              ex.relationships[friendId] = Math.min(100, (ex.relationships[friendId] ?? 0) + 14);
              ex.extraNeeds.social = Math.min(100, ex.extraNeeds.social + 16);
              ex.skills.carisma = Math.min(1000, ex.skills.carisma + 12);
              rt.state.life.needs.mood = Math.min(100, rt.state.life.needs.mood + 10);
              saveExpansionState(ex);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playUiClick();
              showToast('Le regalaste un café (+14% amistad y +Social).', 'success');
              forceUiTick((n) => n + 1);
            }}
            onAttendBarrioEvent={() => {
              const rt = runtimeRef.current;
              if (!rt) return;
              const ex = expansionRef.current;
              if (ex.lastEventDay >= rt.state.life.day) return;
              const ev = BARRIO_EVENTS[ex.activeEventIndex % BARRIO_EVENTS.length];
              rt.state.player.money_cup += ev.rewardCup;
              rt.state.life.needs.mood = Math.min(100, rt.state.life.needs.mood + ev.moodGain);
              ex.extraNeeds.social = Math.min(100, ex.extraNeeds.social + ev.socialGain);
              ex.extraNeeds.fun = Math.min(100, ex.extraNeeds.fun + 24);
              ex.lastEventDay = rt.state.life.day;
              ex.activeEventIndex = (ex.activeEventIndex + 1) % BARRIO_EVENTS.length;
              saveExpansionState(ex);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playSale(true);
              showToast(`${ev.title}: +${ev.rewardCup} CUP, +Ánimo y +Social.`, 'success');
              forceUiTick((n) => n + 1);
            }}
            onStartDelivery={(deliveryId) => {
              const del = DELIVERY_ROUTES.find((d) => d.id === deliveryId);
              if (!del) return;
              expansionRef.current.activeDeliveryId = del.id;
              saveExpansionState(expansionRef.current);
              audioEngine.playUiClick();
              showToast(`Entrega activa: lleva el paquete a ${del.targetLabel} (+${del.rewardCup} CUP).`, 'info');
              forceUiTick((n) => n + 1);
            }}
            onBuyPlot={(plotId) => {
              const rt = runtimeRef.current;
              const plot = EXTRA_PLOTS.find((p) => p.id === plotId);
              if (!rt || !plot || expansionRef.current.ownedPlots.includes(plotId)) return;
              if (rt.state.player.money_cup < plot.buyCostCup) return;
              rt.state.player.money_cup -= plot.buyCostCup;
              expansionRef.current.ownedPlots.push(plotId);
              expansionRef.current.rentedPlots.push(plotId);
              saveExpansionState(expansionRef.current);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playBuild();
              showToast(`Compraste ${plot.name} (alquiler activo: +${plot.dailyRentCup} CUP/día).`, 'success');
              forceUiTick((n) => n + 1);
            }}
            onToggleRentPlot={(plotId) => {
              const ex = expansionRef.current;
              if (ex.rentedPlots.includes(plotId)) {
                ex.rentedPlots = ex.rentedPlots.filter((id) => id !== plotId);
              } else {
                ex.rentedPlots.push(plotId);
              }
              saveExpansionState(ex);
              audioEngine.playUiClick();
              forceUiTick((n) => n + 1);
            }}
            onCollectRents={() => {
              const rt = runtimeRef.current;
              if (!rt) return;
              const ex = expansionRef.current;
              if (ex.lastRentDay >= rt.state.life.day) return;
              const total = ex.ownedPlots
                .filter((id) => ex.rentedPlots.includes(id))
                .reduce((acc, id) => acc + (EXTRA_PLOTS.find((p) => p.id === id)?.dailyRentCup ?? 0), 0);
              if (total <= 0) return;
              rt.state.player.money_cup += total;
              ex.lastRentDay = rt.state.life.day;
              saveExpansionState(ex);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playSale(true);
              showToast(`Cobraste rentas del día: +${total} CUP.`, 'success');
              forceUiTick((n) => n + 1);
            }}
          />

          <CharacterEditorModal
            open={avatarOpen}
            playerName={runtimeRef.current.state.rp.player_name}
            avatar={runtimeRef.current.state.rp.avatar}
            onClose={() => setAvatarOpen(false)}
            onChangeName={(name) => {
              const rt = runtimeRef.current;
              if (!rt) return;
              rt.state.rp.player_name = name;
              saveSystem.saveAtomic(rt.state, false);
              forceUiTick((n) => n + 1);
            }}
            onChangeAvatar={(next) => {
              const rt = runtimeRef.current;
              if (!rt) return;
              rt.state.rp.avatar = next;
              rt.world.applyPlayerAppearance(next);
              saveSystem.saveAtomic(rt.state, false);
              forceUiTick((n) => n + 1);
            }}
          />

          <JobsFactionsModal
            grade={expansionRef.current.identity?.grade}
            totalXp={getTotalXp(expansionRef.current.careerXp, expansionRef.current.skills)}
            open={jobsOpen}
            state={runtimeRef.current.state}
            onClose={() => setJobsOpen(false)}
            onSelectFaction={(factionId) => {
              const rt = runtimeRef.current;
              if (!rt) return;
              rt.state.rp.faction_id = factionId;
              const f = RP_FACTIONS.find((x) => x.id === factionId);
              audioEngine.playUiClick();
              saveSystem.saveAtomic(rt.state, false);
              showToast(`Facción activa: ${f?.name ?? factionId}`, 'success');
              forceUiTick((n) => n + 1);
            }}
            onDoStateJob={(job) => {
              const rt = runtimeRef.current;
              if (!rt) return;
              const site = JOB_SITES.find((j) => j.jobId === job.id);
              const at = rt.world.player.root.position;
              if (site && Math.hypot(at.x - site.x, at.z - doorZ(site.z)) > JOB_SITE_RANGE) {
                setJobsOpen(false);
                showToast(`Tienes que ir a ${site.name} (míralo en el mapa).`, 'warn');
                return;
              }
              if (rt.state.life.needs.energy < job.energyCost) {
                audioEngine.playError();
                showToast('Sin energía suficiente. Descansa o come primero.', 'warn');
                return;
              }
              const ex = expansionRef.current;
              const level = getPlayerLevel(getTotalXp(ex.careerXp, ex.skills));
              const missing = jobRequirement(job.id, ex.identity?.grade, level);
              if (missing) {
                showToast(missing, 'warn');
                return;
              }
              ex.careerXp += job.energyCost * 2;
              const newLevel = getPlayerLevel(getTotalXp(ex.careerXp, ex.skills));
              const pay = jobPay(job.payCup, rt.state.life.province_id);
              rt.state.player.money_cup += pay;
              rt.state.life.needs.energy = Math.max(0, rt.state.life.needs.energy - job.energyCost);
              rt.state.life.needs.mood = Math.max(0, rt.state.life.needs.mood - job.moodCost);
              audioEngine.playSale(false);
              persistGame(rt.state);
              showToast(
                newLevel > level
                  ? `¡Subiste al nivel ${newLevel}! +${pay} CUP`
                  : `Turno estatal (${job.name}): +${pay} CUP · +${job.energyCost * 2} XP`,
                'success'
              );
              forceUiTick((n) => n + 1);
            }}
            onRecordClip={() => {
              const rt = runtimeRef.current;
              if (!rt) return;
              if (rt.state.life.needs.energy < 10) {
                audioEngine.playError();
                showToast('Necesitas al menos 10% de energía para grabar.', 'warn');
                return;
              }
              const bonus = rt.state.power.is_blackout ? 2 : 1;
              const infMult = rt.state.rp.faction_id === 'influencer' ? 1.6 : 1.0;
              const gainFollowers = Math.round((18 + Math.random() * 24) * bonus * infMult);
              const gainCup = Math.round((25 + Math.min(80, rt.state.rp.followers * 0.12)) * bonus * infMult);
              rt.state.rp.followers += gainFollowers;
              rt.state.player.money_cup += gainCup;
              rt.state.life.needs.energy = Math.max(0, rt.state.life.needs.energy - 10);
              rt.state.life.needs.mood = Math.min(100, rt.state.life.needs.mood + 12);
              audioEngine.playSale(bonus > 1);
              saveSystem.saveAtomic(rt.state, false);
              showToast(`Clip viral: +${gainFollowers} seguidores y +${gainCup} CUP`, 'success');
              forceUiTick((n) => n + 1);
            }}
            onCookWithCharcoal={() => {
              const rt = runtimeRef.current;
              if (!rt || rt.state.rp.charcoal_bags <= 0) return;
              rt.state.rp.charcoal_bags -= 1;
              rt.state.life.needs.hunger = Math.min(100, rt.state.life.needs.hunger + 45);
              rt.state.life.needs.mood = Math.min(100, rt.state.life.needs.mood + 15);
              audioEngine.playRestock();
              saveSystem.saveAtomic(rt.state, false);
              showToast('Cocinaste con carbón (+45 Hambre, +15 Ánimo).', 'success');
              forceUiTick((n) => n + 1);
            }}
          />

          <RevolicoModal
            open={revolicoOpen}
            moneyCup={runtimeRef.current.state.player.money_cup}
            provinceName={getProvinceById(runtimeRef.current.state.life.province_id).name}
            myListings={runtimeRef.current.state.rp.my_listings}
            onClose={() => setRevolicoOpen(false)}
            onBuyListing={(item) => {
              const rt = runtimeRef.current;
              if (!rt) return;
              if (rt.state.player.money_cup < item.priceCup) {
                audioEngine.playError();
                showToast('No te alcanza el CUP para esta compra.', 'warn');
                return;
              }
              rt.state.player.money_cup -= item.priceCup;
              if (item.kind === 'ecoflow') {
                rt.state.rp.ecoflow_owned = true;
                rt.world.setEcoflowVisible(true);
                showToast('EcoFlow instalada en tu carretilla: luz segura en apagones.', 'success');
              } else if (item.kind === 'solar_kit') {
                rt.state.rp.solar_kit_owned = true;
                showToast('Kit Solar comprado: batería recarga sola en apagones.', 'success');
              } else if (item.kind === 'charcoal') {
                rt.state.rp.charcoal_bags += 1;
                showToast('Compraste 1 saco de carbón vegetal.', 'success');
              } else if (item.kind === 'fuel') {
                rt.state.rp.fuel_level = Math.min(100, rt.state.rp.fuel_level + 35);
                showToast('Combustible cargado (+35%): la guagua anda más rápido.', 'success');
              } else if (item.kind === 'water_jug') {
                rt.state.life.needs.water = Math.min(100, rt.state.life.needs.water + 40);
                rt.state.life.tank_level = Math.min(100, rt.state.life.tank_level + 40);
                showToast('Bidón recibido (+40% Agua y tanque).', 'success');
              } else if (item.kind === 'food_combo') {
                rt.state.life.needs.hunger = Math.min(100, rt.state.life.needs.hunger + 55);
                rt.state.life.needs.mood = Math.min(100, rt.state.life.needs.mood + 18);
                showToast('Combo criollo disfrutado (+55% Hambre).', 'success');
              } else if (item.kind === 'cement_bag') {
                showToast('Material guardado para tu obra.', 'success');
              }
              audioEngine.playBuild();
              saveSystem.saveAtomic(rt.state, false);
              forceUiTick((n) => n + 1);
            }}
            onPublishListing={(title, kind, priceCup) => {
              const rt = runtimeRef.current;
              if (!rt) return;
              const provName = getProvinceById(rt.state.life.province_id).name;
              const id = `mine_${Date.now()}`;
              rt.state.rp.my_listings.unshift({ id, title, kind, priceCup, province: provName });
              audioEngine.playUiClick();
              saveSystem.saveAtomic(rt.state, false);
              showToast('Anuncio publicado en Revolico.', 'success');
              forceUiTick((n) => n + 1);
            }}
            onRemoveMyListing={(id) => {
              const rt = runtimeRef.current;
              if (!rt) return;
              rt.state.rp.my_listings = rt.state.rp.my_listings.filter((l) => l.id !== id);
              saveSystem.saveAtomic(rt.state, false);
              forceUiTick((n) => n + 1);
            }}
          />

          <RoadmapModal
            open={roadmapOpen}
            items={runtimeRef.current.state.roadmap}
            onClose={() => setRoadmapOpen(false)}
            onAddItem={(draft) => {
              const rt = runtimeRef.current;
              if (!rt) return;
              rt.state.roadmap.unshift({
                id: `custom_${Date.now()}`,
                title: draft.title,
                category: draft.category,
                priority: draft.priority,
                status: 'pendiente',
                phaseLabel: draft.phaseLabel,
                notes: draft.notes,
                isCustom: true,
                updatedAt: Math.floor(Date.now() / 1000),
              });
              audioEngine.playUiClick();
              saveSystem.saveAtomic(rt.state, false);
              showToast('Idea agregada a la Hoja de Ruta.', 'success');
              forceUiTick((n) => n + 1);
            }}
            onUpdateItem={(id, patch) => {
              const rt = runtimeRef.current;
              if (!rt) return;
              rt.state.roadmap = rt.state.roadmap.map((item) =>
                item.id === id
                  ? { ...item, ...patch, updatedAt: Math.floor(Date.now() / 1000) }
                  : item
              );
              audioEngine.playUiClick();
              saveSystem.saveAtomic(rt.state, false);
              if (patch.status) {
                showToast('Estado actualizado en la Hoja de Ruta.', 'info');
              } else if (patch.priority) {
                showToast('Prioridad actualizada.', 'info');
              } else {
                showToast('Idea actualizada.', 'success');
              }
              forceUiTick((n) => n + 1);
            }}
            onDeleteItem={(id) => {
              const rt = runtimeRef.current;
              if (!rt) return;
              rt.state.roadmap = rt.state.roadmap.filter((item) => item.id !== id);
              audioEngine.playUiClick();
              saveSystem.saveAtomic(rt.state, false);
              showToast('Idea eliminada de la Hoja de Ruta.', 'info');
              forceUiTick((n) => n + 1);
            }}
            onResetSeed={() => {
              const rt = runtimeRef.current;
              if (!rt) return;
              rt.state.roadmap = cloneDefaultRoadmap();
              audioEngine.playUiClick();
              saveSystem.saveAtomic(rt.state, false);
              showToast('Hoja de Ruta restaurada a la lista base.', 'success');
              forceUiTick((n) => n + 1);
            }}
            onNotify={showToast}
          />

          <TransportWeatherModal
            open={transportOpen}
            moneyCup={runtimeRef.current.state.player.money_cup}
            fuelLevel={runtimeRef.current.state.rp.fuel_level}
            lampBattery={runtimeRef.current.state.power.lamp_battery}
            expansion={expansionRef.current}
            onClose={() => setTransportOpen(false)}
            onSelectOrBuyVehicle={(vehId) => {
              const rt = runtimeRef.current;
              if (!rt) return;
              const def = VEHICLES.find((v) => v.id === vehId);
              if (!def) return;
              if (needsLicense(vehId) && !expansionRef.current.drivingLicense) {
                setTransportOpen(false);
                setExamOpen(true);
                return;
              }
              if (!expansionRef.current.ownedVehicles.includes(vehId)) {
                if (rt.state.player.money_cup < def.buyCostCup) return;
                rt.state.player.money_cup -= def.buyCostCup;
                expansionRef.current.ownedVehicles.push(vehId);
                audioEngine.playBuild();
                showToast(`Compraste: ${def.name} (${def.speed} m/s).`, 'success');
              } else {
                audioEngine.playUiClick();
                showToast(`Ahora te mueves en: ${def.name}.`, 'info');
              }
              expansionRef.current.activeVehicle = vehId;
              rt.world.setActiveVehicle(vehId);
              saveExpansionState(expansionRef.current);
              saveSystem.saveAtomic(rt.state, false);
              forceUiTick((n) => n + 1);
            }}
            onReinforceRoof={() => {
              const rt = runtimeRef.current;
              if (!rt || expansionRef.current.roofReinforced || rt.state.player.money_cup < 140) return;
              rt.state.player.money_cup -= 140;
              expansionRef.current.roofReinforced = true;
              saveExpansionState(expansionRef.current);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playBuild();
              showToast('Techo asegurado para temporada ciclónica.', 'success');
              forceUiTick((n) => n + 1);
            }}
            onFillWaterCyclone={() => {
              const rt = runtimeRef.current;
              if (!rt || expansionRef.current.waterStoredForCyclone || rt.state.player.money_cup < 60) return;
              rt.state.player.money_cup -= 60;
              expansionRef.current.waterStoredForCyclone = true;
              rt.state.life.tank_level = 100;
              rt.state.life.needs.water = 100;
              saveExpansionState(expansionRef.current);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playRestock();
              showToast('Bidones y tanque llenos para el ciclón.', 'success');
              forceUiTick((n) => n + 1);
            }}
            onCycleWeather={() => {
              const order: WeatherId[] = ['soleado', 'nublado', 'lluvia', 'ciclon'];
              const idx = order.indexOf(expansionRef.current.weatherId);
              const nextW = order[(idx + 1) % order.length];
              expansionRef.current.weatherId = nextW;
              weatherTimerRef.current = 0;
              saveExpansionState(expansionRef.current);
              audioEngine.playUiClick();
              showToast(`Clima: ${WEATHER_DEFS[nextW].label}.`, 'info');
              forceUiTick((n) => n + 1);
            }}
          />

          <LibretaModal
            open={libretaOpen}
            day={runtimeRef.current.state.life.day}
            moneyCup={runtimeRef.current.state.player.money_cup}
            expansion={expansionRef.current}
            onClose={() => setLibretaOpen(false)}
            onCompleteQueue={() => {
              const rt = runtimeRef.current;
              if (!rt) return;
              expansionRef.current.libretaQueueDoneDay = rt.state.life.day;
              saveExpansionState(expansionRef.current);
              audioEngine.playUiClick();
              showToast('¡Llegó tu turno en la bodega!', 'success');
              forceUiTick((n) => n + 1);
            }}
            onBuyLibretaItem={(item, resellNow) => {
              const rt = runtimeRef.current;
              if (!rt) return;
              const curDay = rt.state.life.day;
              if (expansionRef.current.libretaDay !== curDay) {
                expansionRef.current.libretaDay = curDay;
                expansionRef.current.libretaBought = {};
              }
              const bought = expansionRef.current.libretaBought[item.id] ?? 0;
              if (bought >= item.dailyLimit || rt.state.player.money_cup < item.subsidizedCup) return;
              rt.state.player.money_cup -= item.subsidizedCup;
              expansionRef.current.libretaBought[item.id] = bought + 1;
              if (resellNow) {
                rt.state.player.money_cup += item.resellCup;
                showToast(`Revendiste ${item.name}: +${item.resellCup - item.subsidizedCup} CUP.`, 'success');
              } else {
                rt.state.life.needs.hunger = Math.min(100, rt.state.life.needs.hunger + item.hungerGain);
                if (item.stockGain > 0) {
                  rt.state.vendor_cart.stock = Math.min(
                    rt.state.vendor_cart.max_stock,
                    rt.state.vendor_cart.stock + item.stockGain
                  );
                }
                showToast(`Compraste ${item.name} por libreta.`, 'success');
              }
              saveExpansionState(expansionRef.current);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playRestock();
              forceUiTick((n) => n + 1);
            }}
          />

          <CommunityModal
            open={communityOpen}
            moneyCup={runtimeRef.current.state.player.money_cup}
            expansion={expansionRef.current}
            onClose={() => setCommunityOpen(false)}
            onNextBulletin={() => {
              expansionRef.current.radioIndex =
                (expansionRef.current.radioIndex + 1) % RADIO_BULLETINS.length;
              saveExpansionState(expansionRef.current);
              const b = RADIO_BULLETINS[expansionRef.current.radioIndex];
              audioEngine.playUiClick();
              showToast(`Radio: ${b.provinceHint}`, 'info');
              forceUiTick((n) => n + 1);
            }}
            onChangeRadioStation={(station) => {
              audioEngine.unlock();
              audioEngine.setRadioStation(station);
              expansionRef.current.radioStation = station;
              saveExpansionState(expansionRef.current);
              showToast(
                station === 'son'
                  ? 'Emisora: Son del Reparto (clave y tumbao).'
                  : station === 'malecon'
                    ? 'Emisora: Malecón Chill.'
                    : 'Música de radio silenciada.',
                'info'
              );
              forceUiTick((n) => n + 1);
            }}
            onContributeClan={(goal, amountCup) => {
              const rt = runtimeRef.current;
              if (!rt || rt.state.player.money_cup < amountCup) return;
              rt.state.player.money_cup -= amountCup;
              const prev = expansionRef.current.clanContributed[goal.id] ?? 0;
              const next = Math.min(goal.targetCup, prev + amountCup);
              expansionRef.current.clanContributed[goal.id] = next;
              if (goal.id === 'goal_cisterna' && next >= goal.targetCup) {
                rt.state.life.tank_level = 100;
              }
              saveExpansionState(expansionRef.current);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playBuild();
              showToast(`Aportaste ${amountCup} CUP a ${goal.name}.`, 'success');
              forceUiTick((n) => n + 1);
            }}
            onBuyPadrino={(combo) => {
              const rt = runtimeRef.current;
              if (!rt || expansionRef.current.ownedPadrinos.includes(combo.id)) return;
              if (rt.state.player.money_cup < combo.costCup) return;
              rt.state.player.money_cup -= combo.costCup;
              expansionRef.current.ownedPadrinos.push(combo.id);
              rt.state.life.needs.mood = Math.min(100, rt.state.life.needs.mood + 20);
              if (combo.id === 'pad_cafe') {
                rt.state.vendor_cart.stock = rt.state.vendor_cart.max_stock;
                rt.state.life.needs.energy = 100;
              }
              saveExpansionState(expansionRef.current);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playSale(true);
              showToast(`Combo activado: ${combo.name}.`, 'success');
              forceUiTick((n) => n + 1);
            }}
            onBidLocale={(loc) => {
              const rt = runtimeRef.current;
              if (!rt || expansionRef.current.ownedLocales.includes(loc.id)) return;
              const cur = expansionRef.current.localeBids[loc.id] ?? loc.baseBidCup;
              const bid = cur + 150;
              if (rt.state.player.money_cup < bid) return;
              rt.state.player.money_cup -= bid;
              expansionRef.current.localeBids[loc.id] = bid;
              expansionRef.current.ownedLocales.push(loc.id);
              rt.state.player.money_cup += loc.incomePerDayCup;
              saveExpansionState(expansionRef.current);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playSale(true);
              showToast(`Adjudicaste ${loc.name} (+${loc.incomePerDayCup} CUP primer día).`, 'success');
              forceUiTick((n) => n + 1);
            }}
          />

          <InteriorModal
            open={interiorContext !== null}
            interior={interiorContext}
            moneyCup={runtimeRef.current.state.player.money_cup}
            stashCup={expansionRef.current.stashCup}
            isBlackout={runtimeRef.current.state.power.is_blackout}
            solarActive={runtimeRef.current.state.build_plot.current_phase >= 3}
            charcoalBags={runtimeRef.current.state.rp.charcoal_bags}
            wantedLevel={wantedLevelRef.current}
            circulado={circuladoRef.current}
            ownedUpgrades={expansionRef.current.houseUpgrades}
            homeFault={expansionRef.current.homeFault}
            onClose={() => setInteriorContext(null)}
            onRest={() => {
              const rt = runtimeRef.current;
              if (!rt) return;
              const hasFan = expansionRef.current.houseUpgrades.includes('up_ventilador') || !interiorContext?.isOwn;
              rt.state.life.needs.energy = Math.min(100, rt.state.life.needs.energy + (hasFan ? 55 : 35));
              rt.state.life.needs.mood = Math.min(100, rt.state.life.needs.mood + (hasFan ? 18 : 8));
              audioEngine.playSale(false);
              saveSystem.saveAtomic(rt.state, false);
              showToast(hasFan ? 'Dormiste fresco con ventilador (+55 Energía).' : 'Descansaste un rato (+35 Energía).', 'success');
              forceUiTick((n) => n + 1);
            }}
            onCook={() => {
              const rt = runtimeRef.current;
              if (!rt) return;
              const hasFogon = expansionRef.current.houseUpgrades.includes('up_fogon') || !interiorContext?.isOwn;
              const powered = !rt.state.power.is_blackout || rt.state.build_plot.current_phase >= 3 || !interiorContext?.isOwn;
              if (hasFogon && powered) {
                rt.state.life.needs.hunger = Math.min(100, rt.state.life.needs.hunger + 48);
                rt.state.life.needs.mood = Math.min(100, rt.state.life.needs.mood + 12);
                audioEngine.playRestock();
                showToast('Cocinaste en el fogón de inducción (+48 Hambre).', 'success');
              } else if (rt.state.rp.charcoal_bags > 0) {
                rt.state.rp.charcoal_bags -= 1;
                rt.state.life.needs.hunger = Math.min(100, rt.state.life.needs.hunger + 45);
                rt.state.life.needs.mood = Math.min(100, rt.state.life.needs.mood + 10);
                audioEngine.playRestock();
                showToast('Cocinaste con carbón (+45 Hambre).', 'success');
              } else {
                audioEngine.playError();
                showToast('No hay corriente ni carbón. Compra carbón en Agro o Revolico.', 'warn');
              }
              saveSystem.saveAtomic(rt.state, false);
              forceUiTick((n) => n + 1);
            }}
            onDrinkCold={() => {
              const rt = runtimeRef.current;
              if (!rt) return;
              const hasFridge = expansionRef.current.houseUpgrades.includes('up_nevera') || !interiorContext?.isOwn;
              rt.state.life.needs.water = Math.min(100, rt.state.life.needs.water + (hasFridge ? 45 : 25));
              rt.state.life.needs.mood = Math.min(100, rt.state.life.needs.mood + (hasFridge ? 10 : 4));
              audioEngine.playUiClick();
              saveSystem.saveAtomic(rt.state, false);
              showToast(hasFridge ? 'Agua bien fría de la nevera (+45 Agua).' : 'Tomaste agua (+25 Agua).', 'success');
              forceUiTick((n) => n + 1);
            }}
            onWatchTv={() => {
              const rt = runtimeRef.current;
              if (!rt) return;
              const hasTv = expansionRef.current.houseUpgrades.includes('up_tv') || !interiorContext?.isOwn;
              rt.state.life.needs.mood = Math.min(100, rt.state.life.needs.mood + (hasTv ? 28 : 14));
              expansionRef.current.extraNeeds.fun = Math.min(100, expansionRef.current.extraNeeds.fun + (hasTv ? 32 : 16));
              if (hasTv) {
                const segs = 12 + Math.floor(Math.random() * 14);
                rt.state.rp.followers += segs;
                showToast(`Directo con música en casa: +28 Ánimo y +${segs} seguidores.`, 'success');
              } else {
                showToast('Pasaste el rato en casa (+14 Ánimo).', 'info');
              }
              audioEngine.playSale(false);
              saveSystem.saveAtomic(rt.state, false);
              forceUiTick((n) => n + 1);
            }}
            onChargeLamp={() => {
              const rt = runtimeRef.current;
              if (!rt) return;
              const powered = !rt.state.power.is_blackout || rt.state.build_plot.current_phase >= 3 || !interiorContext?.isOwn;
              if (!powered) {
                audioEngine.playError();
                showToast('Sin corriente en casa. Instala F3 Solar o visita a Reinier.', 'warn');
                return;
              }
              rt.state.power.lamp_battery = rt.state.power.lamp_max_battery;
              audioEngine.playRestock();
              saveSystem.saveAtomic(rt.state, false);
              showToast('Lámpara y equipo cargados al 100%.', 'success');
              forceUiTick((n) => n + 1);
            }}
            onHideOut={() => {
              const rt = runtimeRef.current;
              if (!rt) return;
              circuladoRef.current = false;
              recognitionRef.current = 0;
              wantedLevelRef.current = Math.max(0, wantedLevelRef.current - 1);
              evadeTimerRef.current = 0;
              audioEngine.playUiClick();
              showToast('Te enconchaste un rato: ya no estás circulado.', 'success');
              forceUiTick((n) => n + 1);
            }}
            onShower={() => {
              const rt = runtimeRef.current;
              if (!rt) return;
              expansionRef.current.extraNeeds.hygiene = Math.min(100, expansionRef.current.extraNeeds.hygiene + 48);
              rt.state.life.needs.mood = Math.min(100, rt.state.life.needs.mood + 10);
              saveExpansionState(expansionRef.current);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playRestock();
              showToast('Baño refrescante (+48 Higiene, +10 Ánimo).', 'success');
              forceUiTick((n) => n + 1);
            }}
            onRepairFault={() => {
              const rt = runtimeRef.current;
              const faultId = expansionRef.current.homeFault;
              if (!rt || !faultId) return;
              const def = HOME_FAULTS.find((f) => f.id === faultId);
              if (!def || rt.state.player.money_cup < def.repairCostCup) return;
              rt.state.player.money_cup -= def.repairCostCup;
              expansionRef.current.homeFault = null;
              expansionRef.current.skills[def.skill] = Math.min(1000, expansionRef.current.skills[def.skill] + 35);
              rt.state.life.needs.mood = Math.min(100, rt.state.life.needs.mood + 15);
              saveExpansionState(expansionRef.current);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playBuild();
              showToast(`Arreglaste: ${def.label} (+35 XP).`, 'success');
              forceUiTick((n) => n + 1);
            }}
            onStashDeposit={(amount) => {
              const rt = runtimeRef.current;
              if (!rt || rt.state.player.money_cup < amount) return;
              rt.state.player.money_cup -= amount;
              expansionRef.current.stashCup += amount;
              saveExpansionState(expansionRef.current);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playUiClick();
              showToast(`Guardaste ${amount} CUP en tu caleta segura.`, 'success');
              forceUiTick((n) => n + 1);
            }}
            onStashWithdraw={(amount) => {
              const rt = runtimeRef.current;
              if (!rt || expansionRef.current.stashCup < amount) return;
              expansionRef.current.stashCup -= amount;
              rt.state.player.money_cup += amount;
              saveExpansionState(expansionRef.current);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playUiClick();
              showToast(`Sacaste ${amount} CUP de tu caleta.`, 'info');
              forceUiTick((n) => n + 1);
            }}
          />

          <PlaceActionModal
            poi={placePoi}
            moneyCup={runtimeRef.current.state.player.money_cup}
            expansion={expansionRef.current}
            currentDay={runtimeRef.current.state.life.day}
            onClose={() => setPlacePoi(null)}
            onRunOption={(optId, skillGain?: SkillId) => {
              const rt = runtimeRef.current;
              if (!rt) return;
              const s = rt.state;
              const ex = expansionRef.current;
              const spend = (cost: number): boolean => {
                if (s.player.money_cup < cost) {
                  audioEngine.playError();
                  showToast(`Necesitas ${cost} CUP para esta opción.`, 'warn');
                  return false;
                }
                s.player.money_cup -= cost;
                return true;
              };
              const bumpSkill = (sk: SkillId | undefined, amt: number) => {
                if (!sk) return;
                ex.skills[sk] = Math.min(1000, (ex.skills[sk] ?? 0) + amt);
              };

              switch (optId) {
                case 'domino_amigos':
                  ex.extraNeeds.social = Math.min(100, ex.extraNeeds.social + 28);
                  ex.extraNeeds.fun = Math.min(100, ex.extraNeeds.fun + 26);
                  s.life.needs.mood = Math.min(100, s.life.needs.mood + 10);
                  bumpSkill(skillGain, 15);
                  showToast('Buena mano de dominó (+Social, +Diversión).', 'success');
                  break;
                case 'domino_apuesta':
                  if (!spend(40)) return;
                  ex.extraNeeds.fun = Math.min(100, ex.extraNeeds.fun + 32);
                  if (Math.random() < 0.6) {
                    s.player.money_cup += 135;
                    showToast('¡Ganaste la partida de dominó! (+95 CUP netos).', 'success');
                  } else {
                    showToast('Te cogieron con el doble nueve (-40 CUP).', 'warn');
                  }
                  bumpSkill(skillGain, 22);
                  break;
                case 'guarapo_vaso':
                  if (!spend(18)) return;
                  s.life.needs.energy = Math.min(100, s.life.needs.energy + 22);
                  s.life.needs.water = Math.min(100, s.life.needs.water + 28);
                  s.life.needs.mood = Math.min(100, s.life.needs.mood + 12);
                  showToast('Guarapo bien frío (+Energía, +Agua).', 'success');
                  break;
                case 'guarapo_jarra':
                  if (!spend(45)) return;
                  s.life.needs.energy = Math.min(100, s.life.needs.energy + 32);
                  s.life.needs.water = Math.min(100, s.life.needs.water + 40);
                  ex.extraNeeds.social = Math.min(100, ex.extraNeeds.social + 20);
                  bumpSkill(skillGain, 18);
                  showToast('Jarra de guarapo compartida (+Energía, +Social).', 'success');
                  break;
                case 'cancha_juego':
                  ex.extraNeeds.health = Math.min(100, ex.extraNeeds.health + 18);
                  ex.extraNeeds.fun = Math.min(100, ex.extraNeeds.fun + 30);
                  ex.extraNeeds.social = Math.min(100, ex.extraNeeds.social + 24);
                  showToast('Tremendo juego en la cancha (+Salud, +Diversión).', 'success');
                  break;
                case 'cancha_torneo':
                  if (!spend(20)) return;
                  ex.extraNeeds.health = Math.min(100, ex.extraNeeds.health + 25);
                  ex.extraNeeds.fun = Math.min(100, ex.extraNeeds.fun + 35);
                  s.player.money_cup += 95;
                  bumpSkill(skillGain, 20);
                  showToast('Torneo del reparto: +75 CUP netos y +Salud.', 'success');
                  break;
                case 'pet_perro':
                case 'pet_gato':
                  if (ex.pet) {
                    showToast(`Ya tienes un ${ex.pet.kind}.`, 'warn');
                    return;
                  }
                  if (!spend(100)) return;
                  ex.pet = { kind: optId === 'pet_perro' ? 'perro' : 'gato', hunger: 100 };
                  showToast(`¡Adoptaste un ${ex.pet.kind}!`, 'success');
                  break;
                case 'pet_comida':
                  if (!ex.pet) {
                    showToast('Primero adopta una mascota.', 'warn');
                    return;
                  }
                  if (!spend(20)) return;
                  ex.pet.hunger = 100;
                  showToast(`Tu ${ex.pet.kind} quedó lleno.`, 'success');
                  break;
                case 'pet_caricia':
                  if (!ex.pet) {
                    showToast('Primero adopta una mascota.', 'warn');
                    return;
                  }
                  ex.extraNeeds.fun = Math.min(100, ex.extraNeeds.fun + 12);
                  s.life.needs.mood = Math.min(100, s.life.needs.mood + 8);
                  showToast(`Tu ${ex.pet.kind} está ${Math.round(ex.pet.hunger)}% lleno.`, 'info');
                  break;
                case 'amor_abrir':
                  setPlacePoi(null);
                  setRomanceOpen(true);
                  return;
                case 'negocio_abrir':
                  setPlacePoi(null);
                  setBusinessOpen(true);
                  return;
                case 'casa_abrir':
                  setPlacePoi(null);
                  setHomeOpen(true);
                  return;
                case 'turno_abrir':
                  setPlacePoi(null);
                  setJobsOpen(true);
                  return;
                case 'cine_tanda':
                  if (!spend(40)) return;
                  ex.extraNeeds.fun = Math.min(100, ex.extraNeeds.fun + 35);
                  s.life.needs.mood = Math.min(100, s.life.needs.mood + 18);
                  showToast('Buena película (+Diversión, +Ánimo).', 'success');
                  break;
                case 'disco_noche':
                  if (s.life.needs.energy < 20) {
                    showToast('Estás muy cansado para bailar.', 'warn');
                    return;
                  }
                  if (!spend(120)) return;
                  s.life.needs.energy -= 20;
                  ex.extraNeeds.fun = Math.min(100, ex.extraNeeds.fun + 40);
                  ex.extraNeeds.social = Math.min(100, ex.extraNeeds.social + 35);
                  bumpSkill(skillGain, 18);
                  showToast('Tremenda noche de baile (+Diversión, +Social).', 'success');
                  break;
                case 'aero_vuelos':
                  setPlacePoi(null);
                  setMapOpen(true);
                  return;
                case 'coppelia_ensalada':
                  if (!spend(55)) return;
                  s.life.needs.hunger = Math.min(100, s.life.needs.hunger + 30);
                  ex.extraNeeds.fun = Math.min(100, ex.extraNeeds.fun + 34);
                  ex.extraNeeds.social = Math.min(100, ex.extraNeeds.social + 20);
                  s.life.needs.mood = Math.min(100, s.life.needs.mood + 22);
                  showToast('Ensalada en Coppelia (+Diversión, +Ánimo).', 'success');
                  break;
                case 'coppelia_invitar':
                  if (!spend(95)) return;
                  ex.extraNeeds.social = Math.min(100, ex.extraNeeds.social + 38);
                  s.life.needs.mood = Math.min(100, s.life.needs.mood + 28);
                  (['yosvani', 'dayana', 'reinier', 'mayelin'] as FriendId[]).forEach((fid) => {
                    ex.relationships[fid] = Math.min(100, (ex.relationships[fid] ?? 0) + 15);
                  });
                  bumpSkill(skillGain, 25);
                  showToast('Invitaste helado a los vecinos (+15% confianza).', 'success');
                  break;
                case 'etecsa_directo': {
                  if (!spend(30)) return;
                  const cLvl = getSkillLevel(ex.skills.carisma);
                  const segs = Math.round((30 + Math.random() * 35) * (1 + (cLvl - 1) * 0.1));
                  const cash = Math.round(55 + Math.random() * 45);
                  s.rp.followers += segs;
                  s.player.money_cup += cash;
                  bumpSkill('carisma', 25);
                  showToast(`Directo Wi-Fi ETECSA: +${segs} seguidores y +${cash} CUP.`, 'success');
                  break;
                }
                case 'etecsa_curso':
                  if (!spend(40)) return;
                  bumpSkill('electricidad', 35);
                  bumpSkill('mecanica', 20);
                  showToast('Curso solar completado (+35 Electricidad, +20 Mecánica).', 'success');
                  break;
                case 'barberia_corte':
                  if (!spend(65)) return;
                  ex.extraNeeds.hygiene = Math.min(100, ex.extraNeeds.hygiene + 45);
                  s.life.needs.mood = Math.min(100, s.life.needs.mood + 26);
                  bumpSkill('carisma', 25);
                  showToast('¡Corte fresco! (+45 Higiene, +Carisma).', 'success');
                  break;
                case 'barberia_full':
                  if (!spend(120)) return;
                  ex.extraNeeds.hygiene = Math.min(100, ex.extraNeeds.hygiene + 65);
                  s.life.needs.mood = Math.min(100, s.life.needs.mood + 35);
                  ex.extraNeeds.social = Math.min(100, ex.extraNeeds.social + 20);
                  bumpSkill('carisma', 40);
                  showToast('Estilo VIP en la Barbería (+65 Higiene, +Carisma).', 'success');
                  break;
                case 'medico_consulta':
                  if (!spend(35)) return;
                  ex.extraNeeds.health = Math.min(100, ex.extraNeeds.health + 45);
                  ex.extraNeeds.hygiene = Math.min(100, ex.extraNeeds.hygiene + 15);
                  showToast('Consulta en el Policlínico (+45 Salud).', 'success');
                  break;
                case 'medico_medicina':
                  if (!spend(90)) return;
                  ex.extraNeeds.health = 100;
                  s.life.needs.energy = Math.min(100, s.life.needs.energy + 20);
                  showToast('Salud recuperada al 100%.', 'success');
                  break;
                case 'escuela_cocina':
                  if (!spend(45)) return;
                  bumpSkill('cocina', 45);
                  ex.extraNeeds.social = Math.min(100, ex.extraNeeds.social + 12);
                  showToast('+45 XP en Cocina Criolla.', 'success');
                  break;
                case 'escuela_mecanica':
                  if (!spend(45)) return;
                  bumpSkill('mecanica', 45);
                  showToast('+45 XP en Mecánica.', 'success');
                  break;
                case 'escuela_electricidad':
                  if (!spend(50)) return;
                  bumpSkill('electricidad', 45);
                  showToast('+45 XP en Electricidad y Solar.', 'success');
                  break;
                case 'escuela_carisma':
                  if (!spend(50)) return;
                  bumpSkill('carisma', 45);
                  s.rp.followers += 25;
                  showToast('+45 XP en Carisma y +25 seguidores.', 'success');
                  break;
                case 'ponchera_reparar':
                  if (!spend(55)) return;
                  s.rp.fuel_level = Math.min(100, s.rp.fuel_level + 30);
                  s.power.lamp_battery = Math.min(s.power.lamp_max_battery, s.power.lamp_battery + 25);
                  bumpSkill('mecanica', 30);
                  showToast('Vehículo puesto a punto (+30 Gasolina, +25 Batería).', 'success');
                  break;
                case 'ponchera_chamba':
                  s.player.money_cup += 105;
                  s.life.needs.energy = Math.max(0, s.life.needs.energy - 12);
                  bumpSkill('mecanica', 35);
                  showToast('Chamba de mecánica completada (+105 CUP).', 'success');
                  break;
                case 'pan_dulces':
                  if (!spend(32)) return;
                  s.life.needs.hunger = Math.min(100, s.life.needs.hunger + 36);
                  s.life.needs.mood = Math.min(100, s.life.needs.mood + 18);
                  bumpSkill('cocina', 20);
                  showToast('Pan y dulces frescos (+36 Hambre, +18 Ánimo).', 'success');
                  break;
                case 'pan_stock':
                  if (!spend(48)) return;
                  s.vendor_cart.stock = Math.min(s.vendor_cart.max_stock, s.vendor_cart.stock + 6);
                  bumpSkill('cocina', 15);
                  showToast('+6 unidades de pan/stock pa’ tu carretilla.', 'success');
                  break;
                case 'playa_bano':
                  ex.extraNeeds.hygiene = Math.min(100, ex.extraNeeds.hygiene + 55);
                  ex.extraNeeds.fun = Math.min(100, ex.extraNeeds.fun + 35);
                  s.life.needs.mood = Math.min(100, s.life.needs.mood + 28);
                  showToast('Baño rico en Playa del Este (+Higiene, +Diversión).', 'success');
                  break;
                case 'playa_ranchon':
                  if (!spend(85)) return;
                  s.life.needs.hunger = Math.min(100, s.life.needs.hunger + 38);
                  ex.extraNeeds.social = Math.min(100, ex.extraNeeds.social + 25);
                  ex.extraNeeds.fun = Math.min(100, ex.extraNeeds.fun + 30);
                  ex.extraNeeds.health = Math.min(100, ex.extraNeeds.health + 20);
                  bumpSkill('carisma', 20);
                  showToast('Tarde en el ranchón frente al mar (+Salud, +Social).', 'success');
                  break;
                case 'pesca_sacar':
                  ex.fishCaught += 1;
                  ex.extraNeeds.fun = Math.min(100, ex.extraNeeds.fun + 22);
                  bumpSkill('calle', 15);
                  showToast('¡Picó un pargo! (+1 pescado en mochila).', 'success');
                  break;
                case 'pesca_vender':
                  if (ex.fishCaught > 0) {
                    const qty = ex.fishCaught;
                    ex.fishCaught = 0;
                    s.player.money_cup += qty * 65;
                    bumpSkill('cocina', 15);
                    showToast(`Vendiste ${qty} pescado(s) por +${qty * 65} CUP.`, 'success');
                  } else {
                    s.player.money_cup += 55;
                    showToast('Vendiste una carnada rápida (+55 CUP).', 'info');
                  }
                  break;
                default:
                  break;
              }
              audioEngine.playSale(false);
              saveExpansionState(ex);
              saveSystem.saveAtomic(s, false);
              forceUiTick((n) => n + 1);
            }}
            onBuyPlot={(plotId) => {
              const rt = runtimeRef.current;
              const plot = EXTRA_PLOTS.find((p) => p.id === plotId);
              if (!rt || !plot || expansionRef.current.ownedPlots.includes(plotId)) return;
              if (rt.state.player.money_cup < plot.buyCostCup) return;
              rt.state.player.money_cup -= plot.buyCostCup;
              expansionRef.current.ownedPlots.push(plotId);
              expansionRef.current.rentedPlots.push(plotId);
              saveExpansionState(expansionRef.current);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playBuild();
              showToast(`Compraste ${plot.name} (alquiler activo: +${plot.dailyRentCup} CUP/día).`, 'success');
              forceUiTick((n) => n + 1);
            }}
            onToggleRentPlot={(plotId) => {
              const ex = expansionRef.current;
              if (ex.rentedPlots.includes(plotId)) {
                ex.rentedPlots = ex.rentedPlots.filter((id) => id !== plotId);
              } else {
                ex.rentedPlots.push(plotId);
              }
              saveExpansionState(ex);
              audioEngine.playUiClick();
              forceUiTick((n) => n + 1);
            }}
            onCollectRents={() => {
              const rt = runtimeRef.current;
              if (!rt) return;
              const ex = expansionRef.current;
              if (ex.lastRentDay >= rt.state.life.day) return;
              const total = ex.ownedPlots
                .filter((id) => ex.rentedPlots.includes(id))
                .reduce((acc, id) => acc + (EXTRA_PLOTS.find((p) => p.id === id)?.dailyRentCup ?? 0), 0);
              if (total <= 0) return;
              rt.state.player.money_cup += total;
              ex.lastRentDay = rt.state.life.day;
              saveExpansionState(ex);
              saveSystem.saveAtomic(rt.state, false);
              audioEngine.playSale(true);
              showToast(`Cobraste rentas del día: +${total} CUP.`, 'success');
              forceUiTick((n) => n + 1);
            }}
          />
        </>
      )}

      <DebugPanel
        open={debugOpen}
        isBlackout={hud.isBlackout}
        schemaVersion={schemaVersion}
        onClose={() => setDebugOpen(false)}
        onToggleBlackout={() => {
          const rt = runtimeRef.current;
          if (!rt) return;
          audioEngine.unlock();
          rt.blackoutCtrl.forceBlackout(rt.state, !rt.state.power.is_blackout);
          saveSystem.saveAtomic(rt.state, false);
        }}
        onDrainBattery={() => {
          const rt = runtimeRef.current;
          if (!rt) return;
          rt.state.power.lamp_battery = 0;
          showToast('Batería en 0%. Penalización de luz activa en apagón.', 'warn');
        }}
        onRechargeBattery={() => {
          const rt = runtimeRef.current;
          if (!rt) return;
          rt.state.power.lamp_battery = rt.state.power.lamp_max_battery;
          showToast('Batería recargada al 100%.', 'success');
        }}
        onAddFunds={() => {
          const rt = runtimeRef.current;
          if (!rt) return;
          rt.state.player.money_cup += 500;
          saveSystem.saveAtomic(rt.state, false);
          showToast('+500 CUP agregados para pruebas.', 'success');
        }}
        onSimulateCorrupt={() => {
          const rt = runtimeRef.current;
          if (!rt) return;
          const res = saveSystem.simulateCorruptMain();
          rt.applyLoadedState(res.data);
        }}
        onSimulateMigration={() => {
          const rt = runtimeRef.current;
          if (!rt) return;
          const res = saveSystem.simulateV1Migration(rt.state);
          rt.applyLoadedState(res.data);
        }}
        onResetDefault={() => handleResetFromZero(true)}
      />
    </div>
  );
}
