import React from 'react';
import { Palette, X } from 'lucide-react';
import { AVATAR_OPTIONS } from '../data/rpContent';
import { PlayerAppearance } from '../world/barrioBuilder';

interface CharacterEditorModalProps {
  open: boolean;
  playerName: string;
  avatar: PlayerAppearance;
  onClose: () => void;
  onChangeName: (name: string) => void;
  onChangeAvatar: (next: PlayerAppearance) => void;
}

function hexToCss(hex: number): string {
  return `#${hex.toString(16).padStart(6, '0')}`;
}

export const CharacterEditorModal: React.FC<CharacterEditorModalProps> = ({
  open,
  playerName,
  avatar,
  onClose,
  onChangeName,
  onChangeAvatar,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-end p-3 sm:items-center sm:p-5 pointer-events-none"
      onClick={onClose}
    >
      <div
        className="pointer-events-auto w-full max-w-sm rounded-xl p-4 sm:p-5 text-[#f6efe2]"
        style={{
          backgroundColor: 'rgba(28, 25, 22, 0.96)',
          border: '1px solid rgba(242, 224, 186, 0.28)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#f2e0ba]/15 pb-3">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-[#f2c464]" />
            <h2 className="font-[var(--font-display)] text-lg font-bold text-[#f9f0de]">
              Editor de Personaje
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar editor de personaje"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-xs text-[#c9c0b0]">
          Los cambios se aplican al instante sobre tu personaje 3D en el barrio.
        </p>

        <div className="mt-3 space-y-3.5">
          <div>
            <label className="text-[11px] font-semibold text-[#e8dfd0]">Nombre en el reparto</label>
            <input
              type="text"
              maxLength={20}
              value={playerName}
              onChange={(e) => onChangeName(e.target.value)}
              placeholder="Ej. Yosvani"
              className="mt-1 w-full rounded-lg bg-black/35 px-3 py-2 text-sm text-[#f9f0de] outline-none border border-[#f2e0ba]/20 focus:border-[#f2c464]"
            />
          </div>

          <div>
            <span className="text-[11px] font-semibold text-[#e8dfd0]">Tono de piel</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {AVATAR_OPTIONS.skin.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  title={s.label}
                  onClick={() => onChangeAvatar({ ...avatar, skin_hex: s.hex })}
                  className="h-8 w-8 rounded-full transition-transform hover:scale-105 cursor-pointer"
                  style={{
                    backgroundColor: hexToCss(s.hex),
                    border:
                      avatar.skin_hex === s.hex
                        ? '3px solid #f9f0de'
                        : '1px solid rgba(255,255,255,0.25)',
                  }}
                />
              ))}
            </div>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-[#e8dfd0]">Camisa / Guayabera</span>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {AVATAR_OPTIONS.shirt.map((sh) => {
                const active = avatar.shirt_hex === sh.hex;
                return (
                  <button
                    key={sh.label}
                    type="button"
                    onClick={() => onChangeAvatar({ ...avatar, shirt_hex: sh.hex })}
                    className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-medium cursor-pointer"
                    style={{
                      backgroundColor: active ? 'rgba(229,171,71,0.22)' : 'rgba(255,255,255,0.06)',
                      border: active
                        ? '1px solid rgba(229,171,71,0.75)'
                        : '1px solid rgba(255,255,255,0.1)',
                    }}
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-sm border border-black/40"
                      style={{ backgroundColor: hexToCss(sh.hex) }}
                    />
                    <span className="truncate">{sh.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-[#e8dfd0]">Pantalón</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {AVATAR_OPTIONS.pants.map((pa) => (
                <button
                  key={pa.label}
                  type="button"
                  onClick={() => onChangeAvatar({ ...avatar, pants_hex: pa.hex })}
                  className="rounded-md px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
                  style={{
                    backgroundColor:
                      avatar.pants_hex === pa.hex ? hexToCss(pa.hex) : 'rgba(255,255,255,0.08)',
                    border:
                      avatar.pants_hex === pa.hex
                        ? '2px solid #f9f0de'
                        : '1px solid rgba(255,255,255,0.15)',
                  }}
                >
                  {pa.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-[#e8dfd0]">Sombrero / Gorra</span>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {AVATAR_OPTIONS.hat.map((ht) => {
                const active = avatar.hat_hex === ht.hex;
                return (
                  <button
                    key={ht.label}
                    type="button"
                    onClick={() => onChangeAvatar({ ...avatar, hat_hex: ht.hex })}
                    className="rounded-md px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
                    style={{
                      backgroundColor: active ? 'rgba(229,171,71,0.22)' : 'rgba(255,255,255,0.06)',
                      border: active
                        ? '1px solid rgba(229,171,71,0.75)'
                        : '1px solid rgba(255,255,255,0.1)',
                    }}
                  >
                    {ht.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 min-h-[40px] w-full rounded-lg bg-[#e5ab47] text-xs font-bold text-[#1c1712] hover:bg-[#f0ba5a] cursor-pointer"
        >
          Listo
        </button>
      </div>
    </div>
  );
};
