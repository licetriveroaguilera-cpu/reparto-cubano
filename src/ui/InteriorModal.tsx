import React from 'react';
import {
  BatteryCharging,
  Bed,
  Droplets,
  EyeOff,
  Fan,
  Flame,
  Home,
  Lock,
  Sparkles,
  Tv,
  Unlock,
  Wrench,
  X,
} from 'lucide-react';
import { HOME_FAULTS, HomeFaultId } from '../data/expansionContent';

export interface InteriorContext {
  id: 'own' | 'yosvani' | 'dayana' | 'reinier' | 'mayelin';
  title: string;
  subtitle: string;
  isOwn: boolean;
}

interface InteriorModalProps {
  open: boolean;
  interior: InteriorContext | null;
  moneyCup: number;
  stashCup: number;
  isBlackout: boolean;
  solarActive: boolean;
  charcoalBags: number;
  wantedLevel: number;
  circulado: boolean;
  ownedUpgrades: string[];
  homeFault?: HomeFaultId | null;
  onClose: () => void;
  onRest: () => void;
  onCook: () => void;
  onDrinkCold: () => void;
  onWatchTv: () => void;
  onChargeLamp: () => void;
  onHideOut: () => void;
  onShower?: () => void;
  onRepairFault?: () => void;
  onStashDeposit: (amount: number) => void;
  onStashWithdraw: (amount: number) => void;
}

