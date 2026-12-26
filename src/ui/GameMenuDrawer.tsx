import React from 'react';
import {
  BookOpen,
  Briefcase,
  Car,
  Check,
  Hammer,
  Home,
  ListTodo,
  Lock,
  MapPin,
  Palette,
  Pause,
  Radio,
  Save,
  Settings,
  ShoppingBag,
  Smartphone,
  User,
  X,
} from 'lucide-react';
import { CART_BUY_COST_CUP } from '../data/expansionContent';

interface GameMenuDrawerProps {
  open: boolean;
  moneyCup: number;
  ownsCart: boolean;
  currentPhase: number;
  districtName: string;
  day: number;
  onClose: () => void;
  onOpenPhone?: () => void;
  onOpenLife: () => void;
  onOpenInterior: () => void;
  onOpenBuild: () => void;
  onOpenAvatar: () => void;
  onOpenMap: () => void;
  onOpenRevolico: () => void;
  onOpenLibreta: () => void;
  onOpenJobs: () => void;
  onOpenTransport: () => void;
  onOpenCommunity: () => void;
  onOpenRoadmap: () => void;
  onOpenSettings: () => void;
  onSaveNow: () => void;
  onPause: () => void;
}

interface MenuEntry {
  id: string;
  label: string;
  desc: string;
  shortcut: string;
  icon: React.ReactNode;
  locked?: boolean;
  onClick: () => void;
}

