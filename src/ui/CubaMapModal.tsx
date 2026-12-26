import React, { useState } from 'react';
import { Droplets, MapPin, Plane, X, Zap } from 'lucide-react';
import { CUBA_PROVINCES, CubaProvince, getProvinceById } from '../data/cubaProvinces';

interface CubaMapModalProps {
  open: boolean;
  currentProvinceId: string;
  moneyCup: number;
  onClose: () => void;
  onTravel: (provinceId: string) => void;
}

const TIER_META: Record<CubaProvince['tier'], { label: string; color: string }> = {
  base: { label: 'Zona base', color: '#6ec2a4' },
  intermedia: { label: 'Intermedia', color: '#f0c36a' },
  premium: { label: 'Premium', color: '#e47a5e' },
};

export const CubaMapModal: React.FC<CubaMapModalProps> = ({
  open,
  currentProvinceId,
  moneyCup,
  onClose,
  onTravel,
}) => {
  const [selectedId, setSelectedId] = useState(currentProvinceId);
  if (!open) return null;

  const selected = getProvinceById(selectedId);
  const isCurrent = selected.id === currentProvinceId;
  const canAfford = moneyCup >= selected.travelCostCup;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'rgba(12, 14, 18, 0.78)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl p-4 sm:p-5 text-[#f6efe2]"
        style={{
          backgroundColor: '#1f2328',
          border: '1px solid rgba(242, 224, 186, 0.25)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f2e0ba]/15 pb-3">
          <div>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-[#f9f0de]">
              Mapa de Cuba · 16 Territorios
            </h2>
            <p className="mt-0.5 text-xs text-[#c9c0b0]">
              Múdate entre provincias según tu estrategia: alquiler, flujo de ventas, apagones y tasa CUP/USD.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar mapa de Cuba"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Stylized SVG silhouette of Cuba with interactive province nodes */}
        <div
          className="relative mt-4 overflow-hidden rounded-lg border border-[#f2e0ba]/15 p-2"
          style={{ backgroundColor: '#162834' }}
        >
          <svg viewBox="0 0 1000 320" className="h-auto w-full" role="img" aria-label="Mapa interactivo de Cuba">
            {/* Subtle sea grid lines */}
            <line x1="0" y1="80" x2="1000" y2="80" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            <line x1="0" y1="160" x2="1000" y2="160" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            <line x1="0" y1="240" x2="1000" y2="240" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />

            {/* Stylized main island of Cuba */}
            <path
              d="M 55 185 Q 85 152 135 140 Q 185 122 235 112 Q 290 108 345 120 Q 405 130 460 135 Q 515 148 565 155 Q 635 162 700 176 Q 765 182 835 190 Q 905 204 955 232 Q 960 258 915 268 Q 845 276 775 268 Q 715 256 675 232 Q 615 218 555 202 Q 495 196 445 194 Q 385 184 335 168 Q 275 162 215 162 Q 165 170 120 186 Q 78 202 55 185 Z"
              fill="#355d4f"
              stroke="#8bc2a8"
              strokeWidth="2.5"
            />
            {/* Isla de la Juventud */}
            <ellipse
              cx="168"
              cy="226"
              rx="28"
              ry="16"
              fill="#355d4f"
              stroke="#8bc2a8"
              strokeWidth="2"
            />

            {/* Province nodes */}
            {CUBA_PROVINCES.map((p) => {
              const isSel = p.id === selected.id;
              const isHere = p.id === currentProvinceId;
              const tierColor = TIER_META[p.tier].color;
              return (
                <g
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className="cursor-pointer"
                >
                  {isSel && (
                    <circle
                      cx={p.mapX}
                      cy={p.mapY}
                      r="17"
                      fill="none"
                      stroke="#f9f0de"
                      strokeWidth="2.5"
                    />
                  )}
                  <circle
                    cx={p.mapX}
                    cy={p.mapY}
                    r={isHere ? 10 : isSel ? 9 : 7}
                    fill={tierColor}
                    stroke={isHere ? '#fff' : '#1b1d20'}
                    strokeWidth="2"
                  />
                  {(isSel || isHere || p.tier === 'premium') && (
                    <text
                      x={p.mapX}
                      y={p.mapY - 15}
                      textAnchor="middle"
                      fill="#f9f0de"
                      fontSize="13"
                      fontWeight="700"
                      style={{ textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}
                    >
                      {p.name === 'Isla de la Juventud' ? 'I. Juventud' : p.name}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Compact legend */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-2 pb-1 text-[11px] text-[#d8cbb4]">
            <div className="flex items-center gap-4">
              {(['base', 'intermedia', 'premium'] as const).map((tier) => (
                <span key={tier} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: TIER_META[tier].color }}
                  />
                  {TIER_META[tier].label}
                </span>
              ))}
            </div>
            <span className="font-mono tabular-nums">Saldo: {moneyCup} CUP</span>
          </div>
        </div>

        {/* Selected Province Details */}
        <div className="mt-4 flex flex-col justify-between gap-4 border-b border-[#f2e0ba]/15 pb-4 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#d8cbb4]">
              <MapPin className="h-3.5 w-3.5 text-[#f2c464]" />
              <span>{selected.region}</span>
              <span aria-hidden="true">·</span>
              <span style={{ color: TIER_META[selected.tier].color }}>
                {TIER_META[selected.tier].label}
              </span>
              {isCurrent && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#f9f0de]">Tu ubicación actual</span>
                </>
              )}
            </div>
            <h3 className="mt-1 font-[var(--font-display)] text-lg font-bold text-[#f9f0de]">
              {selected.name}
            </h3>
            <p className="mt-0.5 text-xs text-[#c9c0b0]">{selected.specialty}</p>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono tabular-nums text-[#e8dfd0]">
              <span>Alquiler: {selected.dailyRentCup} CUP/día</span>
              <span>Ventas: {Math.round(selected.salesMult * 100)}%</span>
              <span className="inline-flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 text-[#f2c464]" />
                {selected.powerOnSec}s ON / {selected.blackoutSec}s OFF
              </span>
              <span className="inline-flex items-center gap-1">
                <Droplets className="h-3.5 w-3.5 text-[#74c6b8]" />
                Riesgo agua: {Math.round(selected.waterCutRisk * 100)}%
              </span>
              <span>1 USD = {selected.exchangeRate} CUP</span>
            </div>
          </div>

          <button
            type="button"
            disabled={isCurrent || !canAfford}
            onClick={() => onTravel(selected.id)}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg px-5 py-2 text-xs font-bold text-[#1c1712] transition-colors disabled:opacity-45 cursor-pointer whitespace-nowrap"
            style={{ backgroundColor: '#e5ab47' }}
          >
            <Plane className="h-4 w-4" />
            <span>
              {isCurrent
                ? 'Estás aquí'
                : `Viajar (${selected.travelCostCup} CUP)`}
            </span>
          </button>
        </div>

        {/* Scrollable horizontal grid of all 16 provinces for quick mobile tap */}
        <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {CUBA_PROVINCES.map((p) => {
            const active = p.id === selected.id;
            const here = p.id === currentProvinceId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className="flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'rgba(229, 171, 71, 0.2)' : 'rgba(255,255,255,0.04)',
                  border: active
                    ? '1px solid rgba(229, 171, 71, 0.65)'
                    : '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <span className="truncate font-medium text-[#f5ede0]">
                  {p.name === 'Isla de la Juventud' ? 'I. Juventud' : p.name}
                </span>
                <span className="font-mono text-[10px] tabular-nums text-[#c9c0b0]">
                  {here ? 'Aquí' : `${p.dailyRentCup}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
