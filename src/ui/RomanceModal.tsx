import React from 'react';
import type { ExpansionState, FriendId } from '../data/expansionContent';

const PEOPLE: Array<{ id: FriendId; name: string }> = [
  { id: 'yosvani', name: 'Yosvani' },
  { id: 'dayana', name: 'Dayana' },
  { id: 'reinier', name: 'Reinier' },
  { id: 'mayelin', name: 'Mayelín' },
];

export const DECLARE_MIN = 70;

export type RomanceAction = 'charlar' | 'regalo' | 'cita' | 'declarar' | 'terminar';

interface Props {
  expansion: ExpansionState;
  day: number;
  moneyCup: number;
  onAction: (action: RomanceAction, id: FriendId) => void;
  onClose: () => void;
}

const btn = 'min-h-[36px] rounded-lg bg-[#352f29] px-3 text-xs font-bold cursor-pointer disabled:opacity-40';

export const RomanceModal: React.FC<Props> = ({ expansion, day, moneyCup, onAction, onClose }) => (
  <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
    <div className="max-h-full w-full max-w-sm overflow-y-auto rounded-xl bg-[#1a1612] p-5 text-[#f6efe2]">
      <h2 className="text-lg font-bold">Amistad y noviazgo</h2>
      {PEOPLE.map(({ id, name }) => {
        const trust = expansion.relationships[id] ?? 0;
        const isPartner = expansion.partner === id;
        return (
          <div key={id} className="mt-3 border-t border-[#f2e0ba]/15 pt-3">
            <p className="text-sm font-semibold">
              {name} {isPartner && '· tu pareja'} <span className="font-mono text-[#f2c464]">{trust}/100</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className={btn} disabled={expansion.lastChatDay[id] === day} onClick={() => onAction('charlar', id)}>
                Charlar
              </button>
              <button type="button" className={btn} disabled={moneyCup < 80} onClick={() => onAction('regalo', id)}>
                Regalo 80 CUP
              </button>
              <button type="button" className={btn} disabled={moneyCup < 150 || trust < 40} onClick={() => onAction('cita', id)}>
                Cita 150 CUP
              </button>
              {isPartner ? (
                <button type="button" className={btn} onClick={() => onAction('terminar', id)}>Terminar</button>
              ) : (
                <button type="button" className={btn} disabled={expansion.partner !== null || trust < DECLARE_MIN} onClick={() => onAction('declarar', id)}>
                  Declararte
                </button>
              )}
            </div>
          </div>
        );
      })}
      <p className="mt-3 text-xs text-[#c9c0b0]">Charlar: una vez al día. Cita: desde 40 de confianza. Declararte: desde {DECLARE_MIN}.</p>
      <button type="button" className={`${btn} mt-3 w-full`} onClick={onClose}>Cerrar</button>
    </div>
  </div>
);
