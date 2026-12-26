import React from 'react';
import { AUCTION_LOCALES, type ExpansionState } from '../data/expansionContent';
import { BUSINESS_MAX_STOCK, BUSINESS_PACK, BUSINESS_TYPES, type Business, type BusinessType } from '../data/business';

interface Props {
  expansion: ExpansionState;
  moneyCup: number;
  onChange: (localeId: string, business: Business, costCup: number) => void;
  onClose: () => void;
}

const btn = 'min-h-[36px] rounded-lg bg-[#352f29] px-3 text-xs font-bold cursor-pointer disabled:opacity-40';

export const BusinessModal: React.FC<Props> = ({ expansion, moneyCup, onChange, onClose }) => {
  const locales = AUCTION_LOCALES.filter((l) => expansion.ownedLocales.includes(l.id));
  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-full w-full max-w-sm overflow-y-auto rounded-xl bg-[#1a1612] p-5 text-[#f6efe2]">
        <h2 className="text-lg font-bold">Mis negocios</h2>
        {locales.length === 0 && <p className="mt-2 text-sm">Primero gana un local en la subasta de locales.</p>}
        {locales.map((local) => {
          const business = expansion.businesses[local.id];
          const def = business && BUSINESS_TYPES[business.type];
          const packCost = def ? def.costCup * BUSINESS_PACK : 0;
          return (
            <div key={local.id} className="mt-3 border-t border-[#f2e0ba]/15 pt-3">
              <p className="text-sm font-semibold">{local.name}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(Object.keys(BUSINESS_TYPES) as BusinessType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`${btn} ${business?.type === type ? 'ring-2 ring-[#f2c464]' : ''}`}
                    disabled={!!business && (business.type === type || business.stock > 0)}
                    onClick={() => onChange(local.id, { type, stock: 0, priceCup: BUSINESS_TYPES[type].fairCup }, 0)}
                  >
                    {BUSINESS_TYPES[type].name}
                  </button>
                ))}
              </div>
              {business && def && (
                <>
                  <p className="mt-2 text-xs">Quedan {business.stock} {def.unit}</p>
                  <button
                    type="button"
                    className={`${btn} mt-1`}
                    disabled={moneyCup < packCost || business.stock + BUSINESS_PACK > BUSINESS_MAX_STOCK}
                    onClick={() => onChange(local.id, { ...business, stock: business.stock + BUSINESS_PACK }, packCost)}
                  >
                    Comprar {BUSINESS_PACK} por {packCost} CUP
                  </button>
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <button type="button" className={btn} aria-label="Bajar precio" disabled={business.priceCup <= 10} onClick={() => onChange(local.id, { ...business, priceCup: business.priceCup - 5 }, 0)}>−</button>
                    <span>Precio {business.priceCup} CUP (normal {def.fairCup})</span>
                    <button type="button" className={btn} aria-label="Subir precio" disabled={business.priceCup >= def.fairCup * 2} onClick={() => onChange(local.id, { ...business, priceCup: business.priceCup + 5 }, 0)}>+</button>
                  </div>
                </>
              )}
            </div>
          );
        })}
        <button type="button" className={`${btn} mt-4 w-full`} onClick={onClose}>Cerrar</button>
      </div>
    </div>
  );
};
