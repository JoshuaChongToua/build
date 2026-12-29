import React, { useMemo, useState } from 'react';
import {
  Armchair,
  BedDouble,
  BedSingle,
  BookOpen,
  Box,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  Flower2,
  Grid2x2,
  Lamp,
  Laptop,
  Layers,
  Monitor,
  Plus,
  RotateCcw,
  Ruler,
  Search,
  Sofa,
  Square,
  Trash2,
  Tv,
  Utensils
} from 'lucide-react';
import {
  CATALOG_ITEMS,
  CATEGORY_META,
  FLOOR_OPTIONS,
  WALL_COLOR_OPTIONS
} from '../data/catalog';
import { FurnitureCategory, FurnitureType } from '../types';
import { usePlanner } from '../store/usePlannerStore';

function getItemIcon(type: FurnitureType) {
  const cls = 'w-4 h-4';
  switch (type) {
    case 'door':
      return <DoorOpen className={cls} />;
    case 'window':
      return <Grid2x2 className={cls} />;
    case 'partition':
      return <Layers className={cls} />;
    case 'sofa_straight':
    case 'sofa_corner':
      return <Sofa className={cls} />;
    case 'coffee_table':
      return <Square className={cls} />;
    case 'tv_unit':
      return <Tv className={cls} />;
    case 'rug':
      return <Layers className={cls} />;
    case 'plant':
      return <Flower2 className={cls} />;
    case 'bed_double':
      return <BedDouble className={cls} />;
    case 'bed_single':
      return <BedSingle className={cls} />;
    case 'nightstand':
      return <Lamp className={cls} />;
    case 'wardrobe':
      return <Box className={cls} />;
    case 'desk':
      return <Laptop className={cls} />;
    case 'office_chair':
    case 'chair':
      return <Armchair className={cls} />;
    case 'pc_monitor':
      return <Monitor className={cls} />;
    case 'dining_table':
      return <Utensils className={cls} />;
    case 'bookshelf':
      return <BookOpen className={cls} />;
  }
}

