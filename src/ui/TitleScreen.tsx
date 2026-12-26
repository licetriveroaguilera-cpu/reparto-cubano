import React, { useState } from 'react';
import { ArrowLeft, BookOpen, ListTodo, Play, RotateCcw, Settings } from 'lucide-react';

interface TitleScreenProps {
  onContinue: () => void;
  onOpenIdCard?: () => void;
  onNewGame: () => void;
  onOpenSettings: () => void;
  onOpenRoadmap: () => void;
  hasSavedProgress: boolean;
  savedMoneyCup: number;
  savedPhase: number;
  savedDay: number;
  savedOwnsCart: boolean;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onContinue,
  onOpenIdCard,
  onNewGame,
  onOpenSettings,
  onOpenRoadmap,
  hasSavedProgress,
  savedMoneyCup,
  savedPhase,
  savedDay,
  savedOwnsCart,
}) => {
  const [confirmNew, setConfirmNew] = useState(false);
  const [showHowTo, setShowHowTo] = useState(false);

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col items-start justify-between p-6 sm:p-10">
      {/* Subtle directional gradient scrim strictly for contrast over the live 3D barrio */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'linear-gradient(120deg, rgba(18, 15, 12, 0.84) 0%, rgba(18, 15, 12, 0.52) 42%, rgba(18, 15, 12, 0.14) 100%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md pt-3 sm:pt-6">
        {/* Havana colonial painted sign lockup */}
        <svg
          viewBox="0 0 460 112"
          className="h-auto w-[280px] sm:w-[390px]"
          role="img"
          aria-label="El Reparto 3D"
        >
          <rect
            x="2"
            y="8"
            width="456"
            height="96"
            rx="4"
            fill="#1f3d42"
            stroke="#f0c36a"
            strokeWidth="4"
          />
          <rect
            x="10"
            y="16"
            width="440"
            height="80"
            rx="2"
            fill="none"
            stroke="#f0c36a"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          <text
            x="230"
            y="62"
            textAnchor="middle"
            fill="#f9f0de"
            fontFamily="Bricolage Grotesque, Georgia, serif"
            fontWeight="700"
            fontSize="44"
            letterSpacing="0.5"
          >
            El Reparto 3D
          </text>
          <text
            x="230"
            y="84"
            textAnchor="middle"
            fill="#f0c36a"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="600"
            fontSize="12"
            letterSpacing="3"
          >
            CUBA · VIDA · NEGOCIOS · SOLAR
          </text>
        </svg>

        {showHowTo ? (
          <div
            className="pointer-events-auto mt-5 rounded-xl p-5 text-[#f6efe2]"
            style={{
              backgroundColor: 'rgba(26, 22, 18, 0.94)',
              border: '1px solid rgba(242, 224, 186, 0.24)',
            }}
          >
            <h2 className="font-[var(--font-display)] text-lg font-bold text-[#f9f0de]">
              Cómo empezar desde cero
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#d8cbb4]">
              Arrancas en el barrio con 0 CUP, sin casa y sin negocio. Sube paso a paso:
            </p>
            <ol className="mt-3 space-y-1.5 text-xs text-[#f5ede0]">
              <li>1. Haz chambas gratis en La Bodega, la Ponchera, Pesca o guardia PNR.</li>
              <li>2. Compra tu primera carretilla de café (250 CUP) en la esquina central.</li>
              <li>3. Levanta tu solar: losa (400 CUP), muros con casa propia (800 CUP) y panel solar (1500 CUP).</li>
              <li>4. Escala con vehículos, habilidades, amigos, solares extra o golpes arriesgados.</li>
            </ol>
            <div className="mt-3 border-t border-[#f2e0ba]/15 pt-3 text-[11px] text-[#c9c0b0]">
              WASD o joystick para moverte · E o botón para usar · L lámpara · Tab menú · Esc pausa.
            </div>
            <button
              type="button"
              onClick={() => setShowHowTo(false)}
              className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#352f29] px-4 text-xs font-semibold text-[#f9f0de] hover:bg-[#443d35] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver al menú
            </button>
          </div>
        ) : (
          <>
            <p
              className="mt-4 max-w-sm text-sm leading-relaxed text-[#f5ede0]/92"
              style={{ textWrap: 'balance' }}
            >
              Empieza sin nada en el barrio. Trabaja, monta tu negocio, levanta tu casa y crece en toda la ciudad.
            </p>

            {hasSavedProgress && (
              <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums text-[#f2e0ba]/90">
                <span>Día {savedDay}</span>
                <span aria-hidden="true">·</span>
                <span>{savedMoneyCup} CUP</span>
                <span aria-hidden="true">·</span>
                <span>{savedOwnsCart ? 'Con negocio' : 'Sin negocio'}</span>
                <span aria-hidden="true">·</span>
                <span>{savedPhase >= 2 ? `Casa F${savedPhase}/3` : `Solar F${savedPhase}/3`}</span>
              </div>
            )}

            <div className="pointer-events-auto mt-6 flex w-full max-w-[280px] flex-col gap-2.5">
              {hasSavedProgress ? (
                <button
                  type="button"
                  onClick={onContinue}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-lg bg-[#e5ab47] px-6 text-sm font-bold text-[#1f1a14] transition-colors hover:bg-[#f0ba5a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f9f0de] cursor-pointer whitespace-nowrap"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Continuar partida
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNewGame}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-lg bg-[#e5ab47] px-6 text-sm font-bold text-[#1f1a14] transition-colors hover:bg-[#f0ba5a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f9f0de] cursor-pointer whitespace-nowrap"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Empezar desde cero
                </button>
              )}

              {onOpenIdCard && (
                <button
                  type="button"
                  onClick={onOpenIdCard}
                  className="inline-flex min-h-[42px] w-full items-center justify-center rounded-lg bg-[#1f3d42] px-5 text-xs font-semibold text-[#f9f0de] cursor-pointer"
                >
                  Mi carnet de identidad
                </button>
              )}

              {hasSavedProgress && !confirmNew && (
                <button
                  type="button"
                  onClick={() => setConfirmNew(true)}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#2a241f]/92 px-5 text-xs font-semibold text-[#f6efe2] transition-colors hover:bg-[#3a322b] border border-[#f2e0ba]/20 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#df7d5c]" />
                  Nueva partida
                </button>
              )}

              {hasSavedProgress && confirmNew && (
                <div
                  className="rounded-lg p-3 text-center"
                  style={{
                    backgroundColor: 'rgba(66, 30, 26, 0.94)',
                    border: '1px solid rgba(224, 118, 85, 0.55)',
                  }}
                >
                  <p className="text-[11px] font-semibold text-[#ffe0d9]">
                    ¿Borrar tu progreso y empezar con 0 CUP, sin casa y sin negocio?
                  </p>
                  <div className="mt-2.5 flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmNew(false)}
                      className="min-h-[34px] rounded-md bg-white/10 px-3 text-xs font-semibold text-[#f6efe2] hover:bg-white/20 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmNew(false);
                        onNewGame();
                      }}
                      className="min-h-[34px] rounded-md bg-[#c94236] px-3 text-xs font-bold text-white hover:bg-[#d95044] cursor-pointer"
                    >
                      Empezar
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#2a241f]/90 px-5 text-xs font-semibold text-[#f6efe2] transition-colors hover:bg-[#3a322b] border border-[#f2e0ba]/20 cursor-pointer whitespace-nowrap"
              >
                <Settings className="h-3.5 w-3.5 text-[#f2c464]" />
                Opciones
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowHowTo(true)}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#24201b]/88 px-3 text-xs font-semibold text-[#d8cbb4] transition-colors hover:bg-[#342e28] hover:text-[#f9f0de] border border-[#f2e0ba]/15 cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Cómo jugar
                </button>
                <button
                  type="button"
                  onClick={onOpenRoadmap}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#24201b]/88 px-3 text-xs font-semibold text-[#d8cbb4] transition-colors hover:bg-[#342e28] hover:text-[#f9f0de] border border-[#f2e0ba]/15 cursor-pointer whitespace-nowrap"
                >
                  <ListTodo className="h-3.5 w-3.5" />
                  Hoja de ruta
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Quiet bottom controls line */}
      <div className="relative z-10 text-xs font-medium tracking-wide text-[#f5ede0]/80">
        WASD / Joystick mover · E usar · Tab menú · L lámpara · Esc pausa
      </div>
    </div>
  );
};
