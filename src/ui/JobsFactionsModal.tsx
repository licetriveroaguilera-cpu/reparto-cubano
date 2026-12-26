import React, { useState } from 'react';
import {
  Building2,
  Flame,
  Radio,
  Shield,
  Video,
  X,
} from 'lucide-react';
import { RP_FACTIONS, RoleplayFaction, STATE_JOBS, StateJob } from '../data/rpContent';
import { SaveData } from '../data/defaultPlot';
import { jobRequirement, XP_PER_LEVEL, getPlayerLevel, jobPay } from '../data/progression';
import type { SchoolGrade } from './IdentityModal';

interface JobsFactionsModalProps {
  open: boolean;
  state: SaveData;
  grade?: SchoolGrade;
  totalXp: number;
  onClose: () => void;
  onSelectFaction: (factionId: RoleplayFaction['id']) => void;
  onDoStateJob: (job: StateJob) => void;
  onRecordClip: () => void;
  onCookWithCharcoal: () => void;
}

type ModalTab = 'estado' | 'facciones' | 'recursos';

export const JobsFactionsModal: React.FC<JobsFactionsModalProps> = ({
  open,
  state,
  onClose,
  onSelectFaction,
  grade,
  totalXp,
  onDoStateJob,
  onRecordClip,
  onCookWithCharcoal,
}) => {
  const [tab, setTab] = useState<ModalTab>('estado');
  if (!open) return null;

  const activeFaction = RP_FACTIONS.find((f) => f.id === state.rp.faction_id) ?? RP_FACTIONS[0];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(14, 12, 10, 0.78)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-xl p-5 text-[#f6efe2]"
        style={{
          backgroundColor: '#202226',
          border: '1px solid rgba(242, 224, 186, 0.25)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f2e0ba]/15 pb-3">
          <div>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-[#f9f0de]">
              Empleo, Facciones y Recursos
            </h2>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#d8cbb4]">
              {activeFaction.name} · {state.rp.followers} seguidores · Carbón: {state.rp.charcoal_bags}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal de empleos"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-1 rounded-lg bg-black/35 p-1">
          {(
            [
              { id: 'estado', label: 'Trabajos del Estado' },
              { id: 'facciones', label: 'Facciones RP' },
              { id: 'recursos', label: 'Influencer y Carbón' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex-1 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === t.id
                  ? 'bg-[#e5ab47] text-[#1c1712]'
                  : 'text-[#d8cbb4] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'estado' && (
          <div className="mt-4">
            <p className="text-xs text-[#c9c0b0]">
              Turnos automatizados pagados directamente por el sistema. Pagan poco, pero garantizan CUP para empezar y alquilar.
            </p>
            <p className="mt-3 font-mono text-xs font-bold text-[#f2c464]">
              Nivel {getPlayerLevel(totalXp)} · {totalXp % XP_PER_LEVEL}/{XP_PER_LEVEL} XP
            </p>
            <div className="mt-3 divide-y divide-[#f2e0ba]/12">
              {STATE_JOBS.map((job) => {
                const tired = state.life.needs.energy < job.energyCost;
                const locked = jobRequirement(job.id, grade, getPlayerLevel(totalXp));
                return (
                  <div key={job.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-[#74c6b8]" />
                        <span className="text-sm font-semibold text-[#f9f0de]">{job.name}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#c9c0b0]">{job.shiftDesc}</p>
                      <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#f2c464]">
                        Pago: +{jobPay(job.payCup, state.life.province_id)} CUP · -{job.energyCost} Energía
                      </p>
                      {locked && <p className="mt-0.5 text-[11px] text-[#df7d5c]">{locked}</p>}
                    </div>
                    <button
                      type="button"
                      disabled={tired || locked !== null}
                      onClick={() => onDoStateJob(job)}
                      className="shrink-0 rounded-lg bg-[#e5ab47] px-3.5 py-2 text-xs font-bold text-[#1c1712] hover:bg-[#f0ba5a] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                    >
                      {locked ? 'Bloqueado' : tired ? 'Sin energía' : 'Trabajar'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'facciones' && (
          <div className="mt-4 divide-y divide-[#f2e0ba]/12">
            {RP_FACTIONS.map((fac) => {
              const active = state.rp.faction_id === fac.id;
              return (
                <div key={fac.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Shield className="h-3.5 w-3.5 shrink-0" style={{ color: fac.color }} />
                      <span className="text-sm font-semibold text-[#f9f0de]">{fac.name}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#c9c0b0]">{fac.description}</p>
                    <p className="mt-0.5 text-[11px] font-medium" style={{ color: fac.color }}>
                      {fac.perk}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={active}
                    onClick={() => onSelectFaction(fac.id)}
                    className="shrink-0 rounded-lg px-3 py-2 text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: active ? '#2f7261' : '#343940',
                      color: '#f9f0de',
                    }}
                  >
                    {active ? 'Activa' : 'Entrar'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'recursos' && (
          <div className="mt-4 space-y-4">
            <div className="rounded-lg bg-black/25 p-3.5 border border-[#f2e0ba]/12">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Video className="h-4 w-4 text-[#c988d6]" />
                  <span className="text-sm font-semibold text-[#f9f0de]">
                    Directo / Clip Influencer
                  </span>
                </div>
                <span className="font-mono text-xs tabular-nums text-[#c988d6]">
                  {state.rp.followers} seguidores
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#c9c0b0]">
                Graba el día a día en Cuba (los apagones y los viajes por provincias generan más alcance).
              </p>
              <button
                type="button"
                onClick={onRecordClip}
                className="mt-3 inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#8c4b9e] px-4 py-2 text-xs font-bold text-white hover:bg-[#a159b5] cursor-pointer"
              >
                <Radio className="h-3.5 w-3.5" />
                <span>Publicar directo / clip</span>
              </button>
            </div>

            <div className="rounded-lg bg-black/25 p-3.5 border border-[#f2e0ba]/12">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-[#f08c62]" />
                  <span className="text-sm font-semibold text-[#f9f0de]">
                    Cocinar con carbón vegetal
                  </span>
                </div>
                <span className="font-mono text-xs tabular-nums text-[#f2c464]">
                  {state.rp.charcoal_bags} sacos
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#c9c0b0]">
                Salva el almuerzo cuando hay apagón y no hay corriente ni gas (+45 Hambre, +15 Ánimo).
              </p>
              <button
                type="button"
                disabled={state.rp.charcoal_bags <= 0}
                onClick={onCookWithCharcoal}
                className="mt-3 inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#b85838] px-4 py-2 text-xs font-bold text-white hover:bg-[#cc6644] disabled:opacity-45 cursor-pointer"
              >
                <Flame className="h-3.5 w-3.5" />
                <span>Encender fogón de carbón</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#d8cbb4] border-t border-[#f2e0ba]/12 pt-3">
              <span>Combustible en zona: <strong className="font-mono tabular-nums text-[#f9f0de]">{Math.round(state.rp.fuel_level)}%</strong></span>
              <span>EcoFlow: <strong className={state.rp.ecoflow_owned ? 'text-[#74c6b8]' : 'text-[#a99e8d]'}>{state.rp.ecoflow_owned ? 'Propia' : 'No'}</strong></span>
              <span>Kit solar: <strong className={state.rp.solar_kit_owned ? 'text-[#f2c464]' : 'text-[#a99e8d]'}>{state.rp.solar_kit_owned ? 'Instalado' : 'No'}</strong></span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
