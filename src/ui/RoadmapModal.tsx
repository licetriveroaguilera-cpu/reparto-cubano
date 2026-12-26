import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Copy,
  ListTodo,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ROADMAP_CATEGORIES,
  ROADMAP_PRIORITIES,
  ROADMAP_STATUSES,
  RoadmapCategory,
  RoadmapItem,
  RoadmapPriority,
  RoadmapStatus,
  formatRoadmapMarkdown,
  sortRoadmapItems,
} from '../data/roadmapSeed';

interface RoadmapModalProps {
  open: boolean;
  items: RoadmapItem[];
  onClose: () => void;
  onAddItem: (draft: {
    title: string;
    category: RoadmapCategory;
    priority: RoadmapPriority;
    phaseLabel: string;
    notes: string;
  }) => void;
  onUpdateItem: (id: string, patch: Partial<Pick<RoadmapItem, 'title' | 'notes' | 'priority' | 'status' | 'category' | 'phaseLabel'>>) => void;
  onDeleteItem: (id: string) => void;
  onResetSeed: () => void;
  onNotify: (text: string, tone?: 'info' | 'success' | 'warn' | 'error') => void;
}

type StatusFilter = 'todas' | RoadmapStatus;
type PriorityFilter = 'todas' | RoadmapPriority;

