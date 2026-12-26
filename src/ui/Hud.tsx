import React from 'react';
import {
  Battery,
  BatteryLow,
  Car,
  CloudRain,
  Coffee,
  Croissant,
  Fuel,
  Hammer,
  Home,
  LayoutGrid,
  Lightbulb,
  LightbulbOff,
  MapPin,
  Music,
  PackagePlus,
  Pause,
  Settings,
  Shield,
  ShieldAlert,
  ShoppingBag,
  Smartphone,
  User,
  Video,
  Zap,
  ZapOff,
} from 'lucide-react';
import { NpcBubbleSnapshot } from '../gameplay/npcSpawner';
import { WorldPoi } from '../data/worldMap';
import { Joystick, JoystickVector } from './Joystick';
import { Minimap } from './Minimap';

export interface ContextualAction {
  kind:
    | 'none'
    | 'sell'
    | 'restock'
    | 'build'
    | 'recharge'
    | 'visit'
    | 'risk'
    | 'pnr'
    | 'cupet'
    | 'cadeca'
    | 'mercado'
    | 'parque'
    | 'malecon'
    | 'piquera'
    | 'service'
    | 'extra_plot'
    | 'buy_cart'
    | 'help_bodega';
  label: string;
  sublabel: string;
  enabled: boolean;
  poiId?: string;
}

export interface FloatingPopup {
  id: number;
  text: string;
  x: number;
  y: number;
  isBonus: boolean;
}

export interface HudSnapshot {
  moneyCup: number;
  stock: number;
  maxStock: number;
  totalSales: number;
  ownsCart: boolean;
  isBlackout: boolean;
  cycleRemainingSec: number;
  lampBattery: number;
  lampMaxBattery: number;
  lampEnabled: boolean;
  currentPhase: number;
  solarActive: boolean;
  muted: boolean;
  bubbles: NpcBubbleSnapshot[];
  action: ContextualAction;
  cartLit: boolean;
  provinceName: string;
  day: number;
  roleName: string;
  waterCut: boolean;
  needs: {
    energy: number;
    hunger: number;
    water: number;
    mood: number;
  };
  usdBalance: number;
  districtName: string;
  wantedLevel: number;
  circulado: boolean;
  recognitionPct: number;
  jailSec: number;
  playerX: number;
  playerZ: number;
  busX: number;
  busZ: number;
  patrolX: number;
  patrolZ: number;
  taxiX: number;
  taxiZ: number;
  extraPatrols?: Array<{ x: number; z: number }>;
  vehicleLabel: string;
  weatherLabel: string;
  fastTravelCost: number;
  heistStreak?: number;
  heistChainSec?: number;
  activeDeliveryLabel?: string | null;
}

interface HudProps {
  snapshot: HudSnapshot;
  popups: FloatingPopup[];
  toast: { text: string; tone: 'info' | 'success' | 'warn' | 'error' } | null;
  showMinimap: boolean;
  showControlsHint: boolean;
  onMove: (vec: JoystickVector) => void;
  onAction: () => void;
  onBubbleServe: () => void;
  onToggleLamp: () => void;
  onOpenPhone: () => void;
  onOpenMenu: () => void;
  onOpenSettings: () => void;
  onOpenMap: () => void;
  onOpenLife: () => void;
  onFastTravel: (poi: WorldPoi) => void;
  onPause: () => void;
}

