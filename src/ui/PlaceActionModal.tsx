import React from 'react';
import {
  Anchor,
  BookOpen,
  Briefcase,
  Coffee,
  Crosshair,
  Gamepad2,
  HeartPulse,
  Home,
  IceCream,
  Scissors,
  Sparkles,
  Sun,
  Wifi,
  Wrench,
  X,
} from 'lucide-react';
import { WorldPoi } from '../data/worldMap';
import { EXTRA_PLOTS, ExpansionState, SkillId } from '../data/expansionContent';

export interface PlaceActionModalProps {
  poi: WorldPoi | null;
  moneyCup: number;
  expansion: ExpansionState;
  onClose: () => void;
  onRunOption: (optionId: string, skillGain?: SkillId) => void;
  onBuyPlot: (plotId: string) => void;
  onToggleRentPlot: (plotId: string) => void;
  onCollectRents: () => void;
  currentDay: number;
}

interface PlaceOption {
  id: string;
  label: string;
  detail: string;
  costLabel: string;
  skill?: SkillId;
}

function getPlaceOptions(poiId: string): PlaceOption[] {
  switch (poiId) {
    case 'poi_domino':
      return [
        { id: 'domino_amigos', label: 'Mesa amistosa', detail: '+28 Social · +26 Diversión · +10 Ánimo', costLabel: 'Gratis', skill: 'carisma' },
        { id: 'domino_apuesta', label: 'Partido apostado', detail: 'Gana hasta +95 CUP o pierde 40 CUP · +32 Diversión', costLabel: '40 CUP', skill: 'calle' },
      ];
    case 'poi_guarapo':
      return [
        { id: 'guarapo_vaso', label: 'Vaso de guarapo frío', detail: '+22 Energía · +28 Agua · +12 Ánimo', costLabel: '18 CUP' },
        { id: 'guarapo_jarra', label: 'Jarra pa’ compartir', detail: '+32 Energía · +40 Agua · +20 Social', costLabel: '45 CUP', skill: 'carisma' },
      ];
    case 'poi_cancha':
      return [
        { id: 'cancha_juego', label: 'Echar un juego', detail: '+18 Salud · +30 Diversión · +24 Social', costLabel: 'Gratis' },
        { id: 'cancha_torneo', label: 'Torneo del reparto', detail: '+25 Salud · +35 Diversión · +75 CUP premio', costLabel: '20 CUP', skill: 'calle' },
      ];
    case 'poi_mascotas':
      return [
        { id: 'pet_perro', label: 'Adoptar un perro', detail: 'Te sigue por el barrio', costLabel: '100 CUP' },
        { id: 'pet_gato', label: 'Adoptar un gato', detail: 'Te sigue por el barrio', costLabel: '100 CUP' },
        { id: 'pet_comida', label: 'Dar de comer', detail: 'Llena a tu mascota', costLabel: '20 CUP' },
        { id: 'pet_caricia', label: 'Jugar con tu mascota', detail: '+12 Diversión · +8 Ánimo · ver su hambre', costLabel: 'Gratis' },
      ];
    case 'poi_parque_citas':
      return [
        { id: 'amor_abrir', label: 'Ver a tus amistades', detail: 'Charlar, regalos, citas y noviazgo', costLabel: 'Gratis' },
      ];
    case 'poi_negocios':
      return [
        { id: 'negocio_abrir', label: 'Ver mis negocios', detail: 'Paladar, barbería o tienda', costLabel: 'Gratis' },
        { id: 'casa_abrir', label: 'Diseñar mis casas', detail: 'Construye y decora en tus solares', costLabel: 'Gratis' },
      ];
    case 'poi_job_barrendero':
    case 'poi_job_cartero':
    case 'poi_job_sereno':
    case 'poi_job_cajero_estatal':
    case 'poi_job_electrico':
      return [{ id: 'turno_abrir', label: 'Ver los turnos', detail: 'Haz el turno de este centro', costLabel: 'Gratis' }];
    case 'poi_cine':
      return [
        { id: 'cine_tanda', label: 'Ver una película', detail: '+35 Diversión · +18 Ánimo', costLabel: '40 CUP' },
      ];
    case 'poi_discoteca':
      return [
        { id: 'disco_noche', label: 'Noche de baile', detail: '+40 Diversión · +35 Social · -20 Energía', costLabel: '120 CUP', skill: 'carisma' },
      ];
    case 'poi_aeropuerto':
      return [
        { id: 'aero_vuelos', label: 'Ver vuelos nacionales', detail: 'Elige la provincia en el mapa de Cuba', costLabel: 'Según destino' },
      ];
    case 'poi_coppelia':
      return [
        { id: 'coppelia_ensalada', label: 'Ensalada de 5 bolas', detail: '+30 Hambre · +34 Diversión · +20 Social · +22 Ánimo', costLabel: '55 CUP' },
        { id: 'coppelia_invitar', label: 'Invitar a un vecino', detail: '+38 Social · +15 Confianza con amigos · +28 Ánimo', costLabel: '95 CUP', skill: 'carisma' },
      ];
    case 'poi_etecsa':
      return [
        { id: 'etecsa_directo', label: 'Hacer directo Wi-Fi', detail: '+Seguidores · +CUP · +25 Carisma XP', costLabel: '30 CUP', skill: 'carisma' },
        { id: 'etecsa_curso', label: 'Aprender solar online', detail: '+35 Electricidad XP · +20 Mecánica XP', costLabel: '40 CUP', skill: 'electricidad' },
      ];
    case 'poi_barberia':
      return [
        { id: 'barberia_corte', label: 'Corte clásico cubano', detail: '+45 Higiene · +26 Ánimo · +25 Carisma XP', costLabel: '65 CUP', skill: 'carisma' },
        { id: 'barberia_full', label: 'Afeitado y estilo VIP', detail: '+65 Higiene · +35 Ánimo · +20 Social · +40 Carisma XP', costLabel: '120 CUP', skill: 'carisma' },
      ];
    case 'poi_policlinico':
      return [
        { id: 'medico_consulta', label: 'Consulta y chequeo', detail: '+45 Salud · +15 Higiene', costLabel: '35 CUP' },
        { id: 'medico_medicina', label: 'Combo farmacia', detail: 'Salud al 100% · +20 Energía', costLabel: '90 CUP' },
      ];
    case 'poi_escuela':
      return [
        { id: 'escuela_cocina', label: 'Taller de Cocina', detail: '+45 Cocina XP · +12 Social', costLabel: '45 CUP', skill: 'cocina' },
        { id: 'escuela_mecanica', label: 'Taller de Mecánica', detail: '+45 Mecánica XP', costLabel: '45 CUP', skill: 'mecanica' },
        { id: 'escuela_electricidad', label: 'Curso de Solar', detail: '+45 Electricidad XP', costLabel: '50 CUP', skill: 'electricidad' },
        { id: 'escuela_carisma', label: 'Comunicación y Redes', detail: '+45 Carisma XP · +25 seguidores', costLabel: '50 CUP', skill: 'carisma' },
      ];
    case 'poi_ponchera':
      return [
        { id: 'ponchera_reparar', label: 'Ajustar goma y frenos', detail: '+30 Combustible · +25 Batería · +30 Mecánica XP', costLabel: '55 CUP', skill: 'mecanica' },
        { id: 'ponchera_chamba', label: 'Dar chamba de mecánico', detail: '+105 CUP · +35 Mecánica XP · -12 Energía', costLabel: 'Gratis', skill: 'mecanica' },
      ];
    case 'poi_panaderia':
      return [
        { id: 'pan_dulces', label: 'Café y dulces criollos', detail: '+36 Hambre · +18 Ánimo · +20 Cocina XP', costLabel: '32 CUP', skill: 'cocina' },
        { id: 'pan_stock', label: 'Saco pa’ la carretilla', detail: '+6 Stock para vender · +15 Cocina XP', costLabel: '48 CUP', skill: 'cocina' },
      ];
    case 'poi_playa_este':
      return [
        { id: 'playa_bano', label: 'Baño en el mar', detail: '+55 Higiene · +35 Diversión · +28 Ánimo', costLabel: 'Gratis' },
        { id: 'playa_ranchon', label: 'Ranchón frente al mar', detail: '+38 Hambre · +25 Social · +30 Diversión · +20 Salud', costLabel: '85 CUP', skill: 'carisma' },
      ];
    case 'poi_pesca':
      return [
        { id: 'pesca_sacar', label: 'Tirar la vara', detail: 'Sacas pescado fresco · +22 Diversión · +15 Calle XP', costLabel: 'Gratis', skill: 'calle' },
        { id: 'pesca_vender', label: 'Vender pesca fresca', detail: 'Vende tus peces (+65 CUP c/u) o consigue 1 rápido', costLabel: 'Gratis', skill: 'cocina' },
      ];
    default:
      return [];
  }
}

