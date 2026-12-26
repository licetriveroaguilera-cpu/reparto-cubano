import React, { useState } from 'react';
import {
  ArrowLeftRight,
  BedDouble,
  Briefcase,
  Droplets,
  Gift,
  Heart,
  Home,
  Package,
  ShieldCheck,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import { CUBAN_ROLES, getProvinceById, RoleDefinition } from '../data/cubaProvinces';
import { SaveData } from '../data/defaultPlot';
import { LICENSE_COST_CUP, MEAL_COST_CUP, WATER_COST_CUP } from '../gameplay/lifeSystem';
import {
  BARRIO_EVENTS,
  DELIVERY_ROUTES,
  EXTRA_PLOTS,
  ExpansionState,
  FRIEND_DEFS,
  FriendId,
  SKILL_DEFS,
  getSkillLevel,
} from '../data/expansionContent';

interface LifeModalProps {
  open: boolean;
  state: SaveData;
  expansion: ExpansionState;
  onClose: () => void;
  onEat: () => void;
  onDrink: () => void;
  onRest: () => void;
  onBuyLicense: () => void;
  onSelectRole: (role: RoleDefinition) => void;
  onCupToUsd: () => void;
  onUsdToCup: () => void;
  onGiftFriend: (friendId: FriendId) => void;
  onAttendBarrioEvent: () => void;
  onStartDelivery: (deliveryId: string) => void;
  onBuyPlot: (plotId: string) => void;
  onToggleRentPlot: (plotId: string) => void;
  onCollectRents: () => void;
}

type LifeTab = 'vida' | 'skills' | 'oficios' | 'solares' | 'cambio';

export const LifeModal: React.FC<LifeModalProps> = ({
  open,
  state,
  expansion,
  onClose,
  onEat,
  onDrink,
  onRest,
  onBuyLicense,
  onSelectRole,
  onCupToUsd,
  onUsdToCup,
  onGiftFriend,
  onAttendBarrioEvent,
  onStartDelivery,
  onBuyPlot,
  onToggleRentPlot,
  onCollectRents,
}) => {
  const [tab, setTab] = useState<LifeTab>('vida');
  if (!open) return null;

  const prov = getProvinceById(state.life.province_id);
  const needs = state.life.needs;

  const bars: Array<{ label: string; value: number; color: string }> = [
    { label: 'Energía', value: needs.energy, color: '#e5ab47' },
    { label: 'Hambre', value: needs.hunger, color: '#df7d5c' },
    { label: 'Agua', value: needs.water, color: '#6dc2b3' },
    { label: 'Ánimo', value: needs.mood, color: '#8ab8df' },
    { label: 'Higiene', value: expansion.extraNeeds.hygiene, color: '#5ec9d6' },
    { label: 'Social', value: expansion.extraNeeds.social, color: '#f2a7c3' },
    { label: 'Diversión', value: expansion.extraNeeds.fun, color: '#c49bf2' },
    { label: 'Salud', value: expansion.extraNeeds.health, color: '#e66c65' },
  ];

  const activeEvent = BARRIO_EVENTS[expansion.activeEventIndex % BARRIO_EVENTS.length];
  const eventDoneToday = expansion.lastEventDay >= state.life.day;
  const activeDelivery = expansion.activeDeliveryId
    ? DELIVERY_ROUTES.find((d) => d.id === expansion.activeDeliveryId)
    : undefined;
  const totalDailyRent = expansion.ownedPlots
    .filter((id) => expansion.rentedPlots.includes(id))
    .reduce((acc, id) => acc + (EXTRA_PLOTS.find((p) => p.id === id)?.dailyRentCup ?? 0), 0);
  const canCollectRents = totalDailyRent > 0 && expansion.lastRentDay < state.life.day;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(14, 12, 10, 0.76)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl p-5 text-[#f6efe2]"
        style={{
          backgroundColor: '#221f1c',
          border: '1px solid rgba(242, 224, 186, 0.25)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f2e0ba]/15 pb-3">
          <div>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-[#f9f0de]">
              Vida en {prov.name}
            </h2>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#d8cbb4]">
              Día {state.life.day} · {state.player.money_cup} CUP · {state.life.usd_balance} USD
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú de vida"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="mt-3 flex flex-wrap items-center gap-1 rounded-lg bg-black/30 p-1">
          {(
            [
              { id: 'vida', label: 'Sims' },
              { id: 'skills', label: 'Habilidades' },
              { id: 'oficios', label: 'Oficios' },
              { id: 'solares', label: 'Solares' },
              { id: 'cambio', label: 'Cambio' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex-1 rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === t.id
                  ? 'bg-[#e5ab47] text-[#1c1712]'
                  : 'text-[#d8cbb4] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Sims-style Needs & Home Comfort */}
        {tab === 'vida' && (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {bars.map((b) => (
                <div key={b.label}>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#e8dfd0]">{b.label}</span>
                    <span className="font-mono tabular-nums text-[#d8cbb4]">
                      {Math.round(b.value)}%
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full transition-all duration-200"
                      style={{
                        width: `${Math.round(b.value)}%`,
                        backgroundColor: b.value < 25 ? '#dc5c4a' : b.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-[#f2e0ba]/12 pt-3 text-xs text-[#d8cbb4]">
              <span>
                Servicio de agua:{' '}
                <strong className={state.life.water_cut ? 'text-[#f08c62]' : 'text-[#74c6b8]'}>
                  {state.life.water_cut ? 'Corte activo' : 'Red normal'}
                </strong>
              </span>
              <span className="font-mono tabular-nums">
                Tanque: {Math.round(state.life.tank_level)}%
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={onEat}
                className="flex flex-col items-center gap-1 rounded-lg bg-[#342e28] px-2 py-2.5 text-xs font-semibold hover:bg-[#453d35] cursor-pointer"
              >
                <Utensils className="h-4 w-4 text-[#df7d5c]" />
                <span>Comer</span>
                <span className="font-mono text-[10px] tabular-nums text-[#d8cbb4]">
                  -{MEAL_COST_CUP} CUP
                </span>
              </button>
              <button
                type="button"
                onClick={onDrink}
                className="flex flex-col items-center gap-1 rounded-lg bg-[#342e28] px-2 py-2.5 text-xs font-semibold hover:bg-[#453d35] cursor-pointer"
              >
                <Droplets className="h-4 w-4 text-[#6dc2b3]" />
                <span>Agua</span>
                <span className="font-mono text-[10px] tabular-nums text-[#d8cbb4]">
                  -{WATER_COST_CUP} CUP
                </span>
              </button>
              <button
                type="button"
                onClick={onRest}
                className="flex flex-col items-center gap-1 rounded-lg bg-[#342e28] px-2 py-2.5 text-xs font-semibold hover:bg-[#453d35] cursor-pointer"
              >
                <BedDouble className="h-4 w-4 text-[#8ab8df]" />
                <span>Descansar</span>
                <span className="font-mono text-[10px] tabular-nums text-[#d8cbb4]">
                  {state.build_plot.current_phase >= 2 ? 'Casa' : 'Portal'}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 1b: Skills, Relationships, Barrio Events & Delivery Gigs */}
        {tab === 'skills' && (
          <div className="mt-4 space-y-4">
            <div className="space-y-2">
              {SKILL_DEFS.map((sk) => {
                const xp = expansion.skills[sk.id] ?? 0;
                const lvl = getSkillLevel(xp);
                const pct = lvl >= 10 ? 100 : xp % 100;
                return (
                  <div key={sk.id}>
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-[#f9f0de]">
                        {sk.name} · <span className="font-mono text-[#f2c464]">Nv.{lvl}</span>
                      </span>
                      <span className="text-[11px] text-[#c9c0b0]">{sk.perk}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full" style={{ width: `${pct}%`, backgroundColor: sk.color }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[#f2e0ba]/12 pt-3">
              <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#f9f0de]">
                <Heart className="h-3.5 w-3.5 text-[#f2a7c3]" /> Amistad con vecinos
              </p>
              <div className="grid grid-cols-2 gap-2">
                {FRIEND_DEFS.map((fr) => {
                  const val = Math.round(expansion.relationships[fr.id] ?? 0);
                  return (
                    <div
                      key={fr.id}
                      className="rounded-lg bg-black/30 p-2.5 border border-[#f2e0ba]/12"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#f9f0de]">{fr.name}</span>
                        <span className="font-mono text-[11px] text-[#f2a7c3]">{val}%</span>
                      </div>
                      <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full bg-[#f2a7c3]" style={{ width: `${val}%` }} />
                      </div>
                      <button
                        type="button"
                        onClick={() => onGiftFriend(fr.id)}
                        disabled={state.player.money_cup < 25}
                        className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded bg-[#352f29] py-1 text-[10px] font-bold text-[#f9f0de] hover:bg-[#473f37] disabled:opacity-40 cursor-pointer"
                      >
                        <Gift className="h-3 w-3 text-[#f2c464]" /> Regalar café (25)
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 border-t border-[#f2e0ba]/12 pt-3">
              <div className="rounded-lg bg-black/30 p-3 border border-[#f2e0ba]/12">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f2c464]">
                  <Sparkles className="h-3.5 w-3.5" /> {activeEvent.title}
                </p>
                <p className="mt-1 text-[11px] text-[#c9c0b0]">{activeEvent.description}</p>
                <button
                  type="button"
                  disabled={eventDoneToday}
                  onClick={onAttendBarrioEvent}
                  className="mt-2 w-full rounded bg-[#e5ab47] py-1.5 text-[11px] font-bold text-[#1c1712] disabled:opacity-40 cursor-pointer"
                >
                  {eventDoneToday ? 'Ya asististe hoy' : `Participar (+${activeEvent.rewardCup} CUP)`}
                </button>
              </div>

              <div className="rounded-lg bg-black/30 p-3 border border-[#f2e0ba]/12">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#74c6b8]">
                  <Package className="h-3.5 w-3.5" /> Reparto en Motorina
                </p>
                {activeDelivery ? (
                  <p className="mt-1 text-[11px] text-[#e8dfd0]">
                    Entrega activa en <strong>{activeDelivery.targetLabel}</strong> (+{activeDelivery.rewardCup} CUP).
                  </p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {DELIVERY_ROUTES.slice(0, 3).map((dr) => (
                      <button
                        key={dr.id}
                        type="button"
                        onClick={() => onStartDelivery(dr.id)}
                        className="rounded bg-[#2f5259] px-2 py-1 text-[10px] font-bold text-[#f9f0de] hover:bg-[#3d6a73] cursor-pointer"
                      >
                        {dr.district} (+{dr.rewardCup})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Cuban Roleplay Professions */}
        {tab === 'oficios' && (
          <div className="mt-4 divide-y divide-[#f2e0ba]/12">
            {CUBAN_ROLES.map((r) => {
              const unlocked = state.life.unlocked_roles.includes(r.id);
              const active = state.life.role_id === r.id;
              return (
                <div key={r.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#f2c464]" />
                      <span className="text-sm font-semibold text-[#f9f0de]">{r.name}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#c9c0b0]">{r.tagline}</p>
                    <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#9eb5b8]">
                      Ganancia {Math.round(r.priceMult * 100)}%
                      {r.blackoutBonusAdd > 0
                        ? ` · +${Math.round(r.blackoutBonusAdd * 100)}% extra en apagón`
                        : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectRole(r)}
                    disabled={active}
                    className="shrink-0 rounded-lg px-3 py-2 text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: active
                        ? '#2f7261'
                        : unlocked
                          ? '#3a342e'
                          : '#e5ab47',
                      color: active || unlocked ? '#f9f0de' : '#1c1712',
                    }}
                  >
                    {active ? 'Activo' : unlocked ? 'Usar' : `${r.unlockCostCup} CUP`}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 3: Extra Buyable / Rentable Plots */}
        {tab === 'solares' && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-lg bg-black/30 px-3 py-2 text-xs">
              <span className="text-[#d8cbb4]">
                Renta diaria total: <strong className="font-mono text-[#74c6b8]">+{totalDailyRent} CUP</strong>
              </span>
              <button
                type="button"
                onClick={onCollectRents}
                disabled={!canCollectRents}
                className="rounded bg-[#2f7261] px-2.5 py-1 text-[11px] font-bold text-[#f9f0de] disabled:opacity-40 cursor-pointer"
              >
                {canCollectRents ? 'Cobrar rentas' : 'Al día'}
              </button>
            </div>
            {EXTRA_PLOTS.map((plot) => {
              const owned = expansion.ownedPlots.includes(plot.id);
              const rented = expansion.rentedPlots.includes(plot.id);
              return (
                <div
                  key={plot.id}
                  className="flex items-center justify-between gap-3 rounded-lg bg-black/25 p-3 border border-[#f2e0ba]/12"
                >
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#f9f0de]">
                      <Home className="h-3.5 w-3.5 text-[#f2c464]" />
                      {plot.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#c9c0b0]">
                      {plot.district} · Renta +{plot.dailyRentCup} CUP/día
                    </p>
                  </div>
                  {!owned ? (
                    <button
                      type="button"
                      onClick={() => onBuyPlot(plot.id)}
                      disabled={state.player.money_cup < plot.buyCostCup}
                      className="shrink-0 rounded bg-[#e5ab47] px-3 py-1.5 text-xs font-bold text-[#1c1712] disabled:opacity-40 cursor-pointer"
                    >
                      {plot.buyCostCup} CUP
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onToggleRentPlot(plot.id)}
                      className="shrink-0 rounded bg-[#35302a] px-3 py-1.5 text-[11px] font-bold text-[#f9f0de] hover:bg-[#463f37] cursor-pointer"
                    >
                      {rented ? 'En alquiler' : 'Alquilar'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 4: License, Conduct & CUP/USD Exchange */}
        {tab === 'cambio' && (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-[#f2e0ba]/15 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck
                    className={`h-4 w-4 ${
                      state.life.has_license ? 'text-[#74c6b8]' : 'text-[#f08c62]'
                    }`}
                  />
                  <span className="text-sm font-semibold text-[#f9f0de]">
                    {state.life.has_license ? 'Licencia TCP vigente' : 'Sin licencia TCP'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#c9c0b0]">
                  Conducta: <span className="font-mono tabular-nums text-[#f9f0de]">{Math.round(state.life.conduct_score)}/100</span> · Multas recibidas: <span className="font-mono tabular-nums">{state.life.fines_count}</span>
                </p>
              </div>
              {!state.life.has_license && (
                <button
                  type="button"
                  onClick={onBuyLicense}
                  className="shrink-0 rounded-lg bg-[#e5ab47] px-3.5 py-2 text-xs font-bold text-[#1c1712] hover:bg-[#f0ba5a] cursor-pointer whitespace-nowrap"
                >
                  Sacar ({LICENSE_COST_CUP} CUP)
                </button>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ArrowLeftRight className="h-4 w-4 text-[#f2c464]" />
                  <span className="text-sm font-semibold text-[#f9f0de]">
                    Cambio CUP ⇄ USD
                  </span>
                </div>
                <span className="font-mono text-xs tabular-nums text-[#f2c464]">
                  1 USD = {prov.exchangeRate} CUP
                </span>
              </div>
              <p className="mt-1 text-xs text-[#c9c0b0]">
                Protege tus ahorros contra la inflación y el alquiler diario. Tienes{' '}
                <strong className="font-mono tabular-nums text-[#f9f0de]">
                  {state.life.usd_balance} USD
                </strong>
                .
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onCupToUsd}
                  className="rounded-lg bg-[#342e28] px-3 py-2.5 text-xs font-semibold hover:bg-[#443c34] cursor-pointer"
                >
                  Comprar 1 USD (-{prov.exchangeRate} CUP)
                </button>
                <button
                  type="button"
                  onClick={onUsdToCup}
                  className="rounded-lg bg-[#274347] px-3 py-2.5 text-xs font-semibold hover:bg-[#32565b] cursor-pointer"
                >
                  Vender 1 USD (+{prov.exchangeRate} CUP)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
