import React, { useState } from 'react';
import {
  Map as MapIcon,
  Minus,
  Monitor,
  Plus,
  Radio,
  RotateCcw,
  Save,
  Settings,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { RadioStationId } from '../data/expansionContent';
import { UserGameSettings } from '../data/gameSettings';

interface SettingsModalProps {
  open: boolean;
  muted: boolean;
  radioStation: RadioStationId;
  zoom: number;
  settings: UserGameSettings;
  onClose: () => void;
  onToggleMute: () => void;
  onChangeRadio: (station: RadioStationId) => void;
  onUpdateSettings: (next: Partial<UserGameSettings>) => void;
  onChangeZoom: (nextZoom: number) => void;
  onSaveNow: () => void;
  onOpenDebug: () => void;
  onResetFromZero: () => void;
}

const RADIO_OPTIONS: Array<{ id: RadioStationId; label: string }> = [
  { id: 'off', label: 'Apagada' },
  { id: 'son', label: 'Son del Reparto' },
  { id: 'malecon', label: 'Malecón Chill' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  muted,
  radioStation,
  zoom,
  settings,
  onClose,
  onToggleMute,
  onChangeRadio,
  onUpdateSettings,
  onChangeZoom,
  onSaveNow,
  onOpenDebug,
  onResetFromZero,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const pct = (v: number) => `${Math.round(v * 100)}%`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(14, 12, 10, 0.78)' }}
      onClick={() => {
        setConfirmReset(false);
        onClose();
      }}
    >
      <div
        className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-xl p-5 text-[#f6efe2]"
        style={{
          backgroundColor: '#231f1b',
          border: '1px solid rgba(242, 224, 186, 0.25)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f2e0ba]/15 pb-3">
          <div>
            <h2 className="inline-flex items-center gap-2 font-[var(--font-display)] text-xl font-bold text-[#f9f0de]">
              <Settings className="h-5 w-5 text-[#e5ab47]" />
              Opciones
            </h2>
            <p className="mt-0.5 text-xs text-[#d8cbb4]">
              Audio, radio en vivo, cámara, gráficos y control de tu partida.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              onClose();
            }}
            aria-label="Cerrar opciones"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#d8cbb4] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Audio & Radio */}
        <section className="mt-4 space-y-3 border-b border-[#f2e0ba]/12 pb-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f2c464]">
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              Audio y Radio
            </h3>
            <button
              type="button"
              onClick={onToggleMute}
              className="min-h-[34px] rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: muted ? '#5c2d27' : '#2f7261',
                color: '#f9f0de',
              }}
            >
              {muted ? 'Sonido silenciado' : 'Sonido activo'}
            </button>
          </div>

          <label className="block">
            <div className="flex justify-between text-xs text-[#d8cbb4]">
              <span>Volumen general</span>
              <span className="font-mono tabular-nums text-[#f9f0de]">{pct(settings.masterVolume)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.masterVolume * 100)}
              onChange={(e) => onUpdateSettings({ masterVolume: Number(e.target.value) / 100 })}
              className="mt-1.5 w-full accent-[#e5ab47] cursor-pointer"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-xs text-[#d8cbb4]">
              <span>Ambiente y radio</span>
              <span className="font-mono tabular-nums text-[#f9f0de]">{pct(settings.ambienceVolume)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.ambienceVolume * 100)}
              onChange={(e) => onUpdateSettings({ ambienceVolume: Number(e.target.value) / 100 })}
              className="mt-1.5 w-full accent-[#74c6b8] cursor-pointer"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-xs text-[#d8cbb4]">
              <span>Efectos y botones</span>
              <span className="font-mono tabular-nums text-[#f9f0de]">{pct(settings.sfxVolume)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.sfxVolume * 100)}
              onChange={(e) => onUpdateSettings({ sfxVolume: Number(e.target.value) / 100 })}
              className="mt-1.5 w-full accent-[#e5ab47] cursor-pointer"
            />
          </label>

          <div>
            <p className="inline-flex items-center gap-1.5 text-xs text-[#d8cbb4]">
              <Radio className="h-3.5 w-3.5 text-[#df7d5c]" />
              Emisora cubana en vivo
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-lg bg-black/25 p-1">
              {RADIO_OPTIONS.map((opt) => {
                const active = radioStation === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeRadio(opt.id)}
                    className="min-h-[34px] rounded-md px-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: active ? '#e5ab47' : 'transparent',
                      color: active ? '#1c1712' : '#d8cbb4',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Camera & Graphics */}
        <section className="mt-4 space-y-3 border-b border-[#f2e0ba]/12 pb-4">
          <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#74c6b8]">
            <Monitor className="h-4 w-4" />
            Pantalla y Cámara
          </h3>

          <div>
            <div className="flex items-center justify-between text-xs text-[#d8cbb4]">
              <span>Zoom de cámara 2.5D</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangeZoom(Math.min(58, zoom + 4))}
                  aria-label="Alejar cámara"
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-white/10 hover:bg-white/20 cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center font-mono tabular-nums text-[#f9f0de]">
                  {Math.round(zoom)}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeZoom(Math.max(16, zoom - 4))}
                  aria-label="Acercar cámara"
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-white/10 hover:bg-white/20 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <input
              type="range"
              min={16}
              max={58}
              value={Math.round(zoom)}
              onChange={(e) => onChangeZoom(Number(e.target.value))}
              className="mt-1.5 w-full accent-[#74c6b8] cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onUpdateSettings({ showMinimap: !settings.showMinimap })}
              className="flex min-h-[40px] items-center justify-between rounded-lg bg-black/25 px-3 text-xs font-semibold hover:bg-white/10 cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 text-[#f6efe2]">
                <MapIcon className="h-3.5 w-3.5 text-[#f2c464]" />
                Minimapa
              </span>
              <span className={settings.showMinimap ? 'text-[#74c6b8]' : 'text-[#a99e8d]'}>
                {settings.showMinimap ? 'Visible' : 'Oculto'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateSettings({ showControlsHint: !settings.showControlsHint })}
              className="flex min-h-[40px] items-center justify-between rounded-lg bg-black/25 px-3 text-xs font-semibold hover:bg-white/10 cursor-pointer"
            >
              <span className="text-[#f6efe2]">Guía rápida</span>
              <span className={settings.showControlsHint ? 'text-[#74c6b8]' : 'text-[#a99e8d]'}>
                {settings.showControlsHint ? 'Visible' : 'Oculta'}
              </span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg bg-black/25 px-3 py-2">
            <div>
              <p className="text-xs font-semibold text-[#f6efe2]">Calidad gráfica</p>
              <p className="text-[11px] text-[#c9c0b0]">Ahorro mejora fluidez en móviles antiguos.</p>
            </div>
            <div className="flex gap-1 rounded-md bg-black/35 p-1">
              <button
                type="button"
                onClick={() => onUpdateSettings({ lowPowerMode: false })}
                className="rounded px-2.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: !settings.lowPowerMode ? '#e5ab47' : 'transparent',
                  color: !settings.lowPowerMode ? '#1c1712' : '#d8cbb4',
                }}
              >
                Normal
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ lowPowerMode: true })}
                className="rounded px-2.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: settings.lowPowerMode ? '#74c6b8' : 'transparent',
                  color: settings.lowPowerMode ? '#1c1712' : '#d8cbb4',
                }}
              >
                Ahorro
              </button>
            </div>
          </div>
        </section>

        {/* Save & Advanced */}
        <section className="mt-4 space-y-2.5">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={onSaveNow}
              className="flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#2f7261] px-4 text-xs font-bold text-[#f9f0de] hover:bg-[#3a8a76] cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Guardar ahora
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDebug();
              }}
              className="flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#352f29] px-4 text-xs font-semibold text-[#f6efe2] hover:bg-[#443d35] cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#d8cbb4]" />
              Panel técnico
            </button>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[#d66654]/40 bg-[#3a221f]/60 px-4 text-xs font-semibold text-[#ffd6cf] hover:bg-[#4e2c28] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Reiniciar partida desde cero
            </button>
          ) : (
            <div className="rounded-lg border border-[#e07655]/55 bg-[#4a241f] p-3 text-center">
              <p className="text-xs font-semibold text-[#ffe0d9]">
                Empezarás con 0 CUP, sin casa y sin negocio. ¿Confirmar?
              </p>
              <div className="mt-2.5 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[36px] rounded-md bg-white/10 px-4 text-xs font-semibold text-[#f6efe2] hover:bg-white/20 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetFromZero();
                    onClose();
                  }}
                  className="min-h-[36px] rounded-md bg-[#c94236] px-4 text-xs font-bold text-white hover:bg-[#d95044] cursor-pointer"
                >
                  Sí, reiniciar
                </button>
              </div>
            </div>
          )}
        </section>

        <div className="mt-4 flex justify-end border-t border-[#f2e0ba]/12 pt-3">
          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              onClose();
            }}
            className="min-h-[40px] rounded-lg bg-[#e5ab47] px-5 text-xs font-bold text-[#1c1712] hover:bg-[#f0ba5a] cursor-pointer"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
};