function getPlaceIcon(poiId: string) {
  switch (poiId) {
    case 'poi_domino': return <Gamepad2 className="h-5 w-5 text-[#6dc2b3]" />;
    case 'poi_guarapo': return <Coffee className="h-5 w-5 text-[#7db84f]" />;
    case 'poi_cancha': return <Crosshair className="h-5 w-5 text-[#e5ab47]" />;
    case 'poi_coppelia': return <IceCream className="h-5 w-5 text-[#f2a7c3]" />;
    case 'poi_etecsa': return <Wifi className="h-5 w-5 text-[#4ba3e3]" />;
    case 'poi_barberia': return <Scissors className="h-5 w-5 text-[#e07655]" />;
    case 'poi_policlinico': return <HeartPulse className="h-5 w-5 text-[#e66c65]" />;
    case 'poi_escuela': return <BookOpen className="h-5 w-5 text-[#8ab8df]" />;
    case 'poi_ponchera': return <Wrench className="h-5 w-5 text-[#d99b43]" />;
    case 'poi_panaderia': return <Sparkles className="h-5 w-5 text-[#de8d62]" />;
    case 'poi_playa_este': return <Sun className="h-5 w-5 text-[#4ad0dc]" />;
    case 'poi_pesca': return <Anchor className="h-5 w-5 text-[#5ab8c9]" />;
    default: return <Home className="h-5 w-5 text-[#f2c464]" />;
  }
}

