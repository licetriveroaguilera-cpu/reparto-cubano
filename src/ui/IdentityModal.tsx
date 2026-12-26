import React, { useState } from 'react';
import { CUBA_PROVINCES, getProvinceById } from '../data/cubaProvinces';

export type SchoolGrade = 'noveno' | 'tecnico' | 'doce' | 'universitario';

export interface Identity {
  id: string;
  name: string;
  birthDate: string; // AAAA-MM-DD (del personaje)
  provinceId: string;
  grade: SchoolGrade;
}

export const MIN_AGE = 18;
const MAX_AGE = 90;

const GRADES: Record<SchoolGrade, string> = {
  noveno: '9no grado',
  tecnico: 'Técnico medio',
  doce: '12 grado',
  universitario: 'Universitario',
};

export function getAge(birthDate: string, today = new Date()): number {
  const [y, m, d] = birthDate.split('-').map(Number);
  const pending = today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d);
  return today.getFullYear() - y - (pending ? 1 : 0);
}

function newPlayerId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const code = Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) => chars[n % chars.length]).join('');
  return `RC-${code.slice(0, 4)}-${code.slice(4)}`;
}

interface Props {
  identity: Identity | null; // null = crear personaje
  drivingLicense: boolean;
  onCreate: (identity: Identity) => void;
  onClose: () => void;
}

const field = 'mt-1 min-h-[42px] w-full rounded-lg bg-[#352f29] px-3 text-sm text-[#f9f0de]';
const button = 'min-h-[44px] flex-1 rounded-lg text-sm font-bold cursor-pointer';

export const IdentityModal: React.FC<Props> = ({ identity, drivingLicense, onCreate, onClose }) => {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [provinceId, setProvinceId] = useState('la_habana');
  const [grade, setGrade] = useState<SchoolGrade>('doce');

  const age = birthDate ? getAge(birthDate) : null;
  const ageOk = age !== null && age >= MIN_AGE && age <= MAX_AGE;
  const valid = name.trim().length >= 2 && ageOk;

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-full w-full max-w-sm overflow-y-auto rounded-xl bg-[#1a1612] p-5 text-[#f6efe2]">
        {identity ? (
          <>
            <div className="rounded-lg border-2 border-[#f0c36a] bg-[#1f3d42] p-4">
              <p className="text-[11px] font-semibold tracking-widest text-[#f0c36a]">CARNET DE IDENTIDAD · EL REPARTO</p>
              <p className="mt-2 text-lg font-bold">{identity.name}</p>
              <p className="text-xs">Nacimiento: {identity.birthDate.split('-').reverse().join('/')} · {getAge(identity.birthDate)} años</p>
              <p className="text-xs">Provincia: {getProvinceById(identity.provinceId).name}</p>
              <p className="text-xs">Escolaridad: {GRADES[identity.grade]}</p>
              <p className="text-xs">Licencia de conducción: {drivingLicense ? 'Sí' : 'No'}</p>
              <p className="mt-3 select-all font-mono text-base font-bold text-[#f0c36a]">{identity.id}</p>
            </div>
            <div className="mt-4 flex">
              <button type="button" onClick={onClose} className={`${button} bg-[#352f29]`}>Cerrar</button>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-lg font-bold">Crea tu personaje</h2>
            <label className="mt-3 block text-xs">
              Nombre
              <input className={field} value={name} maxLength={30} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="mt-3 block text-xs">
              Fecha de nacimiento del personaje
              <input type="date" className={field} value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
            </label>
            {age !== null && (
              <p className={`mt-1 text-xs ${ageOk ? 'text-[#6dc2b3]' : 'text-[#df7d5c]'}`}>
                {ageOk ? `Edad: ${age} años` : `El personaje debe tener entre ${MIN_AGE} y ${MAX_AGE} años.`}
              </p>
            )}
            <label className="mt-3 block text-xs">
              Provincia donde apareces
              <select className={field} value={provinceId} onChange={(e) => setProvinceId(e.target.value)}>
                {CUBA_PROVINCES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <label className="mt-3 block text-xs">
              Grado escolar
              <select className={field} value={grade} onChange={(e) => setGrade(e.target.value as SchoolGrade)}>
                {Object.entries(GRADES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={onClose} className={`${button} bg-[#352f29]`}>Volver</button>
              <button
                type="button"
                disabled={!valid}
                onClick={() => onCreate({ id: newPlayerId(), name: name.trim(), birthDate, provinceId, grade })}
                className={`${button} bg-[#e5ab47] text-[#1a1612] disabled:opacity-40`}
              >
                Empezar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
