import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EXTRA_PLOTS, type ExpansionState } from '../data/expansionContent';

export const HOME_SIZE = 8;

// [nombre, icono, precio, color, ancho, alto, fondo]
export const HOME_ITEMS: Record<string, [string, string, number, number, number, number, number]> = {
  pared: ['Pared', '🧱', 40, 0xe8d9b5, 1, 1.6, 1],
  puerta: ['Puerta', '🚪', 120, 0x7a4a2b, 1, 1.4, 0.25],
  ventana: ['Ventana', '🪟', 90, 0x8ad8e8, 1, 0.7, 0.25],
  cama: ['Cama', '🛏️', 350, 0x3ea4b8, 0.9, 0.35, 0.95],
  mesa: ['Mesa', '🍽️', 120, 0x9a6b3f, 0.8, 0.55, 0.8],
  sofa: ['Sofá', '🛋️', 250, 0xc25b4a, 0.9, 0.5, 0.6],
  tv: ['Televisor', '📺', 300, 0x222222, 0.8, 0.6, 0.15],
  nevera: ['Nevera', '🧊', 400, 0xf4f4f0, 0.6, 1.2, 0.6],
  cocina: ['Cocina', '🍳', 280, 0xb8bcc0, 0.9, 0.8, 0.7],
  inodoro: ['Inodoro', '🚽', 180, 0xffffff, 0.45, 0.5, 0.6],
  ducha: ['Ducha', '🚿', 150, 0x6db8d6, 0.8, 1.4, 0.2],
  escaparate: ['Escaparate', '🗄️', 220, 0x6b4a2f, 0.9, 1.3, 0.5],
  ventilador: ['Ventilador', '🌀', 130, 0x9aa5ad, 0.35, 1.1, 0.35],
  planta: ['Planta', '🪴', 30, 0x4d7c42, 0.4, 0.7, 0.4],
};

// Constante para que la vista 3D no se reconstruya en cada actualización del juego
const EMPTY_HOME: string[] = Array(HOME_SIZE * HOME_SIZE).fill('');

const HomeView: React.FC<{ cells: string[] }> = ({ cells }) => {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x26303a);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x665544, 2.2));
    const camera = new THREE.PerspectiveCamera(45, el.clientWidth / el.clientHeight, 0.1, 100);
    camera.position.set(0, 9, 8);
    camera.lookAt(0, 0, 0);

    const house = new THREE.Group();
    const addBox = (w: number, h: number, d: number, color: number, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color }));
      mesh.position.set(x, y, z);
      house.add(mesh);
    };
    addBox(HOME_SIZE, 0.1, HOME_SIZE, 0xb89a74, 0, -0.05, 0);
    cells.forEach((id, i) => {
      const item = HOME_ITEMS[id];
      if (!item) return;
      const [, , , color, w, h, d] = item;
      const x = (i % HOME_SIZE) - HOME_SIZE / 2 + 0.5;
      const z = Math.floor(i / HOME_SIZE) - HOME_SIZE / 2 + 0.5;
      addBox(w, h, d, color, x, id === 'ventana' ? 0.95 : h / 2, z);
    });
    scene.add(house);

    // Arrastrar para girar la casa
    let lastX: number | null = null;
    const draw = () => renderer.render(scene, camera);
    const down = (e: PointerEvent) => (lastX = e.clientX);
    const up = () => (lastX = null);
    const move = (e: PointerEvent) => {
      if (lastX === null) return;
      house.rotation.y += (e.clientX - lastX) * 0.01;
      lastX = e.clientX;
      draw();
    };
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.addEventListener('pointerdown', down);
    renderer.domElement.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    draw();

    return () => {
      window.removeEventListener('pointerup', up);
      house.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [cells]);

  return <div ref={host} className="mt-3 h-64 w-full overflow-hidden rounded-lg" />;
};

interface Props {
  expansion: ExpansionState;
  moneyCup: number;
  onChange: (plotId: string, cells: string[], costCup: number) => void;
  onClose: () => void;
}

const btn = 'min-h-[36px] rounded-lg bg-[#352f29] px-3 text-xs font-bold cursor-pointer';

export const HomeDesignerModal: React.FC<Props> = ({ expansion, moneyCup, onChange, onClose }) => {
  const plots = EXTRA_PLOTS.filter((p) => expansion.ownedPlots.includes(p.id));
  const [plotId, setPlotId] = useState(plots[0]?.id ?? '');
  const [tool, setTool] = useState('pared');
  const [inside, setInside] = useState(false);
  const cells = expansion.homes[plotId] ?? EMPTY_HOME;

  const paint = (i: number) => {
    const old = cells[i];
    const next = tool === 'borrar' ? '' : tool;
    if (old === next) return;
    // Quitar algo devuelve la mitad de lo que costó
    const cost = (next ? HOME_ITEMS[next][2] : 0) - (old ? HOME_ITEMS[old][2] / 2 : 0);
    if (cost > moneyCup) return;
    onChange(plotId, cells.map((c, j) => (j === i ? next : c)), cost);
  };

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3">
      <div className="max-h-full w-full max-w-sm overflow-y-auto rounded-xl bg-[#1a1612] p-4 text-[#f6efe2]">
        <h2 className="text-lg font-bold">Diseña tu casa</h2>
        {plots.length === 0 ? (
          <p className="mt-2 text-sm">Primero compra un solar.</p>
        ) : (
          <>
            <div className="mt-2 flex flex-wrap gap-2">
              {plots.map((p) => (
                <button key={p.id} type="button" onClick={() => setPlotId(p.id)} className={`${btn} ${p.id === plotId ? 'ring-2 ring-[#f2c464]' : ''}`}>{p.name}</button>
              ))}
              <button type="button" onClick={() => setInside(!inside)} className={`${btn} bg-[#2f7261]`}>{inside ? 'Volver al plano' : 'Ver por dentro'}</button>
            </div>
            {inside ? (
              <HomeView cells={cells} />
            ) : (
              <>
                <div className="mt-3 flex flex-wrap gap-1">
                  {Object.entries(HOME_ITEMS).map(([id, [name, icon, price]]) => (
                    <button key={id} type="button" onClick={() => setTool(id)} className={`${btn} ${tool === id ? 'ring-2 ring-[#f2c464]' : ''}`}>{icon} {name} {price}</button>
                  ))}
                  <button type="button" onClick={() => setTool('borrar')} className={`${btn} ${tool === 'borrar' ? 'ring-2 ring-[#f2c464]' : ''}`}>✖ Borrar</button>
                </div>
                <p className="mt-2 text-xs">Dinero: {Math.floor(moneyCup)} CUP</p>
                <div className="mt-1 grid grid-cols-8 gap-0.5">
                  {cells.map((id, i) => (
                    <button key={i} type="button" aria-label={`Casilla ${i + 1}: ${HOME_ITEMS[id]?.[0] ?? 'vacía'}`} onClick={() => paint(i)} className="aspect-square rounded-sm bg-[#4a4136] text-lg cursor-pointer">
                      {HOME_ITEMS[id]?.[1]}
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        )}
        <button type="button" onClick={onClose} className={`${btn} mt-3 w-full`}>Cerrar</button>
      </div>
    </div>
  );
};