export const SidebarCatalog: React.FC = () => {
  const {
    room,
    updateRoom,
    addFurniture,
    clearRoom,
    loadStarterLayout,
    items,
    cameraMode
  } = usePlanner();

  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'catalog' | 'room'>('catalog');
  const [category, setCategory] = useState<'all' | FurnitureCategory>('all');
  const [query, setQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        CATEGORY_META[item.category].label.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  if (cameraMode === 'firstPerson') return null;

  const area = room.width * room.length;
  const volume = area * room.height;

  return (
    <div className="fixed top-[72px] left-4 bottom-4 z-20 flex items-start pointer-events-none">
      {/* Main collapsible sidebar card */}
      <aside
        className={`pointer-events-auto h-full bg-white/88 backdrop-blur-xl border border-slate-200/85 rounded-2xl shadow-glass flex flex-col overflow-hidden transition-all duration-300 ease-out ${
          collapsed ? 'w-0 opacity-0 border-0 pointer-events-none' : 'w-[308px] opacity-100'
        }`}
      >
        {/* Top Segmented Tabs */}
        <div className="p-3 border-b border-slate-200/70">
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100/90">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'catalog'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Sofa className="w-3.5 h-3.5" />
              Catalogue ({CATALOG_ITEMS.length})
            </button>
            <button
              onClick={() => setActiveTab('room')}
              className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'room'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
              Pièce
            </button>
          </div>
        </div>

        {/* CATALOG TAB */}
        {activeTab === 'catalog' && (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Search & Category Pills */}
            <div className="px-3 pt-3 pb-2 space-y-2.5 border-b border-slate-100">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher un meuble..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-100/80 border border-transparent focus:border-slate-300 focus:bg-white rounded-xl outline-none transition-all placeholder:text-slate-400"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', 'Tous'],
                    ['structure', 'Structure'],
                    ['salon', 'Salon'],
                    ['chambre', 'Chambre'],
                    ['bureau', 'Bureau']
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setCategory(key)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                      category === key
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Furniture List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {filteredItems.map((item) => {
                const [w, h, d] = item.defaultDimensions;
                return (
                  <button
                    key={item.type}
                    onClick={() => addFurniture(item.type)}
                    className="w-full group text-left p-2.5 rounded-xl border border-slate-200/70 bg-white/80 hover:bg-white hover:border-slate-300 hover:shadow-sm transition-all flex items-center gap-3"
                  >
                    <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 group-hover:bg-slate-900 group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                      {getItemIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-800 truncate">
                          {item.name}
                        </span>
                        <span className="text-[10px] font-medium text-slate-400 tabular-nums shrink-0">
                          {Math.round(w * 100)}×{Math.round(d * 100)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {item.description}
                      </p>
                    </div>
                    <div className="w-6 h-6 rounded-lg bg-slate-100 group-hover:bg-blue-600 group-hover:text-white text-slate-500 flex items-center justify-center transition-colors shrink-0">
                      <Plus className="w-3.5 h-3.5" />
                    </div>
                  </button>
                );
              })}

              {filteredItems.length === 0 && (
                <div className="py-10 text-center text-xs text-slate-400">
                  Aucun élément trouvé pour « {query} »
                </div>
              )}
            </div>

            {/* Footer hint */}
            <div className="px-3 py-2.5 bg-slate-50/80 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
              <span>{items.length} objets dans la pièce</span>
              <span className="text-slate-400">Cliquez pour ajouter</span>
            </div>
          </div>
        )}

        {/* ROOM TAB */}
        {activeTab === 'room' && (
          <div className="flex-1 overflow-y-auto p-3.5 space-y-5">
            {/* Summary Metrics */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
                <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Surface
                </div>
                <div className="text-base font-bold text-slate-900 tabular-nums mt-0.5">
                  {area.toFixed(1).replace('.', ',')} m²
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
                <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Volume
                </div>
                <div className="text-base font-bold text-slate-900 tabular-nums mt-0.5">
                  {volume.toFixed(1).replace('.', ',')} m³
                </div>
              </div>
            </div>

            {/* Dimensions Sliders */}
            <div className="space-y-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Dimensions de la pièce
              </div>

              {/* Width */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">Largeur (X)</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step={0.1}
                      min={2}
                      max={12}
                      value={Number(room.width.toFixed(2))}
                      onChange={(e) =>
                        updateRoom({ width: parseFloat(e.target.value) || 2 })
                      }
                      className="w-16 px-2 py-0.5 text-right text-xs font-semibold bg-slate-100 rounded-md border border-slate-200 tabular-nums"
                    />
                    <span className="text-[11px] text-slate-400">m</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={2}
                  max={10}
                  step={0.05}
                  value={room.width}
                  onChange={(e) =>
                    updateRoom({ width: parseFloat(e.target.value) }, false)
                  }
                  className="w-full"
                />
                <div className="flex justify-between text-[10px] text-slate-400 tabular-nums">
                  <span>200 cm</span>
                  <span>{Math.round(room.width * 100)} cm</span>
                  <span>1000 cm</span>
                </div>
              </div>

              {/* Length */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">Longueur (Z)</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step={0.1}
                      min={2}
                      max={12}
                      value={Number(room.length.toFixed(2))}
                      onChange={(e) =>
                        updateRoom({ length: parseFloat(e.target.value) || 2 })
                      }
                      className="w-16 px-2 py-0.5 text-right text-xs font-semibold bg-slate-100 rounded-md border border-slate-200 tabular-nums"
                    />
                    <span className="text-[11px] text-slate-400">m</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={2}
                  max={10}
                  step={0.05}
                  value={room.length}
                  onChange={(e) =>
                    updateRoom({ length: parseFloat(e.target.value) }, false)
                  }
                  className="w-full"
                />
                <div className="flex justify-between text-[10px] text-slate-400 tabular-nums">
                  <span>200 cm</span>
                  <span>{Math.round(room.length * 100)} cm</span>
                  <span>1000 cm</span>
                </div>
              </div>

              {/* Ceiling Height */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">Hauteur plafond</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step={0.05}
                      min={2}
                      max={4.5}
                      value={Number(room.height.toFixed(2))}
                      onChange={(e) =>
                        updateRoom({ height: parseFloat(e.target.value) || 2.5 })
                      }
                      className="w-16 px-2 py-0.5 text-right text-xs font-semibold bg-slate-100 rounded-md border border-slate-200 tabular-nums"
                    />
                    <span className="text-[11px] text-slate-400">m</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={2.0}
                  max={4.0}
                  step={0.05}
                  value={room.height}
                  onChange={(e) =>
                    updateRoom({ height: parseFloat(e.target.value) }, false)
                  }
                  className="w-full"
                />
                <div className="flex justify-between text-[10px] text-slate-400 tabular-nums">
                  <span>200 cm</span>
                  <span>{Math.round(room.height * 100)} cm</span>
                  <span>400 cm</span>
                </div>
              </div>
            </div>

            {/* Floor Texture */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Revêtement de sol
              </div>
              <div className="grid grid-cols-2 gap-2">
                {FLOOR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => updateRoom({ floorType: opt.id })}
                    className={`p-2 rounded-xl border text-left transition-all flex items-center gap-2 ${
                      room.floorType === opt.id
                        ? 'border-slate-900 bg-slate-900/5 ring-1 ring-slate-900/15'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-md border border-black/10 shrink-0"
                      style={{ backgroundColor: opt.preview }}
                    />
                    <span className="text-[11px] font-medium text-slate-700 leading-tight">
                      {opt.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Wall Color */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Teinte des murs
              </div>
              <div className="flex items-center gap-2">
                {WALL_COLOR_OPTIONS.map((opt) => (
                  <button
                    key={opt.color}
                    title={opt.label}
                    onClick={() => updateRoom({ wallColor: opt.color })}
                    className={`w-8 h-8 rounded-full border transition-transform ${
                      room.wallColor === opt.color
                        ? 'border-slate-900 scale-110 ring-2 ring-slate-900/20'
                        : 'border-slate-300 hover:scale-105'
                    }`}
                    style={{ backgroundColor: opt.color }}
                  />
                ))}
              </div>
            </div>

            {/* Quick Scene Presets */}
            <div className="pt-2 border-t border-slate-200/70 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Actions rapides
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={loadStarterLayout}
                  className="px-2.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Exemple
                </button>
                <button
                  onClick={clearRoom}
                  className="px-2.5 py-2 rounded-xl border border-rose-200 bg-rose-50/60 hover:bg-rose-50 text-[11px] font-medium text-rose-700 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Vider
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Collapse / Expand Pill Toggle */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        title={collapsed ? 'Ouvrir le catalogue' : 'Réduire le panneau'}
        className="pointer-events-auto ml-2 mt-3 w-7 h-10 rounded-xl bg-white/90 backdrop-blur-md border border-slate-200/90 shadow-glass text-slate-600 hover:text-slate-900 hover:bg-white flex items-center justify-center transition-all"
      >
        {collapsed ? (
          <ChevronRight className="w-4 h-4" />
        ) : (
          <ChevronLeft className="w-4 h-4" />
        )}
      </button>
    </div>
  );
};
