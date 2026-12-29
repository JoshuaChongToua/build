import React from 'react';
import {
  Copy,
  FlipHorizontal2,
  RotateCcw,
  RotateCw,
  Trash2,
  X
} from 'lucide-react';
import { CATALOG_MAP, MATERIAL_PRESETS } from '../data/catalog';
import { MaterialPresetId } from '../types';
import { usePlanner } from '../store/usePlannerStore';

const PRESET_ORDER: MaterialPresetId[] = [
  'wood_light',
  'wood_dark',
  'white',
  'black',
  'fabric_gray',
  'fabric_navy',
  'fabric_sage',
  'terracotta'
];

const SHORT_LABELS: Record<MaterialPresetId, string> = {
  wood_light: 'Chêne',
  wood_dark: 'Noyer',
  white: 'Blanc',
  black: 'Noir',
  fabric_gray: 'Tissu',
  fabric_navy: 'Bleu',
  fabric_sage: 'Sauge',
  terracotta: 'Terre'
};

export const ContextPanel: React.FC = () => {
  const {
    items,
    selectedId,
    selectItem,
    updateFurniture,
    rotateFurniture,
    duplicateFurniture,
    deleteFurniture,
    cameraMode,
    room
  } = usePlanner();

  if (cameraMode === 'firstPerson' || !selectedId) return null;

  const item = items.find((i) => i.id === selectedId);
  if (!item) return null;

  const def = CATALOG_MAP[item.type];
  const minD = def?.minDimensions ?? [0.2, 0.02, 0.2];
  const maxD = def?.maxDimensions ?? [5, room.height, 5];

  const [w, h, d] = item.dimensions;
  const deg = Math.round(((item.rotation * 180) / Math.PI) % 360);
  const normalizedDeg = deg < 0 ? deg + 360 : deg;

  const setDimCm = (index: 0 | 1 | 2, cmValue: number) => {
    const meters = Math.min(
      maxD[index],
      Math.max(minD[index], (cmValue || 10) / 100)
    );
    const next: [number, number, number] = [...item.dimensions];
    next[index] = Math.round(meters * 100) / 100;
    updateFurniture(item.id, { dimensions: next });
  };

  return (
    <aside className="fixed top-[72px] right-4 z-20 w-[276px] bg-white/90 backdrop-blur-xl border border-slate-200/85 rounded-2xl shadow-glass overflow-hidden">
      {/* Header */}
      <div className="px-3.5 py-3 border-b border-slate-200/70 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-bold text-slate-900 truncate">
            {item.name}
          </div>
          <div className="text-[11px] text-slate-400 tabular-nums">
            {Math.round(w * 100)} × {Math.round(d * 100)} × {Math.round(h * 100)} cm
          </div>
        </div>
        <button
          onClick={() => selectItem(null)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="p-3.5 space-y-4">
        {/* Material / Color Swatches */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Matériau &amp; Couleur
            </span>
            <span className="text-[11px] font-medium text-slate-600">
              {MATERIAL_PRESETS[item.materialPreset]?.label}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {PRESET_ORDER.map((presetId) => {
              const p = MATERIAL_PRESETS[presetId];
              const active = item.materialPreset === presetId;
              return (
                <button
                  key={presetId}
                  onClick={() =>
                    updateFurniture(item.id, { materialPreset: presetId })
                  }
                  title={p.label}
                  className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border transition-all ${
                    active
                      ? 'border-slate-900 bg-slate-900/5 ring-1 ring-slate-900/15'
                      : 'border-slate-200/80 hover:border-slate-300 bg-white'
                  }`}
                >
                  <span
                    className="w-6 h-6 rounded-full border border-black/15 shadow-inner"
                    style={{ backgroundColor: p.swatch }}
                  />
                  <span className="text-[9.5px] font-medium text-slate-600 truncate w-full text-center">
                    {SHORT_LABELS[presetId]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Exact Dimensions in cm */}
        <div className="space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Dimensions (cm)
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ['Largeur', 0, Math.round(w * 100)],
                ['Prof.', 2, Math.round(d * 100)],
                ['Hauteur', 1, Math.round(h * 100)]
              ] as const
            ).map(([label, idx, val]) => (
              <div
                key={label}
                className="p-1.5 rounded-xl bg-slate-50 border border-slate-200/70"
              >
                <label className="block text-[9.5px] text-slate-400 font-medium">
                  {label}
                </label>
                <input
                  type="number"
                  step={5}
                  value={val}
                  onChange={(e) => setDimCm(idx, parseInt(e.target.value, 10))}
                  className="w-full text-xs font-semibold text-slate-900 bg-transparent outline-none tabular-nums mt-0.5"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Rotation Controls */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Rotation (Touche R)
            </span>
            <span className="text-[11px] font-semibold text-slate-700 tabular-nums">
              {normalizedDeg}°
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => rotateFurniture(item.id, -Math.PI / 4)}
              className="py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3 h-3" /> -45°
            </button>
            <button
              onClick={() => rotateFurniture(item.id, Math.PI / 4)}
              className="py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
            >
              <RotateCw className="w-3 h-3" /> +45°
            </button>
            <button
              onClick={() => rotateFurniture(item.id, Math.PI / 2)}
              className="py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
            >
              +90°
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={355}
            step={5}
            value={normalizedDeg}
            onChange={(e) =>
              updateFurniture(
                item.id,
                { rotation: (parseFloat(e.target.value) * Math.PI) / 180 },
                false
              )
            }
            className="w-full"
          />
        </div>

        {/* Optional Door Opening Direction Flip */}
        {item.type === 'door' && (
          <button
            onClick={() =>
              updateFurniture(item.id, { doorFlip: !item.doorFlip })
            }
            className="w-full py-2 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center justify-center gap-2 transition-colors"
          >
            <FlipHorizontal2 className="w-3.5 h-3.5" />
            Inverser le sens d&apos;ouverture
          </button>
        )}

        {/* Elevation from floor (handy for windows, PC monitor, etc.) */}
        {(item.type === 'window' || item.type === 'pc_monitor' || item.position[1] > 0) && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold uppercase tracking-wider text-slate-400">
                Hauteur du sol
              </span>
              <span className="font-semibold text-slate-700 tabular-nums">
                {Math.round(item.position[1] * 100)} cm
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(0.5, room.height - item.dimensions[1])}
              step={0.05}
              value={item.position[1]}
              onChange={(e) =>
                updateFurniture(
                  item.id,
                  {
                    position: [
                      item.position[0],
                      parseFloat(e.target.value),
                      item.position[2]
                    ]
                  },
                  false
                )
              }
              className="w-full"
            />
          </div>
        )}

        {/* Actions: Duplicate & Delete */}
        <div className="pt-2 border-t border-slate-200/70 grid grid-cols-2 gap-2">
          <button
            onClick={() => duplicateFurniture(item.id)}
            className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            Dupliquer
          </button>
          <button
            onClick={() => deleteFurniture(item.id)}
            className="py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Supprimer
          </button>
        </div>
      </div>
    </aside>
  );
};
