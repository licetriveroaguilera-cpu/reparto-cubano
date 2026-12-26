import { FullMap } from './FullMap';
import React, { useState } from 'react';
import { Car, Compass, Maximize2, X } from 'lucide-react';
import { MAP_EXTENTS, ROAD_SEGMENTS, WORLD_POIS, WorldPoi } from '../data/worldMap';

export interface MinimapProps {
  playerX: number;
  playerZ: number;
  busX: number;
  busZ: number;
  patrolX: number;
  patrolZ: number;
  taxiX: number;
  taxiZ: number;
  moneyCup: number;
  districtName: string;
  wantedLevel: number;
  circulado: boolean;
  fastTravelCost?: number;
  extraPatrols?: Array<{ x: number; z: number }>;
  onFastTravel: (poi: WorldPoi) => void;
}

const MAP_W = 148;
const MAP_H = 114;

function worldToPct(x: number, z: number): { px: number; pz: number } {
  const px = ((x - MAP_EXTENTS.minX) / (MAP_EXTENTS.maxX - MAP_EXTENTS.minX)) * 100;
  const pz = ((z - MAP_EXTENTS.minZ) / (MAP_EXTENTS.maxZ - MAP_EXTENTS.minZ)) * 100;
  return {
    px: Math.max(0, Math.min(100, px)),
    pz: Math.max(0, Math.min(100, pz)),
  };
}

