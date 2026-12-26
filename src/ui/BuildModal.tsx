import React from 'react';
import { Check, Hammer, Home, Sun, X } from 'lucide-react';
import { BuildPhase, PHASE_DESCRIPTIONS } from '../data/defaultPlot';
import { HOUSE_UPGRADES, HouseUpgrade } from '../data/expansionContent';

interface BuildModalProps {
  open: boolean;
  moneyCup: number;
  currentPhase: number;
  phases: BuildPhase[];
  ownedUpgrades?: string[];
  onClose: () => void;
  onBuyNext: () => void;
  onBuyUpgrade?: (upgrade: HouseUpgrade) => void;
  onEnterHome?: () => void;
}

export const BuildModal: React.FC<BuildModalProps> = ({
  open,
  moneyCup,
  currentPhase,
  phases,
  ownedUpgrades = [],
  onClose,
  onBuyNext,
  onBuyUpgrade,
  onEnterHome,
}) => {
  if (!open) return null;

  const nextPhase = phases.find((p) => p.phase === currentPhase + 1) ?? null;
  const canAffordNext = nextPhase ? moneyCup >= nextPhase.cost : false;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(14, 12, 10, 0.72)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl p-5 text-[#f6efe2]"
        style={{
          backgroundColor: '#231f1b',
          border: '1px solid rgba(242, 224, 186, 0.25)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f2e0ba]/15 pb-3">
          <div>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-[#f9f0de]">
              {currentPhase >= 2 ? 'Tu Vivienda · Solar #01' : 'Solar #01 · Sin casa aún'}
            </h2>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#d8cbb4]">
              Saldo: <span className="font-semibold text-[#f2c464]">{moneyCup} CUP</span> · Fase {currentPhase}/3
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal de construcción"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 divide-y divide-[#f2e0ba]/12">
          {phases.map((p) => {
            const isNext = nextPhase?.phase === p.phase;
            const isLocked = !p.completed && !isNext;
            return (
              <div
                key={p.id}
                className={`py-3.5 ${isLocked ? 'opacity-55' : ''}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold"
                      style={{
                        backgroundColor: p.completed
                          ? '#2f7261'
                          : isNext
                            ? '#e5ab47'
                            : 'rgba(255,255,255,0.12)',
                        color: p.completed ? '#f7f0e2' : isNext ? '#1c1712' : '#d8cbb4',
                      }}
                    >
                      {p.completed ? <Check className="h-3.5 w-3.5" /> : p.phase}
                    </span>
                    <span className="text-sm font-semibold text-[#f9f0de]">{p.name}</span>
                  </div>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#f2c464]">
                    {p.completed ? 'Completada' : `${p.cost} CUP`}
                  </span>
                </div>
                <p className="mt-1.5 pl-8 text-xs leading-relaxed text-[#d8cbb4]">
                  {PHASE_DESCRIPTIONS[p.id]}
                </p>
              </div>
            );
          })}
        </div>

        {onBuyUpgrade && (
          <div className="mt-5 border-t border-[#f2e0ba]/15 pt-4">
            <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#d8cbb4]">
              <Home className="h-3.5 w-3.5 text-[#74c6b8]" />
              Mejoras interiores de tu casa
            </h3>
            <div className="mt-2.5 space-y-2 max-h-40 overflow-y-auto pr-1">
              {HOUSE_UPGRADES.map((up) => {
                const owned = ownedUpgrades.includes(up.id);
                return (
                  <div
                    key={up.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-black/25 px-3 py-2 border border-[#f2e0ba]/12"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#f9f0de]">
                        {up.name}{' '}
                        <span className="font-normal text-[#74c6b8]">· {up.effectLabel}</span>
                      </p>
                      <p className="truncate text-[10px] text-[#c9c0b0]">{up.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={owned || moneyCup < up.costCup}
                      onClick={() => onBuyUpgrade(up)}
                      className="shrink-0 rounded-md px-2.5 py-1 text-[11px] font-bold disabled:opacity-45 cursor-pointer"
                      style={{
                        backgroundColor: owned ? '#2f7261' : '#e5ab47',
                        color: owned ? '#f9f0de' : '#1c1712',
                      }}
                    >
                      {owned ? 'Instalado' : `${up.costCup}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-[#f2e0ba]/15 pt-4">
          {onEnterHome && currentPhase >= 2 && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEnterHome();
              }}
              className="mr-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#2f7261] px-4 py-2 text-xs font-bold text-[#f9f0de] hover:bg-[#3a8c77] cursor-pointer"
            >
              <Home className="h-4 w-4" />
              Entrar a casa
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold text-[#d8cbb4] hover:bg-white/10 cursor-pointer"
          >
            Cerrar
          </button>

          {nextPhase ? (
            <button
              type="button"
              onClick={onBuyNext}
              disabled={!canAffordNext}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg px-5 py-2 text-xs font-bold text-[#1c1712] transition-colors disabled:opacity-45 cursor-pointer"
              style={{
                backgroundColor: '#e5ab47',
              }}
            >
              <Hammer className="h-4 w-4" />
              <span>
                Construir Fase {nextPhase.phase} ({nextPhase.cost} CUP)
              </span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#74c6b8]">
              <Sun className="h-4 w-4 text-[#f2c464]" />
              <span>Energía solar activa en apagones</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