export const InteriorModal: React.FC<InteriorModalProps> = ({
  open,
  interior,
  moneyCup,
  stashCup,
  isBlackout,
  solarActive,
  charcoalBags,
  wantedLevel,
  circulado,
  ownedUpgrades,
  homeFault,
  onClose,
  onRest,
  onCook,
  onDrinkCold,
  onWatchTv,
  onChargeLamp,
  onHideOut,
  onShower,
  onRepairFault,
  onStashDeposit,
  onStashWithdraw,
}) => {
  if (!open || !interior) return null;
  const activeFaultDef = homeFault ? HOME_FAULTS.find((f) => f.id === homeFault) : undefined;

  const hasFan = ownedUpgrades.includes('up_ventilador') || !interior.isOwn;
  const hasFridge = ownedUpgrades.includes('up_nevera') || !interior.isOwn;
  const hasFogon = ownedUpgrades.includes('up_fogon') || !interior.isOwn;
  const hasTv = ownedUpgrades.includes('up_tv') || !interior.isOwn;
  const hasPower = !isBlackout || solarActive || !interior.isOwn;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(14, 12, 10, 0.8)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl p-5 text-[#f6efe2]"
        style={{
          backgroundColor: hasPower ? '#26211c' : '#181c26',
          border: '1px solid rgba(242, 224, 186, 0.28)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f2e0ba]/15 pb-3">
          <div>
            <h2 className="inline-flex items-center gap-2 font-[var(--font-display)] text-xl font-bold text-[#f9f0de]">
              <Home className="h-5 w-5 text-[#f2c464]" />
              {interior.title}
            </h2>
            <p className="mt-0.5 text-xs text-[#d8cbb4]">
              {interior.subtitle} · {hasPower ? 'Con luz en casa' : 'En apagón interior'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Salir del interior"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Illustrated top-down Cuban living room blueprint */}
        <div
          className="relative mt-4 grid grid-cols-3 gap-2 rounded-lg p-3"
          style={{
            backgroundColor: hasPower ? '#3c3126' : '#1d2433',
            border: '2px solid rgba(242, 224, 186, 0.22)',
          }}
        >
          <button
            type="button"
            onClick={onRest}
            className="flex flex-col items-center justify-center rounded-md bg-black/30 p-3 text-center hover:bg-white/10 cursor-pointer"
          >
            <Bed className="h-5 w-5 text-[#e5ab47]" />
            <span className="mt-1 text-xs font-bold text-[#f9f0de]">Dormir</span>
            <span className="text-[10px] text-[#c9c0b0]">
              {hasFan ? '+55 Energía · Ventilador' : '+35 Energía'}
            </span>
          </button>

          <button
            type="button"
            onClick={onCook}
            className="flex flex-col items-center justify-center rounded-md bg-black/30 p-3 text-center hover:bg-white/10 cursor-pointer"
          >
            <Flame className="h-5 w-5 text-[#df7d5c]" />
            <span className="mt-1 text-xs font-bold text-[#f9f0de]">Cocinar</span>
            <span className="text-[10px] text-[#c9c0b0]">
              {hasFogon && hasPower ? 'Fogón eléctrico' : `${charcoalBags} carbón`}
            </span>
          </button>

          <button
            type="button"
            onClick={onDrinkCold}
            className="flex flex-col items-center justify-center rounded-md bg-black/30 p-3 text-center hover:bg-white/10 cursor-pointer"
          >
            <Droplets className="h-5 w-5 text-[#7cb8e8]" />
            <span className="mt-1 text-xs font-bold text-[#f9f0de]">
              {hasFridge ? 'Agua fría' : 'Tomar agua'}
            </span>
            <span className="text-[10px] text-[#c9c0b0]">
              {hasFridge ? '+45 Agua · Nevera' : '+25 Agua'}
            </span>
          </button>

          <button
            type="button"
            onClick={onWatchTv}
            className="flex flex-col items-center justify-center rounded-md bg-black/30 p-3 text-center hover:bg-white/10 cursor-pointer"
          >
            <Tv className="h-5 w-5 text-[#74c6b8]" />
            <span className="mt-1 text-xs font-bold text-[#f9f0de]">TV / Música</span>
            <span className="text-[10px] text-[#c9c0b0]">
              {hasTv ? '+28 Ánimo · +Segs' : '+14 Ánimo'}
            </span>
          </button>

          <button
            type="button"
            onClick={onChargeLamp}
            className="flex flex-col items-center justify-center rounded-md bg-black/30 p-3 text-center hover:bg-white/10 cursor-pointer"
          >
            <BatteryCharging className="h-5 w-5 text-[#f2c464]" />
            <span className="mt-1 text-xs font-bold text-[#f9f0de]">Cargar equipo</span>
            <span className="text-[10px] text-[#c9c0b0]">
              {hasPower ? 'Batería 100%' : 'Sin corriente'}
            </span>
          </button>

          <button
            type="button"
            onClick={onHideOut}
            disabled={wantedLevel <= 0 && !circulado}
            className="flex flex-col items-center justify-center rounded-md bg-black/30 p-3 text-center hover:bg-white/10 disabled:opacity-45 cursor-pointer"
          >
            <EyeOff className="h-5 w-5 text-[#ff9f90]" />
            <span className="mt-1 text-xs font-bold text-[#f9f0de]">Enconcharse</span>
            <span className="text-[10px] text-[#c9c0b0]">
              {wantedLevel > 0 || circulado ? 'Enfriar alerta PNR' : 'Sin búsqueda'}
            </span>
          </button>

          {onShower && (
            <button
              type="button"
              onClick={onShower}
              className="col-span-3 flex items-center justify-center gap-2 rounded-md bg-black/30 p-2.5 text-xs font-semibold text-[#f9f0de] hover:bg-white/10 cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-[#6dc2b3]" />
              <span>Darse un baño (+48 Higiene · +10 Ánimo)</span>
            </button>
          )}
        </div>

        {/* Occasional realistic Cuban home breakdown */}
        {interior.isOwn && activeFaultDef && onRepairFault && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#52291f]/80 p-3 border border-[#e07655]/45">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ffd6cf]">
                <Wrench className="h-3.5 w-3.5 text-[#f2c464]" />
                Avería en casa: {activeFaultDef.label}
              </p>
              <p className="mt-0.5 text-[11px] text-[#e8cfc9]">{activeFaultDef.description}</p>
            </div>
            <button
              type="button"
              onClick={onRepairFault}
              disabled={moneyCup < activeFaultDef.repairCostCup}
              className="shrink-0 rounded-md bg-[#e5ab47] px-3 py-1.5 text-[11px] font-bold text-[#1c1712] disabled:opacity-45 cursor-pointer"
            >
              Reparar ({activeFaultDef.repairCostCup} CUP)
            </button>
          </div>
        )}

        {/* Installed appliances badge strip */}
        {interior.isOwn && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#d8cbb4]">
            <span className={`inline-flex items-center gap-1 ${hasFan ? 'text-[#74c6b8]' : 'opacity-40'}`}>
              <Fan className="h-3.5 w-3.5" /> Ventilador
            </span>
            <span>·</span>
            <span className={hasFridge ? 'text-[#74c6b8]' : 'opacity-40'}>Nevera</span>
            <span>·</span>
            <span className={hasFogon ? 'text-[#74c6b8]' : 'opacity-40'}>Fogón</span>
            <span>·</span>
            <span className={hasTv ? 'text-[#74c6b8]' : 'opacity-40'}>TV/Equipo</span>
          </div>
        )}

        {/* Safe cash stash (alcancía / bajo el colchón) — immune to PNR arrest confiscation */}
        {interior.isOwn && (
          <div className="mt-4 rounded-lg bg-black/30 p-3.5 border border-[#f2e0ba]/15">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#f9f0de]">
                  Caleta en casa (a salvo de multas PNR)
                </p>
                <p className="font-mono text-[11px] tabular-nums text-[#d8cbb4]">
                  Guardado: <span className="font-semibold text-[#74c6b8]">{stashCup} CUP</span> · En
                  mano: <span className="font-semibold text-[#f2c464]">{moneyCup} CUP</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  disabled={moneyCup < 100}
                  onClick={() => onStashDeposit(100)}
                  className="inline-flex items-center gap-1 rounded-md bg-[#2f7261] px-2.5 py-1.5 text-[11px] font-bold text-[#f9f0de] disabled:opacity-40 cursor-pointer"
                >
                  <Lock className="h-3 w-3" /> Guardar 100
                </button>
                <button
                  type="button"
                  disabled={moneyCup < 500}
                  onClick={() => onStashDeposit(500)}
                  className="inline-flex items-center gap-1 rounded-md bg-[#2f7261] px-2.5 py-1.5 text-[11px] font-bold text-[#f9f0de] disabled:opacity-40 cursor-pointer"
                >
                  <Lock className="h-3 w-3" /> +500
                </button>
                <button
                  type="button"
                  disabled={stashCup < 100}
                  onClick={() => onStashWithdraw(100)}
                  className="inline-flex items-center gap-1 rounded-md bg-[#e5ab47] px-2.5 py-1.5 text-[11px] font-bold text-[#1c1712] disabled:opacity-40 cursor-pointer"
                >
                  <Unlock className="h-3 w-3" /> Sacar 100
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] rounded-lg bg-white/10 px-4 text-xs font-semibold text-[#f9f0de] hover:bg-white/20 cursor-pointer"
          >
            Salir a la calle
          </button>
        </div>
      </div>
    </div>
  );
};
