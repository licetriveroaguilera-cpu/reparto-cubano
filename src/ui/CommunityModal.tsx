import React, { useState } from 'react';
import { Award, Gavel, Radio, Users, X } from 'lucide-react';
import {
  AUCTION_LOCALES,
  AuctionLocale,
  CLAN_GOALS,
  ClanGoal,
  ExpansionState,
  PADRINO_COMBOS,
  PadrinoCombo,
  RADIO_BULLETINS,
  RadioStationId,
} from '../data/expansionContent';

interface CommunityModalProps {
  open: boolean;
  moneyCup: number;
  expansion: ExpansionState;
  onClose: () => void;
  onNextBulletin: () => void;
  onChangeRadioStation?: (station: RadioStationId) => void;
  onContributeClan: (goal: ClanGoal, amountCup: number) => void;
  onBuyPadrino: (combo: PadrinoCombo) => void;
  onBidLocale: (locale: AuctionLocale) => void;
}

type TabKey = 'radio' | 'clanes' | 'padrinos' | 'subastas';

export const CommunityModal: React.FC<CommunityModalProps> = ({
  open,
  moneyCup,
  expansion,
  onClose,
  onNextBulletin,
  onChangeRadioStation,
  onContributeClan,
  onBuyPadrino,
  onBidLocale,
}) => {
  const [tab, setTab] = useState<TabKey>('radio');
  if (!open) return null;

  const bulletin = RADIO_BULLETINS[expansion.radioIndex % RADIO_BULLETINS.length];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(14, 12, 10, 0.78)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl p-5 text-[#f6efe2]"
        style={{
          backgroundColor: '#1f2326',
          border: '1px solid rgba(242, 224, 186, 0.26)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f2e0ba]/15 pb-3">
          <div>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-[#f9f0de]">
              Radio, Clanes y Subastas
            </h2>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#d8cbb4]">
              Clan: <span className="text-[#74c6b8]">{expansion.clanName}</span> · Saldo:{' '}
              <span className="font-semibold text-[#f2c464]">{moneyCup} CUP</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar comunidad"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation tabs */}
        <div className="mt-4 flex flex-wrap gap-2 border-b border-[#f2e0ba]/12 pb-3">
          {[
            { id: 'radio' as TabKey, label: 'Radio', Icon: Radio },
            { id: 'clanes' as TabKey, label: 'Clanes', Icon: Users },
            { id: 'padrinos' as TabKey, label: 'Padrinos', Icon: Award },
            { id: 'subastas' as TabKey, label: 'Subastas', Icon: Gavel },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: tab === id ? '#e5ab47' : 'rgba(255,255,255,0.08)',
                color: tab === id ? '#1c1712' : '#d8cbb4',
              }}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        {tab === 'radio' && (
          <div className="mt-4 space-y-4">
            <div className="rounded-lg bg-black/35 p-4 border border-[#f2e0ba]/20">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#f2c464]">
                Boletín en el aire · Radio del Reparto
              </p>
              <p className="mt-1.5 text-sm font-semibold leading-relaxed text-[#f9f0de]">
                “{bulletin.headline}”
              </p>
              <p className="mt-1 text-xs text-[#74c6b8]">{bulletin.provinceHint}</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-lg bg-black/25 p-3">
                <p className="text-[10px] text-[#c9c0b0]">Café / Pan</p>
                <p className="font-mono text-base font-bold tabular-nums text-[#f2c464]">
                  {Math.round(bulletin.coffeeMult * 100)}%
                </p>
              </div>
              <div className="rounded-lg bg-black/25 p-3">
                <p className="text-[10px] text-[#c9c0b0]">Combustible</p>
                <p className="font-mono text-base font-bold tabular-nums text-[#ff9b7b]">
                  {Math.round(bulletin.fuelMult * 100)}%
                </p>
              </div>
              <div className="rounded-lg bg-black/25 p-3">
                <p className="text-[10px] text-[#c9c0b0]">Carbón</p>
                <p className="font-mono text-base font-bold tabular-nums text-[#74c6b8]">
                  {Math.round(bulletin.charcoalMult * 100)}%
                </p>
              </div>
              <div className="rounded-lg bg-black/25 p-3">
                <p className="text-[10px] text-[#c9c0b0]">Tasa USD</p>
                <p className="font-mono text-base font-bold tabular-nums text-[#f9f0de]">
                  {bulletin.usdRateCup}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onNextBulletin}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#3d4c52] px-4 text-xs font-semibold text-[#f9f0de] hover:bg-[#4e6168] cursor-pointer"
              >
                <Radio className="h-4 w-4 text-[#f2c464]" />
                Sintonizar siguiente boletín
              </button>

              {onChangeRadioStation &&
                (
                  [
                    { id: 'son', label: 'Son del Reparto' },
                    { id: 'malecon', label: 'Malecón Chill' },
                    { id: 'off', label: 'Silenciar música' },
                  ] as Array<{ id: RadioStationId; label: string }>
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onChangeRadioStation(st.id)}
                    className="min-h-[36px] rounded-lg px-3 text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor:
                        expansion.radioStation === st.id ? '#e5ab47' : 'rgba(255,255,255,0.08)',
                      color: expansion.radioStation === st.id ? '#1c1712' : '#d8cbb4',
                    }}
                  >
                    {st.label}
                  </button>
                ))}
            </div>
          </div>
        )}

        {tab === 'clanes' && (
          <div className="mt-4 divide-y divide-[#f2e0ba]/12">
            {CLAN_GOALS.map((g) => {
              const current = expansion.clanContributed[g.id] ?? 0;
              const pct = Math.min(100, Math.round((current / g.targetCup) * 100));
              const done = current >= g.targetCup;
              return (
                <div key={g.id} className="py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#f9f0de]">{g.name}</p>
                      <p className="text-xs text-[#c9c0b0]">{g.description}</p>
                      <p className="mt-0.5 text-[11px] font-semibold text-[#74c6b8]">
                        Beneficio: {g.rewardText}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-[#f2c464]">
                      {current}/{g.targetCup}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full bg-[#74c6b8] transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {!done && (
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        disabled={moneyCup < 100}
                        onClick={() => onContributeClan(g, 100)}
                        className="rounded-md bg-[#2f7261] px-3 py-1.5 text-xs font-semibold text-[#f9f0de] disabled:opacity-40 cursor-pointer"
                      >
                        Aportar 100 CUP
                      </button>
                      <button
                        type="button"
                        disabled={moneyCup < 300}
                        onClick={() => onContributeClan(g, 300)}
                        className="rounded-md bg-[#e5ab47] px-3 py-1.5 text-xs font-bold text-[#1c1712] disabled:opacity-40 cursor-pointer"
                      >
                        Aportar 300 CUP
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {tab === 'padrinos' && (
          <div className="mt-4 space-y-2.5">
            <p className="text-xs text-[#c9c0b0]">
              Apoyos y combos del reparto usando únicamente CUP virtual del juego (sin dinero real ni
              apuestas).
            </p>
            {PADRINO_COMBOS.map((p) => {
              const owned = expansion.ownedPadrinos.includes(p.id);
              return (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-black/30 p-3 border border-[#f2e0ba]/15"
                >
                  <div>
                    <p className="text-sm font-bold text-[#f9f0de]">{p.name}</p>
                    <p className="text-xs text-[#c9c0b0]">{p.description}</p>
                  </div>
                  <button
                    type="button"
                    disabled={owned || moneyCup < p.costCup}
                    onClick={() => onBuyPadrino(p)}
                    className="min-h-[34px] rounded-md px-3 text-xs font-bold disabled:opacity-45 cursor-pointer"
                    style={{
                      backgroundColor: owned ? '#2f7261' : p.badgeColor,
                      color: owned ? '#f9f0de' : '#1c1712',
                    }}
                  >
                    {owned ? 'Activo' : `${p.costCup} CUP`}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'subastas' && (
          <div className="mt-4 space-y-2.5">
            {AUCTION_LOCALES.map((loc) => {
              const owned = expansion.ownedLocales.includes(loc.id);
              const currentBid = expansion.localeBids[loc.id] ?? loc.baseBidCup;
              const nextBid = owned ? currentBid : currentBid + 150;
              return (
                <div
                  key={loc.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-black/30 p-3 border border-[#f2e0ba]/15"
                >
                  <div>
                    <p className="text-sm font-bold text-[#f9f0de]">
                      {loc.name} · <span className="text-[#74c6b8]">{loc.district}</span>
                    </p>
                    <p className="text-xs text-[#c9c0b0]">{loc.description}</p>
                    <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#f2c464]">
                      Renta estimada: +{loc.incomePerDayCup} CUP/día
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={owned || moneyCup < nextBid}
                    onClick={() => onBidLocale(loc)}
                    className="min-h-[36px] rounded-md bg-[#e5ab47] px-3 text-xs font-bold text-[#1c1712] disabled:opacity-45 cursor-pointer"
                  >
                    {owned ? 'Adjudicado' : `Pujar ${nextBid} CUP`}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
