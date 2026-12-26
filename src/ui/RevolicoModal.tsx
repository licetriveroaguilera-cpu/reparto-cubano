import React, { useState } from 'react';
import { Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import {
  INITIAL_REVOLICO_LISTINGS,
  REVOLICO_TEMPLATES,
  RevolicoItemKind,
  RevolicoListing,
} from '../data/rpContent';

interface RevolicoModalProps {
  open: boolean;
  moneyCup: number;
  provinceName: string;
  myListings: Array<{
    id: string;
    title: string;
    kind: RevolicoItemKind;
    priceCup: number;
    province: string;
  }>;
  onClose: () => void;
  onBuyListing: (listing: RevolicoListing) => void;
  onPublishListing: (title: string, kind: RevolicoItemKind, priceCup: number) => void;
  onRemoveMyListing: (id: string) => void;
}

export const RevolicoModal: React.FC<RevolicoModalProps> = ({
  open,
  moneyCup,
  provinceName,
  myListings,
  onClose,
  onBuyListing,
  onPublishListing,
  onRemoveMyListing,
}) => {
  const [tab, setTab] = useState<'comprar' | 'publicar'>('comprar');
  const [kind, setKind] = useState<RevolicoItemKind>('charcoal');
  const [title, setTitle] = useState('Saco de carbón vegetal seco');
  const [priceCup, setPriceCup] = useState(85);

  if (!open) return null;

  const combined: RevolicoListing[] = [
    ...myListings.map((m) => ({ ...m, seller: 'Tú', isMine: true })),
    ...INITIAL_REVOLICO_LISTINGS,
  ];

  const handleTemplateChange = (nextKind: RevolicoItemKind) => {
    setKind(nextKind);
    const tpl = REVOLICO_TEMPLATES.find((t) => t.kind === nextKind);
    if (tpl) {
      setTitle(tpl.label);
      setPriceCup(tpl.suggestedCup);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(14, 12, 10, 0.78)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-xl p-5 text-[#f6efe2]"
        style={{
          backgroundColor: '#1e2426',
          border: '1px solid rgba(242, 224, 186, 0.25)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f2e0ba]/15 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-[#f2c464]" />
              <h2 className="font-[var(--font-display)] text-xl font-bold text-[#f9f0de]">
                Revolico del Reparto
              </h2>
            </div>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#d8cbb4]">
              Clasificados locales · Saldo: <strong className="text-[#f2c464]">{moneyCup} CUP</strong> · {provinceName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar mercado Revolico"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-1 rounded-lg bg-black/35 p-1">
          <button
            type="button"
            onClick={() => setTab('comprar')}
            className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              tab === 'comprar' ? 'bg-[#e5ab47] text-[#1c1712]' : 'text-[#d8cbb4] hover:text-white'
            }`}
          >
            Anuncios ({combined.length})
          </button>
          <span className="px-2 text-[11px] text-[#d8cbb4]">Para vender: app Revolico del móvil</span>
        </div>

        {tab === 'comprar' ? (
          <div className="mt-3 divide-y divide-[#f2e0ba]/12">
            {combined.map((item) => {
              const tpl = REVOLICO_TEMPLATES.find((t) => t.kind === item.kind);
              const canBuy = !item.isMine && moneyCup >= item.priceCup;
              return (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#b9c4c8]">
                      <span>{item.province}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.seller}</span>
                      {item.isMine && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#74c6b8]">Tu anuncio</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-[#f9f0de]">{item.title}</h3>
                    {tpl && <p className="text-xs text-[#c9c0b0]">{tpl.effectText}</p>}
                  </div>

                  {item.isMine ? (
                    <button
                      type="button"
                      onClick={() => onRemoveMyListing(item.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#592b27] px-3 py-2 text-xs font-semibold text-[#f9f0de] hover:bg-[#703631] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Quitar</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canBuy}
                      onClick={() => onBuyListing(item)}
                      className="shrink-0 rounded-lg bg-[#e5ab47] px-3.5 py-2 font-mono text-xs font-bold tabular-nums text-[#1c1712] hover:bg-[#f0ba5a] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                    >
                      {item.priceCup} CUP
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 space-y-3.5">
            <div>
              <label className="text-xs font-semibold text-[#e8dfd0]">Categoría / Producto</label>
              <select
                value={kind}
                onChange={(e) => handleTemplateChange(e.target.value as RevolicoItemKind)}
                className="mt-1 w-full rounded-lg bg-black/40 px-3 py-2 text-sm text-[#f9f0de] border border-[#f2e0ba]/20 outline-none"
              >
                {REVOLICO_TEMPLATES.map((t) => (
                  <option key={t.kind} value={t.kind} className="bg-[#1e2426]">
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#e8dfd0]">Título del anuncio</label>
              <input
                type="text"
                maxLength={48}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-lg bg-black/40 px-3 py-2 text-sm text-[#f9f0de] border border-[#f2e0ba]/20 outline-none focus:border-[#f2c464]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#e8dfd0]">Precio (CUP)</label>
              <div className="relative mt-1">
                <Tag className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#f2c464]" />
                <input
                  type="number"
                  min={10}
                  max={5000}
                  value={priceCup}
                  onChange={(e) => setPriceCup(Math.max(10, Math.min(5000, Number(e.target.value) || 10)))}
                  className="w-full rounded-lg bg-black/40 pl-9 pr-3 py-2 font-mono text-sm tabular-nums text-[#f9f0de] border border-[#f2e0ba]/20 outline-none focus:border-[#f2c464]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!title.trim()) return;
                onPublishListing(title.trim(), kind, priceCup);
                setTab('comprar');
              }}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#e5ab47] text-xs font-bold text-[#1c1712] hover:bg-[#f0ba5a] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Publicar anuncio en Revolico</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
