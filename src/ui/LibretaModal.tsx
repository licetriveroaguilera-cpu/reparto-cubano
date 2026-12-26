import React, { useEffect, useState } from 'react';
import { BookOpen, Clock, ShoppingCart, TrendingUp, X } from 'lucide-react';
import { ExpansionState, LIBRETA_ITEMS, LibretaItem } from '../data/expansionContent';

interface LibretaModalProps {
  open: boolean;
  day: number;
  moneyCup: number;
  expansion: ExpansionState;
  onClose: () => void;
  onCompleteQueue: () => void;
  onBuyLibretaItem: (item: LibretaItem, resellNow: boolean) => void;
}

export const LibretaModal: React.FC<LibretaModalProps> = ({
  open,
  day,
  moneyCup,
  expansion,
  onClose,
  onCompleteQueue,
  onBuyLibretaItem,
}) => {
  const [queueRunning, setQueueRunning] = useState(false);
  const [queueProgress, setQueueProgress] = useState(0);

  const isQueueDone = expansion.libretaQueueDoneDay === day;

  useEffect(() => {
    if (!queueRunning) return;
    const id = window.setInterval(() => {
      setQueueProgress((p) => {
        if (p + 12 >= 100) {
          window.clearInterval(id);
          setQueueRunning(false);
          onCompleteQueue();
          return 100;
        }
        return p + 12;
      });
    }, 240);
    return () => window.clearInterval(id);
  }, [queueRunning, onCompleteQueue]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(14, 12, 10, 0.78)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl p-5 text-[#f6efe2]"
        style={{
          backgroundColor: '#231f1b',
          border: '1px solid rgba(242, 224, 186, 0.26)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f2e0ba]/15 pb-3">
          <div>
            <h2 className="inline-flex items-center gap-2 font-[var(--font-display)] text-xl font-bold text-[#f9f0de]">
              <BookOpen className="h-5 w-5 text-[#f2c464]" />
              Libreta y Cola de La Bodega
            </h2>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#d8cbb4]">
              Día {day} · Saldo: <span className="font-semibold text-[#f2c464]">{moneyCup} CUP</span> ·
              Cupo normado diario
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar libreta"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Queue section */}
        <div className="mt-4 rounded-lg bg-black/30 p-3.5 border border-[#f2e0ba]/15">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#f9f0de]">
                {isQueueDone
                  ? '¡Turno listo en ventanilla!'
                  : queueRunning
                    ? 'Avanzando en la cola...'
                    : 'Cola en La Bodega (5 vecinos delante)'}
              </p>
              <p className="text-xs text-[#c9c0b0]">
                {isQueueDone
                  ? 'Puedes comprar tus productos racionados o revenderlos.'
                  : 'Coge tu turno para habilitar la libreta de hoy.'}
              </p>
            </div>
            {!isQueueDone && !queueRunning && (
              <button
                type="button"
                onClick={() => {
                  setQueueProgress(0);
                  setQueueRunning(true);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#e5ab47] px-4 text-xs font-bold text-[#1c1712] cursor-pointer"
              >
                <Clock className="h-4 w-4" />
                Hacer cola
              </button>
            )}
          </div>
          {!isQueueDone && queueRunning && (
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full bg-[#e5ab47] transition-all duration-200"
                style={{ width: `${queueProgress}%` }}
              />
            </div>
          )}
        </div>

        {/* Rationed items */}
        <div className="mt-4 divide-y divide-[#f2e0ba]/12">
          {LIBRETA_ITEMS.map((item) => {
            const boughtToday =
              expansion.libretaDay === day ? expansion.libretaBought[item.id] ?? 0 : 0;
            const remaining = Math.max(0, item.dailyLimit - boughtToday);
            const canBuy = isQueueDone && remaining > 0 && moneyCup >= item.subsidizedCup;
            return (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#f9f0de]">{item.name}</span>
                    <span className="font-mono text-[10px] tabular-nums text-[#74c6b8]">
                      Queda {remaining}/{item.dailyLimit}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#c9c0b0]">{item.note}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => onBuyLibretaItem(item, false)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-[#2f7261] px-2.5 text-xs font-semibold text-[#f9f0de] disabled:opacity-40 cursor-pointer"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    <span className="font-mono tabular-nums">{item.subsidizedCup} CUP</span>
                  </button>
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => onBuyLibretaItem(item, true)}
                    title="Comprar y revender por fuera al instante"
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-[#e5ab47] px-2.5 text-xs font-bold text-[#1c1712] disabled:opacity-40 cursor-pointer"
                  >
                    <TrendingUp className="h-3.5 w-3.5" />
                    <span className="font-mono tabular-nums">
                      +{item.resellCup - item.subsidizedCup}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
