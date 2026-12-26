import React, { useState } from 'react';
import { MAP_EXTENTS, ROAD_SEGMENTS, WORLD_POIS, type WorldPoi } from '../data/worldMap';
import { loadExpansionState } from '../data/expansionContent';

type Category = 'casa' | 'trabajo' | 'ocio' | 'servicios' | 'peligro';

const CATEGORIES: Record<Category, [string, string, string]> = {
  casa: ['🏠', 'Casas y solares', '#f2c464'],
  trabajo: ['💼', 'Trabajo y dinero', '#5fd38d'],
  ocio: ['🎉', 'Recreación', '#ff7fbf'],
  servicios: ['🔧', 'Servicios', '#6db8ff'],
  peligro: ['⚠️', 'Policía y riesgo', '#ff6b5b'],
};

const WORK = ['bodega', 'cart', 'mercado', 'cadeca', 'piquera'];
const FUN = ['parque', 'malecon'];
const FUN_IDS = ['poi_cine', 'poi_discoteca', 'poi_parque_citas', 'poi_mascotas', 'poi_aeropuerto', 'poi_coppelia', 'poi_domino'];

function categoryOf(poi: WorldPoi): Category {
  if (['plot', 'extra_plot', 'friend_house'].includes(poi.kind)) return 'casa';
  if (WORK.includes(poi.kind) || poi.id === 'poi_negocios' || poi.id.startsWith('poi_job_')) return 'trabajo';
  if (FUN.includes(poi.kind) || FUN_IDS.includes(poi.id)) return 'ocio';
  if (poi.kind === 'pnr' || poi.kind === 'risk_spot') return 'peligro';
  return 'servicios';
}

interface Props {
  playerX: number;
  playerZ: number;
  fastTravelCost: number;
  onTravel: (poi: WorldPoi) => void;
}

export const FullMap: React.FC<Props> = ({ playerX, playerZ, fastTravelCost, onTravel }) => {
  const [filter, setFilter] = useState<Category | null>(null);
  const [selected, setSelected] = useState<WorldPoi | null>(null);
  const [zoom, setZoom] = useState(true);
  const [owned] = useState(() => loadExpansionState().ownedPlots);

  const mine = (poi: WorldPoi) => poi.kind === 'plot' || owned.some((id) => poi.id === `poi_${id}`);
  const list = WORLD_POIS.filter((poi) => !filter || categoryOf(poi) === filter);
  const span = zoom ? 360 : MAP_EXTENTS.maxX - MAP_EXTENTS.minX;
  const viewBox = zoom
    ? `${(selected?.x ?? playerX) - span / 2} ${(selected?.z ?? playerZ) - span / 2} ${span} ${span}`
    : `${MAP_EXTENTS.minX} ${MAP_EXTENTS.minZ} ${span} ${span}`;
  const size = span / 30;
  const chip = 'min-h-[32px] rounded-lg bg-black/30 px-2 text-[11px] font-semibold cursor-pointer';

  return (
    <div className="mt-3 space-y-2">
      <svg viewBox={viewBox} className="aspect-square w-full rounded-lg bg-[#2c352a]" role="img" aria-label="Mapa del reparto">
        {ROAD_SEGMENTS.map((r, i) => <rect key={i} x={r.x - r.w / 2} y={r.z - r.d / 2} width={r.w} height={r.d} fill="#55585a" />)}
        {list.map((poi) => {
          const [icon, , color] = CATEGORIES[categoryOf(poi)];
          return (
            <g key={poi.id} onClick={() => setSelected(poi)} className="cursor-pointer">
              <title>{poi.label}</title>
              <circle cx={poi.x} cy={poi.z} r={size * (selected?.id === poi.id ? 0.9 : 0.6)} fill={mine(poi) ? '#ffffff' : color} />
              <text x={poi.x} y={poi.z} fontSize={size * 0.75} textAnchor="middle" dominantBaseline="central">{mine(poi) ? '🏠' : icon}</text>
            </g>
          );
        })}
        <text x={-6} y={-90} fontSize={size} textAnchor="middle">🏛️</text>
        <circle cx={playerX} cy={playerZ} r={size * 0.45} fill="#ffe14d" stroke="#000" strokeWidth={size * 0.12} />
      </svg>

      <p className="text-[11px] text-[#c9c0b0]">🟡 Tú · 🏠 en blanco: lo tuyo · 🏛️ Lugares emblemáticos · Toca un icono o una categoría</p>
      <div className="flex flex-wrap gap-1">
        <button type="button" className={chip} onClick={() => setZoom(!zoom)}>{zoom ? '🔍 Ver todo' : '🔍 Acercar'}</button>
        {(Object.keys(CATEGORIES) as Category[]).map((key) => (
          <button key={key} type="button" className={`${chip} ${filter === key ? 'ring-2 ring-white' : ''}`} style={{ color: CATEGORIES[key][2] }} onClick={() => { setFilter(filter === key ? null : key); setSelected(null); }}>
            {CATEGORIES[key][0]} {CATEGORIES[key][1]}
          </button>
        ))}
      </div>

      {selected && (
        <div className="flex items-center justify-between gap-2 rounded-lg bg-[#1f3d42] p-2 text-xs">
          <span><b>{selected.label}</b><br />{selected.district} · a {Math.round(Math.hypot(selected.x - playerX, selected.z - playerZ))} m</span>
          <button type="button" className={chip} onClick={() => onTravel(selected)}>Ir · {fastTravelCost} CUP</button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-1">
        {list.map((poi) => (
          <button key={poi.id} type="button" className={`${chip} truncate text-left text-[#f9f0de]`} onClick={() => { setSelected(poi); setZoom(true); }}>
            {mine(poi) ? '🏠' : CATEGORIES[categoryOf(poi)][0]} {poi.label}
          </button>
        ))}
      </div>
    </div>
  );
};
