import React from 'react';
import { Bike, Car, CloudRain, Droplets, ShieldCheck, Sun, Wind, X, Zap } from 'lucide-react';
import {
  ExpansionState,
  VEHICLES,
  WEATHER_DEFS,
  VehicleId,
} from '../data/expansionContent';

interface TransportWeatherModalProps {
  open: boolean;
  moneyCup: number;
  fuelLevel: number;
  lampBattery: number;
  expansion: ExpansionState;
  onClose: () => void;
  onSelectOrBuyVehicle: (id: VehicleId) => void;
  onReinforceRoof: () => void;
  onFillWaterCyclone: () => void;
  onCycleWeather: () => void;
}

export const TransportWeatherModal: React.FC<TransportWeatherModalProps> = ({
  open,
  moneyCup,
  fuelLevel,
  lampBattery,
  expansion,
  onClose,
  onSelectOrBuyVehicle,
  onReinforceRoof,
  onFillWaterCyclone,
  onCycleWeather,
}) => {
  if (!open) return null;

  const weather = WEATHER_DEFS[expansion.weatherId];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(14, 12, 10, 0.78)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl p-5 text-[#f6efe2]"
        style={{
          backgroundColor: '#1f2326',
          border: '1px solid rgba(242, 224, 186, 0.26)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f2e0ba]/15 pb-3">
          <div>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-[#f9f0de]">
              Piqueras, Transporte y Clima
            </h2>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#d8cbb4]">
              Saldo: <span className="font-semibold text-[#f2c464]">{moneyCup} CUP</span> · Gasolina:{' '}
              {Math.round(fuelLevel)}% · Batería: {Math.round(lampBattery)}%
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar piqueras y clima"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Vehicles */}
        <section className="mt-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#d8cbb4]">
            Vehículos de la piquera
          </h3>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {VEHICLES.map((v) => {
              const owned = expansion.ownedVehicles.includes(v.id);
              const active = expansion.activeVehicle === v.id;
              return (
                <div
                  key={v.id}
                  className="flex flex-col justify-between rounded-lg p-3"
                  style={{
                    backgroundColor: active ? 'rgba(229, 171, 71, 0.14)' : 'rgba(0,0,0,0.28)',
                    border: `1px solid ${active ? 'rgba(242, 196, 100, 0.65)' : 'rgba(242, 224, 186, 0.15)'}`,
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#f9f0de]">
                        {v.id === 'bicitaxi' ? (
                          <Bike className="h-4 w-4 text-[#74c6b8]" />
                        ) : v.id === 'motorina' ? (
                          <Zap className="h-4 w-4 text-[#6ba8f2]" />
                        ) : (
                          <Car className="h-4 w-4 text-[#f2c464]" />
                        )}
                        {v.name}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-[#74c6b8]">
                        {v.speed} m/s
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-[#c9c0b0]">
                      {v.description}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-medium text-[#b9c4c8]">
                      Usa: {v.resourceLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectOrBuyVehicle(v.id)}
                      disabled={active || (!owned && moneyCup < v.buyCostCup)}
                      className="min-h-[34px] rounded-md px-3 text-xs font-bold transition-colors disabled:opacity-45 cursor-pointer"
                      style={{
                        backgroundColor: active
                          ? '#2f7261'
                          : owned
                            ? '#3d4c52'
                            : '#e5ab47',
                        color: owned || active ? '#f9f0de' : '#1c1712',
                      }}
                    >
                      {active ? 'En uso' : owned ? 'Usar' : `${v.buyCostCup} CUP`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Weather & Cyclone prep */}
        <section className="mt-5 border-t border-[#f2e0ba]/15 pt-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#d8cbb4]">
              {expansion.weatherId === 'soleado' ? (
                <Sun className="h-4 w-4 text-[#f2c464]" />
              ) : expansion.weatherId === 'ciclon' ? (
                <Wind className="h-4 w-4 text-[#ff8672]" />
              ) : (
                <CloudRain className="h-4 w-4 text-[#7cb8e8]" />
              )}
              Clima y Temporada Ciclónica · {weather.label}
            </h3>
            <button
              type="button"
              onClick={onCycleWeather}
              className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-[#f9f0de] hover:bg-white/20 cursor-pointer"
            >
              Cambiar clima
            </button>
          </div>
          <p className="mt-1.5 text-xs text-[#c9c0b0]">{weather.description}</p>
          <p className="mt-1 font-mono text-[11px] tabular-nums text-[#74c6b8]">
            Visibilidad PNR actual: {Math.round(weather.pnrSightMult * 100)}%
          </p>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={onReinforceRoof}
              disabled={expansion.roofReinforced || moneyCup < 140}
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-left disabled:opacity-50 cursor-pointer"
              style={{
                backgroundColor: expansion.roofReinforced ? 'rgba(47, 114, 97, 0.4)' : 'rgba(0,0,0,0.32)',
                border: '1px solid rgba(242, 224, 186, 0.2)',
              }}
            >
              <span className="flex items-center gap-2 text-xs font-semibold text-[#f9f0de]">
                <ShieldCheck className="h-4 w-4 text-[#74c6b8]" />
                {expansion.roofReinforced ? 'Techo asegurado' : 'Reforzar techo'}
              </span>
              <span className="font-mono text-[11px] font-bold tabular-nums text-[#f2c464]">
                {expansion.roofReinforced ? 'Listo' : '140 CUP'}
              </span>
            </button>

            <button
              type="button"
              onClick={onFillWaterCyclone}
              disabled={expansion.waterStoredForCyclone || moneyCup < 60}
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-left disabled:opacity-50 cursor-pointer"
              style={{
                backgroundColor: expansion.waterStoredForCyclone ? 'rgba(47, 114, 97, 0.4)' : 'rgba(0,0,0,0.32)',
                border: '1px solid rgba(242, 224, 186, 0.2)',
              }}
            >
              <span className="flex items-center gap-2 text-xs font-semibold text-[#f9f0de]">
                <Droplets className="h-4 w-4 text-[#7cb8e8]" />
                {expansion.waterStoredForCyclone ? 'Bidones llenos' : 'Llenar bidones'}
              </span>
              <span className="font-mono text-[11px] font-bold tabular-nums text-[#f2c464]">
                {expansion.waterStoredForCyclone ? 'Listo' : '60 CUP'}
              </span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
