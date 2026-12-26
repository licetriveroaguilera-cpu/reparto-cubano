import React, { useState } from 'react';
import { MAX_PRICE_MULT, type Sale, type Sellable } from '../data/marketplace';

interface Props {
  items: Sellable[];
  sales: Sale[];
  onSell: (itemId: string, priceCup: number) => void;
  onCancel: (saleId: string) => void;
  onBrowse: () => void;
}

const btn = 'min-h-[36px] rounded-lg px-3 text-xs font-bold cursor-pointer';

export const RevolicoApp: React.FC<Props> = ({ items, sales, onSell, onCancel, onBrowse }) => {
  const [prices, setPrices] = useState<Record<string, string>>({});

  return (
    <div className="space-y-3 p-3 text-[#f6efe2]">
      <button type="button" onClick={onBrowse} className={`${btn} w-full bg-[#352f29]`}>
        Ver anuncios para comprar
      </button>
      <p className="text-xs font-bold text-[#f2c464]">Tus cosas</p>
      {items.length === 0 && <p className="text-xs">No tienes nada para vender todavía.</p>}
      {items.map((item) => {
        const price = Number(prices[item.itemId] ?? item.valueCup);
        const valid = Number.isInteger(price) && price >= 10 && price <= Math.round(item.valueCup * MAX_PRICE_MULT);
        return (
          <div key={item.itemId} className="rounded-lg bg-black/30 p-2">
            <p className="text-xs font-semibold">{item.label} × {item.qty}</p>
            <p className="text-[11px] text-[#c9c0b0]">Precio justo {item.valueCup} · máximo {Math.round(item.valueCup * MAX_PRICE_MULT)} CUP</p>
            <div className="mt-1 flex gap-2">
              <input
                type="number"
                aria-label={`Precio de ${item.label}`}
                className="min-h-[36px] w-full min-w-0 rounded-lg bg-[#352f29] px-2 text-sm"
                value={prices[item.itemId] ?? item.valueCup}
                onChange={(e) => setPrices({ ...prices, [item.itemId]: e.target.value })}
              />
              <button type="button" disabled={!valid} onClick={() => onSell(item.itemId, price)} className={`${btn} bg-[#e5ab47] text-[#1a1612] disabled:opacity-40`}>
                Publicar
              </button>
            </div>
          </div>
        );
      })}
      {sales.length > 0 && <p className="text-xs font-bold text-[#f2c464]">Esperando comprador</p>}
      {sales.map((sale) => (
        <div key={sale.id} className="flex items-center justify-between gap-2 rounded-lg bg-black/30 p-2 text-xs">
          <span>{sale.label} · {sale.priceCup} CUP</span>
          <button type="button" onClick={() => onCancel(sale.id)} className={`${btn} bg-[#352f29]`}>Retirar</button>
        </div>
      ))}
    </div>
  );
};
