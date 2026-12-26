import React, { useState } from 'react';

export const LICENSE_FEE_CUP = 150;

const QUESTIONS = [
  { q: '¿Por qué lado de la calle se circula en Cuba?', options: ['Izquierdo', 'Derecho', 'Cualquiera'], answer: 1 },
  { q: 'Ante un semáforo en rojo debes…', options: ['Detenerte', 'Tocar el claxon y seguir', 'Acelerar'], answer: 0 },
  { q: 'Si has tomado bebidas alcohólicas…', options: ['Manejas despacio', 'Manejas solo cerca', 'No manejas'], answer: 2 },
];

interface Props {
  moneyCup: number;
  onFinish: (passed: boolean) => void;
  onClose: () => void;
}

export const DrivingExamModal: React.FC<Props> = ({ moneyCup, onFinish, onClose }) => {
  const [answers, setAnswers] = useState<number[]>([]);
  const canPay = moneyCup >= LICENSE_FEE_CUP;
  const complete = QUESTIONS.every((_, i) => answers[i] !== undefined);

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-full w-full max-w-sm overflow-y-auto rounded-xl bg-[#1a1612] p-5 text-[#f6efe2]">
        <h2 className="text-lg font-bold">Licencia de conducción</h2>
        <p className="text-xs text-[#c9c0b0]">
          Necesaria para vehículos de motor. Cada intento cuesta {LICENSE_FEE_CUP} CUP y debes acertar todo.
        </p>
        {QUESTIONS.map((item, i) => (
          <fieldset key={item.q} className="mt-3">
            <legend className="text-sm font-semibold">{item.q}</legend>
            {item.options.map((option, j) => (
              <label key={option} className="flex min-h-[36px] items-center gap-2 text-sm">
                <input
                  type="radio"
                  name={`q${i}`}
                  checked={answers[i] === j}
                  onChange={() => setAnswers((prev) => Object.assign([...prev], { [i]: j }))}
                />
                {option}
              </label>
            ))}
          </fieldset>
        ))}
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={onClose} className="min-h-[44px] flex-1 rounded-lg bg-[#352f29] text-sm font-bold cursor-pointer">
            Cancelar
          </button>
          <button
            type="button"
            disabled={!canPay || !complete}
            onClick={() => onFinish(QUESTIONS.every((item, i) => answers[i] === item.answer))}
            className="min-h-[44px] flex-1 rounded-lg bg-[#e5ab47] text-sm font-bold text-[#1a1612] cursor-pointer disabled:opacity-40"
          >
            {canPay ? 'Pagar y entregar' : 'Te falta dinero'}
          </button>
        </div>
      </div>
    </div>
  );
};