export const Hud: React.FC<HudProps> = ({
  snapshot,
  popups,
  toast,
  showMinimap,
  showControlsHint,
  onMove,
  onAction,
  onBubbleServe,
  onToggleLamp,
  onOpenPhone,
  onOpenMenu,
  onOpenSettings,
  onOpenMap,
  onOpenLife,
  onFastTravel,
  onPause,
}) => {
  const batteryPct = Math.round(
    (snapshot.lampBattery / Math.max(1, snapshot.lampMaxBattery)) * 100
  );
  const lowBattery = batteryPct <= 25 && !snapshot.solarActive;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-4">
      {/* Projected NPC Order Bubbles */}
      {snapshot.bubbles.map((b) =>
        b.visible ? (
          <button
            key={b.id}
            type="button"
            onClick={onBubbleServe}
            aria-label={`Atender pedido de ${b.order}`}
            className="pointer-events-auto absolute -translate-x-1/2 -translate-y-full flex flex-col items-center rounded-md px-2 py-1 text-[#1c1814] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            style={{
              left: `${b.screenX}px`,
              top: `${b.screenY}px`,
              backgroundColor: b.isBonus ? '#f7d586' : '#f8f0df',
              border: `2px solid ${b.patienceRatio < 0.3 ? '#b5382a' : '#2f261e'}`,
            }}
          >
            <div className="flex items-center gap-1 text-xs font-bold leading-none">
              {b.order === 'cafe' ? (
                <Coffee className="h-3.5 w-3.5 text-[#5c361e]" />
              ) : (
                <Croissant className="h-3.5 w-3.5 text-[#9a5c22]" />
              )}
              <span className="font-mono tabular-nums">{b.priceCup}</span>
            </div>
            <div className="mt-1 h-1 w-10 overflow-hidden rounded-full bg-black/15">
              <div
                className="h-full transition-all duration-100"
                style={{
                  width: `${Math.round(b.patienceRatio * 100)}%`,
                  backgroundColor: b.patienceRatio < 0.3 ? '#c0392b' : '#2f6d6b',
                }}
              />
            </div>
          </button>
        ) : null
      )}

      {/* Floating Sale Popups */}
      {popups.map((p) => (
        <div
          key={p.id}
          className="pointer-events-none absolute -translate-x-1/2 font-mono text-sm font-bold tabular-nums sm:text-base"
          style={{
            left: `${p.x}px`,
            top: `${p.y}px`,
            color: p.isBonus ? '#ffd97a' : '#fff7e6',
            textShadow: '0 2px 6px rgba(0,0,0,0.8)',
          }}
        >
          {p.text}
        </div>
      ))}

      {/* Top Perimeter Cluster */}
      <div className="flex items-start justify-between gap-2">
        {/* Top-Left: Compact Economy + Needs + Minimap */}
        <div className="flex flex-col items-start gap-1.5">
          <div
            className="pointer-events-auto flex items-center gap-3 rounded-lg px-3 py-2 sm:gap-4 sm:px-4"
            style={{
              backgroundColor: 'rgba(24, 21, 18, 0.86)',
              border: '1px solid rgba(242, 224, 186, 0.22)',
            }}
          >
            <div className="flex flex-col">
              <span className="text-[10px] font-medium tracking-wide text-[#d8cbb4]">CUP</span>
              <span className="font-mono text-sm font-semibold tabular-nums text-[#f2c464] sm:text-base">
                {snapshot.moneyCup}
              </span>
            </div>

            {snapshot.ownsCart ? (
              <>
                <span className="h-6 w-px bg-[#f2e0ba]/20" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-medium tracking-wide text-[#d8cbb4]">Stock</span>
                  <span
                    className={`font-mono text-sm font-semibold tabular-nums sm:text-base ${
                      snapshot.stock === 0 ? 'text-[#f07d67]' : 'text-[#f7f0e2]'
                    }`}
                  >
                    {snapshot.stock}/{snapshot.maxStock}
                  </span>
                </div>
              </>
            ) : (
              <>
                <span className="h-6 w-px bg-[#f2e0ba]/20" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-medium tracking-wide text-[#d8cbb4]">Estado</span>
                  <span className="text-xs font-semibold text-[#d8cbb4] whitespace-nowrap">
                    Sin negocio
                  </span>
                </div>
              </>
            )}

            {snapshot.usdBalance > 0 && (
              <>
                <span className="hidden h-6 w-px bg-[#f2e0ba]/20 sm:block" aria-hidden="true" />
                <div className="hidden flex-col sm:flex">
                  <span className="text-[10px] font-medium tracking-wide text-[#d8cbb4]">USD</span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#74c6b8] sm:text-base">
                    {snapshot.usdBalance}
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenMap}
              title="Mapa de Cuba y provincias"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold text-[#f7f0e2] transition-colors hover:bg-[#3a332b] cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'rgba(24, 21, 18, 0.86)',
                border: '1px solid rgba(242, 224, 186, 0.22)',
              }}
            >
              <MapPin className="h-3.5 w-3.5 text-[#f2c464]" />
              <span>{snapshot.provinceName}</span>
              <span className="font-mono tabular-nums text-[#c9c0b0]">· D{snapshot.day}</span>
            </button>

            <button
              type="button"
              onClick={onOpenLife}
              title="Vida, necesidades y habilidades (V)"
              className="inline-flex h-8 items-center gap-2 rounded-lg px-2.5 text-[11px] font-semibold text-[#f7f0e2] transition-colors hover:bg-[#3a332b] cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'rgba(24, 21, 18, 0.86)',
                border: '1px solid rgba(242, 224, 186, 0.22)',
              }}
            >
              <User className="h-3.5 w-3.5 text-[#74c6b8]" />
              <div className="flex items-center gap-1" aria-label="Necesidades">
                {[
                  { k: 'E', v: snapshot.needs.energy, c: '#e5ab47' },
                  { k: 'H', v: snapshot.needs.hunger, c: '#df7d5c' },
                  { k: 'A', v: snapshot.needs.water, c: '#6dc2b3' },
                  { k: 'M', v: snapshot.needs.mood, c: '#8ab8df' },
                ].map((bar) => (
                  <div
                    key={bar.k}
                    className="h-1.5 w-4 overflow-hidden rounded-full bg-white/15"
                  >
                    <div
                      className="h-full transition-all duration-150"
                      style={{
                        width: `${Math.round(bar.v)}%`,
                        backgroundColor: bar.v < 25 ? '#dc5c4a' : bar.c,
                      }}
                    />
                  </div>
                ))}
              </div>
              {snapshot.waterCut && (
                <span className="text-[10px] font-semibold text-[#f08c62]">Sin agua</span>
              )}
            </button>

            {snapshot.wantedLevel > 0 && (
              <span
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-bold"
                style={{
                  backgroundColor: snapshot.circulado
                    ? 'rgba(138, 34, 28, 0.92)'
                    : 'rgba(112, 78, 26, 0.92)',
                  color: snapshot.circulado ? '#ffd6cf' : '#fff0c9',
                  border: `1px solid ${
                    snapshot.circulado
                      ? 'rgba(255, 160, 145, 0.55)'
                      : 'rgba(242, 196, 100, 0.5)'
                  }`,
                }}
              >
                <ShieldAlert
                  className={`h-3.5 w-3.5 ${
                    snapshot.circulado ? 'text-[#ff9f90]' : 'text-[#f2c464]'
                  }`}
                />
                <span>
                  {snapshot.circulado
                    ? `Circulado ${snapshot.wantedLevel}/3`
                    : 'Prófugo · sin ID'}
                </span>
              </span>
            )}

            {snapshot.recognitionPct > 0 && snapshot.circulado && (
              <div
                className="inline-flex h-8 items-center gap-2 rounded-lg px-2.5 text-[10px] font-bold text-[#ffd6cf]"
                style={{
                  backgroundColor: 'rgba(84, 20, 20, 0.92)',
                  border: '1px solid rgba(255, 120, 100, 0.6)',
                }}
              >
                <span className="whitespace-nowrap">Reconociendo</span>
                <div className="h-1.5 w-14 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full transition-all duration-100"
                    style={{
                      width: `${Math.min(100, Math.round(snapshot.recognitionPct))}%`,
                      backgroundColor: '#ff6e5a',
                    }}
                  />
                </div>
                <span className="font-mono tabular-nums">
                  {Math.round(snapshot.recognitionPct)}%
                </span>
              </div>
            )}

            {snapshot.jailSec > 0 && (
              <span
                className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 font-mono text-[11px] font-bold tabular-nums text-[#f6efe2]"
                style={{
                  backgroundColor: 'rgba(28, 52, 88, 0.92)',
                  border: '1px solid rgba(140, 185, 255, 0.5)',
                }}
              >
                <Shield className="h-3.5 w-3.5 text-[#8cb9ff]" />
                <span>Calabozo {snapshot.jailSec}s</span>
              </span>
            )}

            {(snapshot.heistStreak ?? 0) > 1 && (snapshot.heistChainSec ?? 0) > 0 && (
              <span
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 font-mono text-[11px] font-bold tabular-nums text-[#ffe6a3]"
                style={{
                  backgroundColor: 'rgba(110, 56, 22, 0.92)',
                  border: '1px solid rgba(242, 196, 100, 0.55)',
                }}
              >
                <ShieldAlert className="h-3.5 w-3.5 text-[#f2c464]" />
                <span>
                  Cadena ×{snapshot.heistStreak} (+
                  {Math.min(100, ((snapshot.heistStreak ?? 1) - 1) * 25)}%) ·{' '}
                  {snapshot.heistChainSec}s
                </span>
              </span>
            )}

            {snapshot.activeDeliveryLabel && (
              <span
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-bold text-[#d7f5ee]"
                style={{
                  backgroundColor: 'rgba(32, 74, 72, 0.92)',
                  border: '1px solid rgba(116, 198, 184, 0.55)',
                }}
              >
                <Car className="h-3.5 w-3.5 text-[#74c6b8]" />
                <span>Entrega: {snapshot.activeDeliveryLabel}</span>
              </span>
            )}
          </div>

          {showMinimap && (
            <>
              <Minimap
                playerX={snapshot.playerX}
                playerZ={snapshot.playerZ}
                busX={snapshot.busX}
                busZ={snapshot.busZ}
                patrolX={snapshot.patrolX}
                patrolZ={snapshot.patrolZ}
                taxiX={snapshot.taxiX}
                taxiZ={snapshot.taxiZ}
                moneyCup={snapshot.moneyCup}
                districtName={snapshot.districtName}
                wantedLevel={snapshot.wantedLevel}
                circulado={snapshot.circulado}
                fastTravelCost={snapshot.fastTravelCost}
                extraPatrols={snapshot.extraPatrols}
                onFastTravel={onFastTravel}
              />
              <div
                className="hidden sm:flex items-center gap-2 text-[10px] font-semibold text-[#e6dac3]"
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}
              >
                <span className="inline-flex items-center gap-1">
                  <CloudRain className="h-3 w-3 text-[#7cb8e8]" />
                  {snapshot.weatherLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#f2c464]">
                  <Car className="h-3 w-3" />
                  {snapshot.vehicleLabel}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Top-Right: Power/Battery + ONLY 4 clean controls (Lamp, Menu, Options, Pause) */}
        <div className="flex flex-col items-end gap-2">
          <div
            className="pointer-events-auto flex items-center gap-3 rounded-lg px-3 py-2 sm:gap-4"
            style={{
              backgroundColor: snapshot.isBlackout
                ? 'rgba(19, 27, 46, 0.88)'
                : 'rgba(24, 21, 18, 0.86)',
              border: `1px solid ${
                snapshot.isBlackout ? 'rgba(240, 182, 92, 0.45)' : 'rgba(242, 224, 186, 0.22)'
              }`,
            }}
          >
            <div className="flex items-center gap-1.5">
              {snapshot.isBlackout ? (
                <ZapOff className="h-4 w-4 text-[#f08c62]" />
              ) : (
                <Zap className="h-4 w-4 text-[#f2c464]" />
              )}
              <div className="flex flex-col leading-tight">
                <span className="text-[10px] font-semibold text-[#f5ede0]">
                  {snapshot.isBlackout ? 'Apagón' : 'Luz ON'}
                </span>
                <span className="font-mono text-xs tabular-nums text-[#d8cbb4]">
                  {snapshot.cycleRemainingSec}s
                </span>
              </div>
            </div>

            <span className="h-6 w-px bg-[#f2e0ba]/20" aria-hidden="true" />

            <div className="flex items-center gap-1.5">
              {lowBattery ? (
                <BatteryLow className="h-4 w-4 text-[#f07d67]" />
              ) : (
                <Battery className="h-4 w-4 text-[#74c6b8]" />
              )}
              <div className="flex flex-col leading-tight">
                <span className="font-mono text-xs font-semibold tabular-nums text-[#f7f0e2]">
                  {snapshot.solarActive ? 'SOLAR' : `${batteryPct}%`}
                </span>
                <div className="mt-0.5 h-1 w-10 overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full transition-all duration-150"
                    style={{
                      width: `${snapshot.solarActive ? 100 : batteryPct}%`,
                      backgroundColor: snapshot.solarActive
                        ? '#f2c464'
                        : lowBattery
                          ? '#e66c55'
                          : '#6dc2b3',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleLamp}
              aria-label="Alternar lámpara portátil"
              title="Lámpara portátil (L)"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#f7f0e2] transition-colors hover:bg-[#3a332b] cursor-pointer"
              style={{
                backgroundColor: snapshot.lampEnabled
                  ? 'rgba(61, 51, 32, 0.92)'
                  : 'rgba(24, 21, 18, 0.86)',
                border: `1px solid ${
                  snapshot.lampEnabled ? 'rgba(242, 196, 100, 0.5)' : 'rgba(242, 224, 186, 0.22)'
                }`,
              }}
            >
              {snapshot.lampEnabled ? (
                <Lightbulb className="h-4 w-4 text-[#f2c464]" />
              ) : (
                <LightbulbOff className="h-4 w-4 text-[#a99e8d]" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenPhone}
              aria-label="Abrir Innteléfono"
              title="Innteléfono (P)"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-bold text-[#f9f0de] transition-colors hover:bg-[#335f63] cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'rgba(38, 76, 80, 0.94)',
                border: '1px solid rgba(116, 198, 184, 0.45)',
              }}
            >
              <Smartphone className="h-4 w-4 text-[#74c6b8]" />
              <span className="hidden sm:inline">Teléfono</span>
            </button>

            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Abrir menú del juego"
              title="Menú completo (Tab)"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold text-[#1c1712] transition-colors hover:bg-[#f0ba5a] cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: '#e5ab47',
              }}
            >
              <LayoutGrid className="h-4 w-4" />
              <span>Menú</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Opciones del juego"
              title="Opciones"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-[#f7f0e2] transition-colors hover:bg-[#3a332b] cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'rgba(24, 21, 18, 0.86)',
                border: '1px solid rgba(242, 224, 186, 0.22)',
              }}
            >
              <Settings className="h-4 w-4 text-[#d8cbb4]" />
              <span className="hidden sm:inline">Opciones</span>
            </button>

            <button
              type="button"
              onClick={onPause}
              aria-label="Pausar juego"
              title="Pausa (Esc)"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#f7f0e2] transition-colors hover:bg-[#3a332b] cursor-pointer"
              style={{
                backgroundColor: 'rgba(24, 21, 18, 0.86)',
                border: '1px solid rgba(242, 224, 186, 0.22)',
              }}
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Transient Toast Feedback */}
      {toast && (
        <div
          className="pointer-events-none mx-auto mb-auto mt-2 max-w-sm rounded-lg px-4 py-2 text-center text-xs font-semibold sm:text-sm"
          style={{
            backgroundColor:
              toast.tone === 'success'
                ? 'rgba(32, 74, 62, 0.94)'
                : toast.tone === 'warn'
                  ? 'rgba(122, 62, 30, 0.94)'
                  : toast.tone === 'error'
                    ? 'rgba(116, 36, 32, 0.94)'
                    : 'rgba(24, 21, 18, 0.92)',
            color: '#f9f2e4',
            border: '1px solid rgba(249, 242, 228, 0.28)',
          }}
        >
          {toast.text}
        </div>
      )}

      {/* Bottom Touch Zone (Joystick Left, Contextual Action Right) */}
      <div className="flex items-end justify-between gap-4 pb-1">
        <Joystick onMove={onMove} />

        {showControlsHint && !snapshot.isBlackout && (
          <div
            className="hidden text-center text-[11px] font-medium text-[#e6dac3]/85 sm:block"
            style={{ textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}
          >
            {!snapshot.ownsCart && snapshot.currentPhase === 0
              ? 'Ayuda en La Bodega o haz chambas gratis para montar tu negocio (250 CUP)'
              : 'WASD mover · E usar · Tab menú · Esc pausa'}
          </div>
        )}

        {snapshot.isBlackout && (
          <div
            className="hidden text-center text-xs font-semibold sm:block"
            style={{ textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}
          >
            {snapshot.cartLit ? (
              <span className="text-[#f2c464]">Bono apagón activo · +25% por venta</span>
            ) : (
              <span className="text-[#f07d67]">
                Sin luz · Recarga lámpara o enciende F3 solar
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onAction}
          disabled={!snapshot.action.enabled}
          className="pointer-events-auto flex h-[88px] w-[88px] flex-col items-center justify-center rounded-full text-center transition-transform active:scale-95 disabled:opacity-45 cursor-pointer sm:h-[96px] sm:w-[96px]"
          style={{
            backgroundColor: snapshot.action.enabled
              ? snapshot.action.kind === 'sell' || snapshot.action.kind === 'buy_cart'
                ? '#e5ab47'
                : snapshot.action.kind === 'restock' || snapshot.action.kind === 'help_bodega'
                  ? '#459ca1'
                  : snapshot.action.kind === 'build'
                    ? '#d26a4f'
                    : snapshot.action.kind === 'risk'
                      ? '#c94236'
                      : snapshot.action.kind === 'pnr'
                        ? '#3f76c4'
                        : snapshot.action.kind === 'visit'
                          ? '#5ea88d'
                          : snapshot.action.kind === 'cupet'
                            ? '#c95136'
                            : snapshot.action.kind === 'malecon'
                              ? '#3ea4b8'
                              : snapshot.action.kind === 'parque'
                                ? '#6ba368'
                                : '#5f8a6e'
              : 'rgba(24, 21, 18, 0.56)',
            color:
              snapshot.action.enabled &&
              (snapshot.action.kind === 'sell' ||
                snapshot.action.kind === 'visit' ||
                snapshot.action.kind === 'buy_cart')
                ? '#1b1713'
                : snapshot.action.enabled
                  ? '#f9f4eb'
                  : '#d8cbb4',
            border: snapshot.action.enabled
              ? '3px solid #f7eedb'
              : '2px solid rgba(242, 224, 186, 0.35)',
          }}
        >
          {snapshot.action.kind === 'sell' || snapshot.action.kind === 'buy_cart' ? (
            <Coffee className="h-6 w-6" />
          ) : snapshot.action.kind === 'restock' || snapshot.action.kind === 'help_bodega' ? (
            <PackagePlus className="h-6 w-6" />
          ) : snapshot.action.kind === 'build' ? (
            <Hammer className="h-6 w-6" />
          ) : snapshot.action.kind === 'visit' ? (
            <Home className="h-6 w-6" />
          ) : snapshot.action.kind === 'risk' ? (
            <ShieldAlert className="h-6 w-6" />
          ) : snapshot.action.kind === 'pnr' ? (
            <Shield className="h-6 w-6" />
          ) : snapshot.action.kind === 'cupet' ? (
            <Fuel className="h-6 w-6" />
          ) : snapshot.action.kind === 'malecon' ? (
            <Video className="h-6 w-6" />
          ) : snapshot.action.kind === 'parque' ? (
            <Music className="h-6 w-6" />
          ) : snapshot.action.kind === 'mercado' ? (
            <ShoppingBag className="h-6 w-6" />
          ) : snapshot.action.kind === 'piquera' ? (
            <Car className="h-6 w-6" />
          ) : snapshot.action.kind === 'extra_plot' ? (
            <Home className="h-6 w-6" />
          ) : snapshot.action.kind === 'service' ? (
            <MapPin className="h-6 w-6" />
          ) : (
            <Battery className="h-6 w-6" />
          )}
          <span className="mt-1 text-[11px] font-bold leading-tight">{snapshot.action.label}</span>
          {snapshot.action.sublabel && (
            <span className="font-mono text-[10px] font-semibold tabular-nums leading-tight">
              {snapshot.action.sublabel}
            </span>
          )}
        </button>
      </div>
    </div>
  );
};
