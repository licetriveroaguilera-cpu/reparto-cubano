import React, { useState } from 'react';
import type { Transfer } from '../data/social';

const FRIENDS = ['Yosvani', 'Dayana', 'Reinier', 'Mayelín'];

interface Props {
  myId: string;
  moneyCup: number;
  history: Transfer[];
  onSend: (to: string, amount: number) => void;
}

export const TransferApp: React.FC<Props> = ({ myId, moneyCup, history, onSend }) => {
  const [to, setTo] = useState(FRIENDS[0]);
  const [amount, setAmount] = useState('');
  const value = Number(amount);
  const valid = Number.isInteger(value) && value >= 1 && value <= moneyCup;
  const field = 'min-h-[38px] w-full rounded-lg bg-[#352f29] px-2 text-sm';

  return (
    <div className="space-y-3 p-3 text-[#f6efe2]">
      <p className="rounded-lg bg-black/30 p-2 text-center text-xs">
        Saldo: {Math.floor(moneyCup)} CUP (del juego)<br />Tu ID: <span className="select-all font-mono">{myId}</span>
      </p>
      <label className="block text-xs">
        Enviar a
        <select className={field} value={to} onChange={(e) => setTo(e.target.value)}>
          {FRIENDS.map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label className="block text-xs">
        Cantidad
        <input type="number" className={field} value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>
      <button
        type="button"
        disabled={!valid}
        onClick={() => { onSend(to, value); setAmount(''); }}
        className="min-h-[40px] w-full rounded-lg bg-[#e5ab47] text-sm font-bold text-[#1a1612] cursor-pointer disabled:opacity-40"
      >
        Transferir
      </button>
      <p className="text-[11px] text-[#c9c0b0]">El envío a otros jugadores por su ID llegará con el modo en línea.</p>
      {history.map((t, i) => (
        <p key={i} className="rounded-lg bg-black/30 p-2 text-xs">Día {t.day} · a {t.to} · −{t.amount} CUP</p>
      ))}
    </div>
  );
};