export const PlaceActionModal: React.FC<PlaceActionModalProps> = ({
  poi,
  moneyCup,
  expansion,
  onClose,
  onRunOption,
  onBuyPlot,
  onToggleRentPlot,
  onCollectRents,
  currentDay,
}) => {
  if (!poi) return null;

  const isPlot = poi.kind === 'extra_plot';
  const plotDef = isPlot ? EXTRA_PLOTS.find((p) => p.poiId === poi.id) : undefined;
  const owned = plotDef ? expansion.ownedPlots.includes(plotDef.id) : false;
  const rented = plotDef ? expansion.rentedPlots.includes(plotDef.id) : false;
  const canCollectRent = owned && rented && expansion.lastRentDay < currentDay;
  const options = !isPlot ? getPlaceOptions(poi.id) : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(14, 12, 10, 0.8)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl p-5 text-[#f6efe2]"
        style={{
          backgroundColor: '#211f1c',
          border: '1px solid rgba(242, 224, 186, 0.28)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#f2e0ba]/15 pb-3">
          <div className="flex items-center gap-2.5">
            {getPlaceIcon(poi.id)}
            <div>
              <h2 className="font-[var(--font-display)] text-lg font-bold text-[#f9f0de]">
                {poi.label}
              </h2>
              <p className="font-mono text-[11px] tabular-nums text-[#d8cbb4]">
                {poi.district} · Saldo: {moneyCup} CUP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar lugar"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs text-[#cfc5b4]">{poi.description}</p>

        {isPlot && plotDef ? (
          <div className="mt-4 space-y-3">
            <div className="rounded-lg bg-black/30 p-3 text-xs text-[#e8dfd0] border border-[#f2e0ba]/15">
              <div className="flex justify-between">
                <span>Precio del terreno</span>
                <span className="font-mono font-bold text-[#f2c464]">{plotDef.buyCostCup} CUP</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span>Renta diaria al alquilar</span>
                <span className="font-mono font-bold text-[#74c6b8]">+{plotDef.dailyRentCup} CUP / día</span>
              </div>
            </div>

            {!owned ? (
              <button
                type="button"
                onClick={() => onBuyPlot(plotDef.id)}
                disabled={moneyCup < plotDef.buyCostCup}
                className="w-full rounded-lg bg-[#e5ab47] py-2.5 text-sm font-bold text-[#1c1712] hover:bg-[#f0ba5a] disabled:opacity-45 cursor-pointer"
              >
                Comprar terreno ({plotDef.buyCostCup} CUP)
              </button>
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => onToggleRentPlot(plotDef.id)}
                  className="w-full rounded-lg bg-[#35302a] py-2.5 text-xs font-bold text-[#f9f0de] hover:bg-[#463f37] cursor-pointer"
                >
                  {rented ? 'Dejar de alquilar cuarto' : 'Poner en alquiler (ingreso pasivo)'}
                </button>
                {canCollectRent && (
                  <button
                    type="button"
                    onClick={onCollectRents}
                    className="w-full rounded-lg bg-[#2f7261] py-2.5 text-xs font-bold text-[#f9f0de] hover:bg-[#3a8c77] cursor-pointer"
                  >
                    Cobrar alquiler del día (+{plotDef.dailyRentCup} CUP)
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-2">
            {poi.id === 'poi_pesca' && (
              <p className="font-mono text-[11px] text-[#74c6b8]">
                Pescados en mochila: {expansion.fishCaught}
              </p>
            )}
            {options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onRunOption(opt.id, opt.skill)}
                className="flex w-full items-center justify-between gap-3 rounded-lg bg-[#2e2a25] px-3.5 py-3 text-left border border-[#f2e0ba]/12 hover:bg-[#3b362f] cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[#f9f0de]">
                    <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#f2c464]" />
                    <span className="truncate">{opt.label}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#c9c0b0]">{opt.detail}</p>
                </div>
                <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-[#f2c464]">
                  {opt.costLabel}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