export const GameMenuDrawer: React.FC<GameMenuDrawerProps> = ({
  open,
  moneyCup,
  ownsCart,
  currentPhase,
  districtName,
  day,
  onClose,
  onOpenPhone,
  onOpenLife,
  onOpenInterior,
  onOpenBuild,
  onOpenAvatar,
  onOpenMap,
  onOpenRevolico,
  onOpenLibreta,
  onOpenJobs,
  onOpenTransport,
  onOpenCommunity,
  onOpenRoadmap,
  onOpenSettings,
  onSaveNow,
  onPause,
}) => {
  if (!open) return null;

  const hasHome = currentPhase >= 2;

  const run = (fn: () => void) => {
    onClose();
    fn();
  };

  const groups: Array<{ title: string; items: MenuEntry[] }> = [
    {
      title: 'Vida y Barrio',
      items: [
        {
          id: 'life',
          label: 'Mi vida y habilidades',
          desc: 'Necesidades, amigos, eventos y solares',
          shortcut: 'V',
          icon: <User className="h-4 w-4 text-[#74c6b8]" />,
          onClick: () => run(onOpenLife),
        },
        {
          id: 'interior',
          label: 'Tu casa',
          desc: hasHome ? 'Interior, descanso, baño y caleta' : 'Se desbloquea en Solar Fase 2',
          shortcut: 'I',
          icon: hasHome ? (
            <Home className="h-4 w-4 text-[#f2c464]" />
          ) : (
            <Lock className="h-4 w-4 text-[#a99e8d]" />
          ),
          locked: !hasHome,
          onClick: () => run(onOpenInterior),
        },
        {
          id: 'build',
          label: 'Solar y obra',
          desc: `Fase ${currentPhase}/3 · construye tu vivienda`,
          shortcut: 'B',
          icon: <Hammer className="h-4 w-4 text-[#df7d5c]" />,
          onClick: () => run(onOpenBuild),
        },
        {
          id: 'avatar',
          label: 'Personaje',
          desc: 'Nombre, estilo, ropa y sombrero',
          shortcut: 'C',
          icon: <Palette className="h-4 w-4 text-[#e5ab47]" />,
          onClick: () => run(onOpenAvatar),
        },
      ],
    },
    {
      title: 'Economía y Ciudad',
      items: [
        {
          id: 'map',
          label: 'Mapa de Cuba',
          desc: '16 provincias y arquitectura regional',
          shortcut: 'M',
          icon: <MapPin className="h-4 w-4 text-[#f2c464]" />,
          onClick: () => run(onOpenMap),
        },
        {
          id: 'revolico',
          label: 'Revolico',
          desc: 'Compra, venta, EcoFlow y anuncios',
          shortcut: 'R',
          icon: <ShoppingBag className="h-4 w-4 text-[#e5ab47]" />,
          onClick: () => run(onOpenRevolico),
        },
        {
          id: 'libreta',
          label: 'Libreta y bodega',
          desc: 'Ración diaria y cola del barrio',
          shortcut: 'K',
          icon: <BookOpen className="h-4 w-4 text-[#74c6b8]" />,
          onClick: () => run(onOpenLibreta),
        },
        {
          id: 'jobs',
          label: 'Empleos y facciones',
          desc: 'Oficios, licencia y facción RP',
          shortcut: 'J',
          icon: <Briefcase className="h-4 w-4 text-[#8ab8df]" />,
          onClick: () => run(onOpenJobs),
        },
        {
          id: 'transport',
          label: 'Transporte y clima',
          desc: 'Bicitaxi, motorina, almendrón y ciclón',
          shortcut: 'T',
          icon: <Car className="h-4 w-4 text-[#f2c464]" />,
          onClick: () => run(onOpenTransport),
        },
      ],
    },
    {
      title: 'Comunidad y Extras',
      items: [
        {
          id: 'community',
          label: 'Radio, clan y subastas',
          desc: 'Emisoras cubanas, obras y locales',
          shortcut: 'N',
          icon: <Radio className="h-4 w-4 text-[#df7d5c]" />,
          onClick: () => run(onOpenCommunity),
        },
        {
          id: 'roadmap',
          label: 'Hoja de ruta',
          desc: 'Avances e ideas pendientes',
          shortcut: 'H',
          icon: <ListTodo className="h-4 w-4 text-[#74c6b8]" />,
          onClick: () => run(onOpenRoadmap),
        },
      ],
    },
  ];

  const milestones = [
    { done: ownsCart, label: 'Carretilla de café', cost: `${CART_BUY_COST_CUP} CUP` },
    { done: currentPhase >= 1, label: 'Losa del solar (F1)', cost: '400 CUP' },
    { done: currentPhase >= 2, label: 'Casa propia (F2)', cost: '800 CUP' },
    { done: currentPhase >= 3, label: 'Panel solar (F3)', cost: '1500 CUP' },
  ];

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end"
      style={{ backgroundColor: 'rgba(14, 12, 10, 0.62)' }}
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-sm flex-col bg-[#211d19] text-[#f6efe2] border-l border-[#f2e0ba]/20"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#f2e0ba]/15 p-4">
          <div>
            <h2 className="font-[var(--font-display)] text-lg font-bold text-[#f9f0de]">
              Menú del reparto
            </h2>
            <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#d8cbb4]">
              {districtName} · Día {day} · {moneyCup} CUP
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#d8cbb4] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {onOpenPhone && (
            <button
              type="button"
              onClick={() => run(onOpenPhone)}
              className="flex w-full items-center gap-3 rounded-xl bg-[#243d40] px-3.5 py-3 text-left border border-[#74c6b8]/35 hover:bg-[#2d4e52] cursor-pointer"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#192b2e]">
                <Smartphone className="h-4 w-4 text-[#74c6b8]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#f9f0de]">Abrir Innteléfono</p>
                <p className="truncate text-[11px] text-[#c8e8e0]">
                  Cámara selfie, en vivo, El Muro, chat y apps
                </p>
              </div>
              <span className="shrink-0 font-mono text-[10px] text-[#74c6b8]">P</span>
            </button>
          )}

          {/* Zero-to-empire milestone strip */}
          <div className="border-b border-[#f2e0ba]/12 pb-4">
            <h3 className="text-xs font-semibold text-[#f2c464]">Tu camino desde cero</h3>
            <div className="mt-2.5 space-y-1.5">
              {milestones.map((m) => (
                <div key={m.label} className="flex items-center justify-between text-xs">
                  <span
                    className={`inline-flex items-center gap-2 ${
                      m.done ? 'text-[#74c6b8]' : 'text-[#d8cbb4]'
                    }`}
                  >
                    <span
                      className="flex h-4 w-4 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: m.done ? '#2f7261' : 'rgba(255,255,255,0.1)',
                      }}
                    >
                      {m.done && <Check className="h-2.5 w-2.5 text-[#f9f0de]" />}
                    </span>
                    <span className={m.done ? 'line-through opacity-80' : ''}>{m.label}</span>
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[#c9c0b0]">
                    {m.done ? 'Listo' : m.cost}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {groups.map((group) => (
            <div key={group.title}>
              <h3 className="mb-2 text-xs font-semibold text-[#c9c0b0]">{group.title}</h3>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-white/8 cursor-pointer ${
                      item.locked ? 'opacity-65' : ''
                    }`}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-black/30">
                      {item.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#f9f0de]">{item.label}</p>
                      <p className="truncate text-[11px] text-[#c9c0b0]">{item.desc}</p>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-[#a99e8d]">
                      {item.shortcut}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Drawer footer actions */}
        <div className="grid grid-cols-3 gap-2 border-t border-[#f2e0ba]/15 p-3">
          <button
            type="button"
            onClick={() => run(onOpenSettings)}
            className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#352f29] text-xs font-semibold text-[#f9f0de] hover:bg-[#443d35] cursor-pointer"
          >
            <Settings className="h-3.5 w-3.5 text-[#e5ab47]" />
            Opciones
          </button>
          <button
            type="button"
            onClick={onSaveNow}
            className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#2f7261] text-xs font-semibold text-[#f9f0de] hover:bg-[#3a8a76] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            Guardar
          </button>
          <button
            type="button"
            onClick={() => run(onPause)}
            className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#352f29] text-xs font-semibold text-[#f9f0de] hover:bg-[#443d35] cursor-pointer"
          >
            <Pause className="h-3.5 w-3.5" />
            Pausa
          </button>
        </div>
      </aside>
    </div>
  );
};