export const RoadmapModal: React.FC<RoadmapModalProps> = ({
  open,
  items,
  onClose,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onResetSeed,
  onNotify,
}) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todas');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('todas');
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [copied, setCopied] = useState(false);

  // Add form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<RoadmapCategory>('economia');
  const [newPriority, setNewPriority] = useState<RoadmapPriority>('media');
  const [newPhase, setNewPhase] = useState('Backlog');
  const [newNotes, setNewNotes] = useState('');

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editPhase, setEditPhase] = useState('');

  const counts = useMemo(() => {
    let pendiente = 0;
    let enProgreso = 0;
    let hecho = 0;
    for (const item of items) {
      if (item.status === 'pendiente') pendiente += 1;
      else if (item.status === 'en_progreso') enProgreso += 1;
      else hecho += 1;
    }
    return { pendiente, enProgreso, hecho, total: items.length };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortRoadmapItems(items).filter((item) => {
      if (statusFilter !== 'todas' && item.status !== statusFilter) return false;
      if (priorityFilter !== 'todas' && item.priority !== priorityFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.notes} ${item.phaseLabel} ${ROADMAP_CATEGORIES[item.category]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, priorityFilter, search, statusFilter]);

  if (!open) return null;

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) {
      onNotify('Escribe un título para guardar la idea.', 'warn');
      return;
    }
    onAddItem({
      title: trimmed.slice(0, 64),
      category: newCategory,
      priority: newPriority,
      phaseLabel: newPhase.trim().slice(0, 24) || 'Backlog',
      notes: newNotes.trim().slice(0, 240),
    });
    setNewTitle('');
    setNewNotes('');
    setNewPhase('Backlog');
    setShowAddForm(false);
  };

  const beginEdit = (item: RoadmapItem) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditNotes(item.notes);
    setEditPhase(item.phaseLabel);
  };

  const saveEdit = (id: string) => {
    const trimmed = editTitle.trim();
    if (!trimmed) {
      onNotify('El título no puede quedar vacío.', 'warn');
      return;
    }
    onUpdateItem(id, {
      title: trimmed.slice(0, 64),
      notes: editNotes.trim().slice(0, 240),
      phaseLabel: editPhase.trim().slice(0, 24) || 'Backlog',
    });
    setEditingId(null);
  };

  const handleCopyMarkdown = async () => {
    const md = formatRoadmapMarkdown(items);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(md);
        setCopied(true);
        onNotify('Hoja de ruta copiada en Markdown.', 'success');
        window.setTimeout(() => setCopied(false), 1800);
        return;
      }
    } catch {
      // Fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = md;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      onNotify('Hoja de ruta copiada en Markdown.', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('No se pudo copiar automáticamente al portapapeles.', 'warn');
    }
  };

  const renderStatusIcon = (status: RoadmapStatus) => {
    if (status === 'hecho') return <CheckCircle2 className="h-4 w-4 shrink-0 text-[#74c6b8]" />;
    if (status === 'en_progreso') return <Clock className="h-4 w-4 shrink-0 text-[#f2c464]" />;
    return <Circle className="h-4 w-4 shrink-0 text-[#b9c4c8]" />;
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4"
      style={{ backgroundColor: 'rgba(14, 12, 10, 0.8)' }}
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-3xl max-h-[90vh] flex-col rounded-xl text-[#f6efe2]"
        style={{
          backgroundColor: '#1e2426',
          border: '1px solid rgba(242, 224, 186, 0.25)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#f2e0ba]/15 px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <ListTodo className="h-5 w-5 shrink-0 text-[#f2c464]" />
              <h2 className="font-[var(--font-display)] text-xl font-bold text-[#f9f0de]">
                Hoja de Ruta
              </h2>
            </div>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#d8cbb4]">
              {counts.pendiente} pendientes · {counts.enProgreso} en progreso · {counts.hecho} hechas · Guardado local
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#e5ab47] px-3 py-1.5 text-xs font-bold text-[#1c1712] hover:bg-[#f0ba5a] cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>{showAddForm ? 'Ocultar' : 'Nueva idea'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar hoja de ruta"
              className="flex h-9 w-9 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Add Form */}
          {showAddForm && (
            <form
              onSubmit={handleSubmitNew}
              className="rounded-lg bg-black/30 p-4 border border-[#f2e0ba]/15 space-y-3"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#e8dfd0]">Título de la idea</label>
                  <input
                    type="text"
                    maxLength={64}
                    placeholder="Ej: Mercado nocturno en el Malecón"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="mt-1 w-full rounded-lg bg-black/45 px-3 py-2 text-sm text-[#f9f0de] border border-[#f2e0ba]/20 outline-none focus:border-[#f2c464]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#e8dfd0]">Categoría</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as RoadmapCategory)}
                    className="mt-1 w-full rounded-lg bg-black/45 px-3 py-2 text-sm text-[#f9f0de] border border-[#f2e0ba]/20 outline-none"
                  >
                    {(Object.keys(ROADMAP_CATEGORIES) as RoadmapCategory[]).map((key) => (
                      <option key={key} value={key} className="bg-[#1e2426]">
                        {ROADMAP_CATEGORIES[key]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs font-semibold text-[#e8dfd0]">Prioridad</label>
                    <select
                      value={newPriority}
                      onChange={(e) => setNewPriority(e.target.value as RoadmapPriority)}
                      className="mt-1 w-full rounded-lg bg-black/45 px-3 py-2 text-sm text-[#f9f0de] border border-[#f2e0ba]/20 outline-none"
                    >
                      <option value="alta" className="bg-[#1e2426]">Alta</option>
                      <option value="media" className="bg-[#1e2426]">Media</option>
                      <option value="baja" className="bg-[#1e2426]">Baja</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#e8dfd0]">Fase</label>
                    <input
                      type="text"
                      maxLength={24}
                      value={newPhase}
                      onChange={(e) => setNewPhase(e.target.value)}
                      className="mt-1 w-full rounded-lg bg-black/45 px-3 py-2 text-sm text-[#f9f0de] border border-[#f2e0ba]/20 outline-none focus:border-[#f2c464]"
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#e8dfd0]">Notas o detalles</label>
                  <textarea
                    rows={2}
                    maxLength={240}
                    placeholder="Qué debe hacer, cómo se conecta con el resto del juego..."
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    className="mt-1 w-full rounded-lg bg-black/45 px-3 py-2 text-sm text-[#f9f0de] border border-[#f2e0ba]/20 outline-none focus:border-[#f2c464] resize-none"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold text-[#d8cbb4] hover:bg-white/10 cursor-pointer whitespace-nowrap"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[38px] rounded-lg bg-[#e5ab47] px-4 py-1.5 text-xs font-bold text-[#1c1712] hover:bg-[#f0ba5a] cursor-pointer whitespace-nowrap"
                >
                  Guardar idea
                </button>
              </div>
            </form>
          )}

          {/* Filters */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-1 rounded-lg bg-black/35 p-1 overflow-x-auto">
              {(
                [
                  { id: 'todas', label: `Todas (${counts.total})` },
                  { id: 'pendiente', label: `Pendientes (${counts.pendiente})` },
                  { id: 'en_progreso', label: `En progreso (${counts.enProgreso})` },
                  { id: 'hecho', label: `Hechas (${counts.hecho})` },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setStatusFilter(t.id)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                    statusFilter === t.id
                      ? 'bg-[#e5ab47] text-[#1c1712]'
                      : 'text-[#d8cbb4] hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-44">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#a99e8d]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar..."
                  className="w-full rounded-lg bg-black/35 pl-8 pr-2.5 py-1.5 text-xs text-[#f9f0de] border border-[#f2e0ba]/15 outline-none focus:border-[#f2c464]"
                />
              </div>
              <select
                aria-label="Filtrar por prioridad"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as PriorityFilter)}
                className="rounded-lg bg-black/35 px-2.5 py-1.5 text-xs text-[#f9f0de] border border-[#f2e0ba]/15 outline-none"
              >
                <option value="todas" className="bg-[#1e2426]">Prioridad: Todas</option>
                <option value="alta" className="bg-[#1e2426]">Alta</option>
                <option value="media" className="bg-[#1e2426]">Media</option>
                <option value="baja" className="bg-[#1e2426]">Baja</option>
              </select>
            </div>
          </div>

          {/* List */}
          {filtered.length === 0 ? (
            <div className="rounded-lg border border-[#f2e0ba]/15 bg-black/20 px-4 py-8 text-center">
              <p className="text-sm font-semibold text-[#f9f0de]">
                No hay ideas que coincidan con este filtro.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('todas');
                  setPriorityFilter('todas');
                  setSearch('');
                }}
                className="mt-3 min-h-[38px] rounded-lg bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#f9f0de] hover:bg-white/15 cursor-pointer"
              >
                Ver todas las ideas
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#f2e0ba]/12">
              {filtered.map((item) => {
                const isEditing = editingId === item.id;
                const nextStatus = ROADMAP_STATUSES[item.status].next;
                return (
                  <div key={item.id} className="py-3.5">
                    {isEditing ? (
                      <div className="space-y-2.5 rounded-lg bg-black/25 p-3 border border-[#f2e0ba]/15">
                        <input
                          type="text"
                          maxLength={64}
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full rounded-md bg-black/45 px-2.5 py-1.5 text-sm font-semibold text-[#f9f0de] border border-[#f2e0ba]/20 outline-none focus:border-[#f2c464]"
                        />
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <textarea
                            rows={2}
                            maxLength={240}
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            className="flex-1 rounded-md bg-black/45 px-2.5 py-1.5 text-xs text-[#f9f0de] border border-[#f2e0ba]/20 outline-none focus:border-[#f2c464] resize-none"
                          />
                          <input
                            type="text"
                            maxLength={24}
                            value={editPhase}
                            onChange={(e) => setEditPhase(e.target.value)}
                            aria-label="Fase"
                            className="sm:w-32 rounded-md bg-black/45 px-2.5 py-1.5 text-xs text-[#f9f0de] border border-[#f2e0ba]/20 outline-none focus:border-[#f2c464]"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-md px-3 py-1.5 text-xs font-semibold text-[#d8cbb4] hover:bg-white/10 cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => saveEdit(item.id)}
                            className="rounded-md bg-[#e5ab47] px-3 py-1.5 text-xs font-bold text-[#1c1712] hover:bg-[#f0ba5a] cursor-pointer"
                          >
                            Guardar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#b9c4c8]">
                            <span>{ROADMAP_CATEGORIES[item.category]}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.phaseLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                item.priority === 'alta'
                                  ? 'font-semibold text-[#f08c62]'
                                  : item.priority === 'media'
                                    ? 'font-semibold text-[#f2c464]'
                                    : 'text-[#b9c4c8]'
                              }
                            >
                              Prioridad {ROADMAP_PRIORITIES[item.priority].label}
                            </span>
                            {item.isCustom && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#74c6b8]">Propia</span>
                              </>
                            )}
                          </div>
                          <h3
                            className={`mt-0.5 text-sm font-semibold ${
                              item.status === 'hecho'
                                ? 'text-[#c9c0b0] line-through'
                                : 'text-[#f9f0de]'
                            }`}
                          >
                            {item.title}
                          </h3>
                          {item.notes && (
                            <p className="mt-1 text-xs leading-relaxed text-[#d0c7b8]">
                              {item.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onUpdateItem(item.id, { status: nextStatus })}
                            title={`Cambiar a ${ROADMAP_STATUSES[nextStatus].label}`}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-black/35 px-2.5 py-1.5 text-xs font-semibold text-[#f6efe2] border border-[#f2e0ba]/15 hover:bg-white/10 cursor-pointer whitespace-nowrap"
                          >
                            {renderStatusIcon(item.status)}
                            <span>{ROADMAP_STATUSES[item.status].label}</span>
                          </button>

                          <select
                            aria-label={`Prioridad de ${item.title}`}
                            value={item.priority}
                            onChange={(e) =>
                              onUpdateItem(item.id, { priority: e.target.value as RoadmapPriority })
                            }
                            className="min-h-[36px] rounded-lg bg-black/35 px-2 py-1.5 text-xs text-[#f6efe2] border border-[#f2e0ba]/15 outline-none cursor-pointer"
                          >
                            <option value="alta" className="bg-[#1e2426]">Alta</option>
                            <option value="media" className="bg-[#1e2426]">Media</option>
                            <option value="baja" className="bg-[#1e2426]">Baja</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => beginEdit(item)}
                            aria-label={`Editar ${item.title}`}
                            title="Editar"
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-black/35 text-[#d8cbb4] border border-[#f2e0ba]/15 hover:bg-white/10 hover:text-white cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          {item.isCustom && (
                            <button
                              type="button"
                              onClick={() => onDeleteItem(item.id)}
                              aria-label={`Eliminar ${item.title}`}
                              title="Eliminar"
                              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#4d2623] text-[#f9f0de] hover:bg-[#66312d] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f2e0ba]/15 px-5 py-3">
          <div className="flex items-center gap-2">
            {confirmReset ? (
              <>
                <span className="text-xs text-[#f08c62]">¿Restaurar lista base?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetSeed();
                    setConfirmReset(false);
                  }}
                  className="min-h-[34px] rounded-md bg-[#7c352f] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#943f38] cursor-pointer"
                >
                  Sí, restaurar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[34px] rounded-md px-2.5 py-1 text-xs font-semibold text-[#d8cbb4] hover:bg-white/10 cursor-pointer"
                >
                  No
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#d8cbb4] hover:bg-white/10 hover:text-white cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restaurar base</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#2a383a] px-3 py-1.5 text-xs font-semibold text-[#f6efe2] border border-[#f2e0ba]/15 hover:bg-[#354649] cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <ClipboardCheck className="h-3.5 w-3.5 text-[#74c6b8]" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#f2c464]" />
            )}
            <span>{copied ? 'Copiado' : 'Copiar resumen'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
