import React, { useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  BatteryWarning,
  Database,
  RefreshCcw,
  RotateCcw,
  X,
  Zap,
  ZapOff,
  Coins,
} from 'lucide-react';
import { saveSystem } from '../core/saveSystem';

interface DebugPanelProps {
  open: boolean;
  isBlackout: boolean;
  schemaVersion: number;
  onClose: () => void;
  onToggleBlackout: () => void;
  onDrainBattery: () => void;
  onRechargeBattery: () => void;
  onAddFunds: () => void;
  onSimulateCorrupt: () => void;
  onSimulateMigration: () => void;
  onResetDefault: () => void;
}

export const DebugPanel: React.FC<DebugPanelProps> = ({
  open,
  isBlackout,
  schemaVersion,
  onClose,
  onToggleBlackout,
  onDrainBattery,
  onRechargeBattery,
  onAddFunds,
  onSimulateCorrupt,
  onSimulateMigration,
  onResetDefault,
}) => {
  const [showJson, setShowJson] = useState(false);

  if (!open) return null;

  const snap = saveSystem.getRawSnapshot();
  let formatted = '';
  if (showJson && snap.main) {
    try {
      formatted = JSON.stringify(JSON.parse(snap.main), null, 2);
    } catch {
      formatted = snap.main;
    }
  }

  return (
    <div
      className="pointer-events-auto fixed right-3 top-28 z-40 w-[min(320px,92vw)] rounded-xl p-4 text-[#f6efe2]"
      style={{
        backgroundColor: 'rgba(26, 23, 20, 0.96)',
        border: '1px solid rgba(242, 224, 186, 0.28)',
      }}
    >
      <div className="flex items-center justify-between border-b border-[#f2e0ba]/15 pb-2.5">
        <div>
          <h3 className="text-sm font-bold text-[#f9f0de]">Debug y Guardado</h3>
          <p className="font-mono text-[11px] tabular-nums text-[#d8cbb4]">
            mvp_save.json · esquema v{schemaVersion}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar panel debug"
          className="flex h-7 w-7 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onToggleBlackout}
          className="flex items-center gap-1.5 rounded-lg bg-[#342e28] px-3 py-2 text-xs font-semibold hover:bg-[#443c34] cursor-pointer"
        >
          {isBlackout ? (
            <Zap className="h-3.5 w-3.5 text-[#f2c464]" />
          ) : (
            <ZapOff className="h-3.5 w-3.5 text-[#f08c62]" />
          )}
          <span>{isBlackout ? 'Volver Luz' : 'Forzar Apagón'}</span>
        </button>

        <button
          type="button"
          onClick={onDrainBattery}
          className="flex items-center gap-1.5 rounded-lg bg-[#342e28] px-3 py-2 text-xs font-semibold hover:bg-[#443c34] cursor-pointer"
        >
          <BatteryWarning className="h-3.5 w-3.5 text-[#f07d67]" />
          <span>Batería 0%</span>
        </button>

        <button
          type="button"
          onClick={onRechargeBattery}
          className="flex items-center gap-1.5 rounded-lg bg-[#342e28] px-3 py-2 text-xs font-semibold hover:bg-[#443c34] cursor-pointer"
        >
          <BatteryCharging className="h-3.5 w-3.5 text-[#74c6b8]" />
          <span>Batería 100%</span>
        </button>

        <button
          type="button"
          onClick={onAddFunds}
          className="flex items-center gap-1.5 rounded-lg bg-[#342e28] px-3 py-2 text-xs font-semibold hover:bg-[#443c34] cursor-pointer"
        >
          <Coins className="h-3.5 w-3.5 text-[#f2c464]" />
          <span>+500 CUP</span>
        </button>

        <button
          type="button"
          onClick={onSimulateCorrupt}
          className="col-span-2 flex items-center justify-center gap-1.5 rounded-lg bg-[#4d2f24] px-3 py-2 text-xs font-semibold hover:bg-[#613b2d] cursor-pointer"
        >
          <AlertTriangle className="h-3.5 w-3.5 text-[#f2b379]" />
          <span>Simular JSON corrupto (.bak)</span>
        </button>

        <button
          type="button"
          onClick={onSimulateMigration}
          className="col-span-2 flex items-center justify-center gap-1.5 rounded-lg bg-[#264144] px-3 py-2 text-xs font-semibold hover:bg-[#315559] cursor-pointer"
        >
          <RefreshCcw className="h-3.5 w-3.5 text-[#80cfd4]" />
          <span>Probar migración v1 → v5</span>
        </button>

        <button
          type="button"
          onClick={() => setShowJson((prev) => !prev)}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-[#2d2925] px-3 py-2 text-xs font-semibold hover:bg-[#3c3631] cursor-pointer"
        >
          <Database className="h-3.5 w-3.5" />
          <span>{showJson ? 'Ocultar JSON' : 'Ver JSON'}</span>
        </button>

        <button
          type="button"
          onClick={onResetDefault}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-[#5e2a27] px-3 py-2 text-xs font-semibold hover:bg-[#753531] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reiniciar</span>
        </button>
      </div>

      {showJson && (
        <pre className="mt-3 max-h-40 overflow-auto rounded-md bg-black/50 p-2 font-mono text-[10px] leading-snug text-[#d8cbb4]">
          {formatted || 'Sin datos guardados'}
        </pre>
      )}
    </div>
  );
};