export const Minimap: React.FC<MinimapProps> = ({
  playerX,
  playerZ,
  busX,
  busZ,
  patrolX,
  patrolZ,
  taxiX,
  taxiZ,
  moneyCup,
  districtName,
  wantedLevel,
  circulado,
  fastTravelCost = 20,
  extraPatrols = [],
  onFastTravel,
}) => {
  const [expanded, setExpanded] = useState(false);

  const playerPos = worldToPct(playerX, playerZ);
  const busPos = worldToPct(busX, busZ);
  const patrolPos = worldToPct(patrolX, patrolZ);
  const taxiPos = worldToPct(taxiX, taxiZ);

  const renderMapSurface = (isLarge: boolean) => (
    <div
      className="relative overflow-hidden rounded-lg"
      style={{
        width: isLarge ? '100%' : `${MAP_W}px`,
        height: isLarge ? '260px' : `${MAP_H}px`,
        backgroundColor: '#2c352a',
        border: `1px solid ${
          wantedLevel > 0
            ? circulado
              ? 'rgba(232, 82, 66, 0.78)'
              : 'rgba(242, 196, 100, 0.65)'
            : 'rgba(242, 224, 186, 0.28)'
        }`,
      }}
    >
      {/* Ocean / Malecón strip (south of z = 38) */}
      <div
        className="absolute bottom-0 left-0 right-0"
        style={{ height: '46%', backgroundColor: '#1b6d82' }}
      />

      {/* Road Grid */}
      {ROAD_SEGMENTS.map((seg, i) => {
        const left = ((seg.x - seg.w / 2 - MAP_EXTENTS.minX) / (MAP_EXTENTS.maxX - MAP_EXTENTS.minX)) * 100;
        const top = ((seg.z - seg.d / 2 - MAP_EXTENTS.minZ) / (MAP_EXTENTS.maxZ - MAP_EXTENTS.minZ)) * 100;
        const wPct = (seg.w / (MAP_EXTENTS.maxX - MAP_EXTENTS.minX)) * 100;
        const hPct = (seg.d / (MAP_EXTENTS.maxZ - MAP_EXTENTS.minZ)) * 100;
        return (
          <div
            key={i}
            className="absolute"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: `${wPct}%`,
              height: `${hPct}%`,
              backgroundColor: '#484a4c',
            }}
          />
        );
      })}

      {/* POIs */}
      {WORLD_POIS.map((poi) => {
        const { px, pz } = worldToPct(poi.x, poi.z);
        const isRisk = poi.kind === 'risk_spot';
        const isFriend = poi.kind === 'friend_house';
        const isPlot = poi.kind === 'extra_plot';
        return (
          <button
            key={poi.id}
            type="button"
            title={`${poi.label} · ${poi.district}`}
            onClick={(e) => {
              e.stopPropagation();
              if (isLarge) {
                onFastTravel(poi);
                setExpanded(false);
              } else {
                setExpanded(true);
              }
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer"
            style={{
              left: `${px}%`,
              top: `${pz}%`,
            }}
          >
            <span
              className="block"
              style={{
                width: isLarge ? (isRisk ? 10 : isPlot ? 9 : 11) : isRisk ? 6 : 7,
                height: isLarge ? (isRisk ? 10 : isPlot ? 9 : 11) : isRisk ? 6 : 7,
                borderRadius: isRisk || isPlot ? '2px' : '9999px',
                transform: isRisk ? 'rotate(45deg)' : undefined,
                backgroundColor: poi.mapColor,
                border: isFriend || isPlot ? '1.5px solid #ffffff' : '1px solid rgba(15,15,15,0.8)',
              }}
            />
            {isLarge && (
              <span
                className="pointer-events-none absolute left-1/2 top-full mt-0.5 -translate-x-1/2 whitespace-nowrap text-[9px] font-semibold text-[#f9f0de]"
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95)' }}
              >
                {poi.shortLabel}
              </span>
            )}
          </button>
        );
      })}

      {/* Moving vehicles */}
      <div
        className="pointer-events-none absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-[#f2e8d2]"
        style={{ left: `${busPos.px}%`, top: `${busPos.pz}%` }}
        title="Guagua"
      />
      <div
        className="pointer-events-none absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-[#5aa0ff]"
        style={{ left: `${patrolPos.px}%`, top: `${patrolPos.pz}%` }}
        title="Patrulla PNR"
      />
      {extraPatrols.map((ep, idx) => {
        const epos = worldToPct(ep.x, ep.z);
        return (
          <div
            key={`ep_${idx}`}
            className="pointer-events-none absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-[#5aa0ff]"
            style={{ left: `${epos.px}%`, top: `${epos.pz}%` }}
            title="Patrulla PNR Autopista"
          />
        );
      })}
      <div
        className="pointer-events-none absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-[#e56254]"
        style={{ left: `${taxiPos.px}%`, top: `${taxiPos.pz}%` }}
        title="Almendrón"
      />

      {/* Player dot */}
      <div
        className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffe16b]"
        style={{
          left: `${playerPos.px}%`,
          top: `${playerPos.pz}%`,
          border: '2px solid #141210',
        }}
      />
    </div>
  );

  return (
    <>
      {/* Compact Corner Radar */}
      <div className="pointer-events-auto hidden sm:flex flex-col items-start gap-1">
        <button
          type="button"
          onClick={() => setExpanded(true)}
          aria-label="Abrir mapa de la ciudad"
          className="relative cursor-pointer"
        >
          {renderMapSurface(false)}
          <span
            className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded bg-black/65 text-[#f6efe2]"
            aria-hidden="true"
          >
            <Maximize2 className="h-3 w-3" />
          </span>
        </button>
        <div className="flex w-[148px] items-center justify-between text-[10px] font-semibold text-[#f3e7d0]" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}>
          <span className="truncate">{districtName}</span>
          {wantedLevel > 0 && (
            <span
              className={`shrink-0 font-mono ${
                circulado ? 'text-[#ff8672]' : 'text-[#f2c464]'
              }`}
            >
              {circulado ? `Circ. ${wantedLevel}/3` : 'Prófugo'}
            </span>
          )}
        </div>
      </div>

      {/* Mobile compact map button */}
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="pointer-events-auto inline-flex sm:hidden h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-[#f6efe2] cursor-pointer"
        style={{
          backgroundColor: 'rgba(24, 21, 18, 0.85)',
          border: '1px solid rgba(242, 224, 186, 0.25)',
        }}
      >
        <Compass className="h-3.5 w-3.5 text-[#f2c464]" />
        <span className="max-w-[96px] truncate">{districtName}</span>
      </button>

      {/* Expanded City Map & Fast Travel Modal */}
      {expanded && (
        <div
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(14, 12, 10, 0.82)' }}
          onClick={() => setExpanded(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl p-5 text-[#f6efe2]"
            style={{
              backgroundColor: '#1e2426',
              border: '1px solid rgba(242, 224, 186, 0.26)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#f2e0ba]/15 pb-3">
              <div>
                <h2 className="font-[var(--font-display)] text-lg font-bold text-[#f9f0de]">
                  Plano del Reparto · 1000 × 1000 m
                </h2>
                <p className="font-mono text-xs tabular-nums text-[#d8cbb4]">
                  {districtName} · Botella ({fastTravelCost} CUP) · Saldo: {moneyCup} CUP
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Cerrar mapa de ciudad"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <FullMap
              playerX={playerX}
              playerZ={playerZ}
              fastTravelCost={fastTravelCost}
              onTravel={(poi) => {
                onFastTravel(poi);
                setExpanded(false);
              }}
            />
          </div>
        </div>
      )}
    </>
  );
};
