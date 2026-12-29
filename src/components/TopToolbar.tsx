import React, { useRef } from 'react';
import {
  Box,
  Compass,
  Download,
  Eye,
  Grid,
  Layers,
  Redo2,
  RotateCcw,
  Ruler,
  Undo2,
  Upload
} from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';
import { ProjectExportData } from '../types';

interface TopToolbarProps {
  onOpenExport: () => void;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({ onOpenExport }) => {
  const {
    projectName,
    setProjectName,
    canUndo,
    canRedo,
    undo,
    redo,
    snapEnabled,
    setSnapEnabled,
    smartCutaway,
    setSmartCutaway,
    showDimensions,
    setShowDimensions,
    cameraMode,
    setCameraMode,
    triggerResetCamera,
    importProject
  } = usePlanner();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ProjectExportData;
        importProject(parsed);
      } catch {
        alert("Impossible de lire ce fichier JSON. Vérifiez qu'il s'agit bien d'une sauvegarde Atelier 3D.");
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <header className="fixed top-3 left-4 right-4 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
      {/* Left: Brand + Editable Project Title */}
      <div className="pointer-events-auto flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-white/88 backdrop-blur-xl border border-slate-200/85 shadow-glass">
        <div className="w-7 h-7 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
          <Box className="w-4 h-4" />
        </div>
        <div className="flex flex-col">
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            aria-label="Nom du projet"
            className="text-xs font-semibold text-slate-900 bg-transparent outline-none focus:bg-slate-100 rounded px-1 -ml-1 w-44 truncate"
          />
          <span className="text-[10px] text-slate-400 leading-none">
            Atelier 3D · Planner
          </span>
        </div>
      </div>

      {/* Center: Main Controls */}
      <div className="pointer-events-auto flex items-center gap-1.5 px-2 py-1.5 rounded-2xl bg-white/88 backdrop-blur-xl border border-slate-200/85 shadow-glass">
        {/* Undo / Redo */}
        <button
          onClick={undo}
          disabled={!canUndo}
          title="Annuler (Ctrl+Z)"
          className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-35 disabled:pointer-events-none transition-colors"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          onClick={redo}
          disabled={!canRedo}
          title="Rétablir (Ctrl+Y)"
          className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-35 disabled:pointer-events-none transition-colors"
        >
          <Redo2 className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-slate-200 mx-0.5" />

        {/* Snap 5cm Toggle */}
        <button
          onClick={() => setSnapEnabled((s) => !s)}
          title="Grille magnétique 5 cm"
          className={`px-2.5 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all ${
            snapEnabled
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Grille 5cm</span>
        </button>

        {/* Smart Wall Cutaway Toggle */}
        <button
          onClick={() => setSmartCutaway((c) => !c)}
          title="Murs intelligents (abaissement automatique style Les Sims)"
          className={`px-2.5 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all ${
            smartCutaway
              ? 'bg-blue-50 text-blue-700 border border-blue-200/80'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">Cutaway</span>
        </button>

        {/* 3D Cotes Toggle */}
        <button
          onClick={() => setShowDimensions((d) => !d)}
          title="Afficher/Masquer les cotes 3D au sol"
          className={`p-2 rounded-xl transition-all ${
            showDimensions
              ? 'bg-slate-100 text-slate-900'
              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
          }`}
        >
          <Ruler className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-slate-200 mx-0.5" />

        {/* Camera Mode Segmented Control */}
        <div className="flex items-center p-0.5 rounded-xl bg-slate-100">
          <button
            onClick={() => setCameraMode('orbit')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              cameraMode === 'orbit'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Orbite</span>
          </button>
          <button
            onClick={() => setCameraMode('firstPerson')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              cameraMode === 'firstPerson'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Vue Intérieure</span>
          </button>
        </div>

        {/* Reset camera */}
        {cameraMode === 'orbit' && (
          <button
            onClick={triggerResetCamera}
            title="Recentrer la caméra"
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Right: Import JSON + Primary Export CTA */}
      <div className="pointer-events-auto flex items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImportFile}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          title="Importer un projet JSON"
          className="px-3 py-2 rounded-2xl bg-white/88 backdrop-blur-xl border border-slate-200/85 shadow-glass text-xs font-semibold text-slate-700 hover:bg-white hover:text-slate-900 flex items-center gap-1.5 transition-all"
        >
          <Upload className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Importer</span>
        </button>

        <button
          onClick={onOpenExport}
          className="px-4 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white shadow-glass text-xs font-semibold flex items-center gap-2 transition-all active:scale-[0.98]"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Exporter</span>
        </button>
      </div>
    </header>
  );
};
