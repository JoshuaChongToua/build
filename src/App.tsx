import React, { useEffect, useState } from 'react';
import { Compass, Keyboard, MousePointerClick } from 'lucide-react';
import { PlannerProvider, usePlanner } from './store/usePlannerStore';
import { Scene3D } from './components/Scene3D';
import { TopToolbar } from './components/TopToolbar';
import { SidebarCatalog } from './components/SidebarCatalog';
import { ContextPanel } from './components/ContextPanel';
import { ExportModal } from './components/ExportModal';

const PlannerWorkspace: React.FC = () => {
  const {
    selectedId,
    selectItem,
    rotateFurniture,
    deleteFurniture,
    duplicateFurniture,
    undo,
    redo,
    cameraMode,
    setCameraMode
  } = usePlanner();

  const [exportOpen, setExportOpen] = useState(false);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (exportOpen) {
          setExportOpen(false);
        } else if (cameraMode === 'firstPerson') {
          setCameraMode('orbit');
        } else {
          selectItem(null);
        }
        return;
      }

      // Undo / Redo
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }

      if (cameraMode === 'firstPerson' || !selectedId) return;

      // Rotate selected item (R = +45°, Shift+R = +90°)
      if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        rotateFurniture(selectedId, e.shiftKey ? Math.PI / 2 : Math.PI / 4);
        return;
      }

      // Duplicate (Ctrl+D)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        duplicateFurniture(selectedId);
        return;
      }

      // Delete (Delete / Backspace)
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteFurniture(selectedId);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    selectedId,
    selectItem,
    rotateFurniture,
    deleteFurniture,
    duplicateFurniture,
    undo,
    redo,
    cameraMode,
    setCameraMode,
    exportOpen
  ]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#f1f4f8]">
      {/* Fullscreen 3D Canvas */}
      <Scene3D />

      {/* Discreet Floating Top Toolbar */}
      <TopToolbar onOpenExport={() => setExportOpen(true)} />

      {/* Collapsible Left Catalog & Room Panel */}
      <SidebarCatalog />

      {/* Floating Contextual Panel when an item is selected */}
      <ContextPanel />

      {/* First-Person Interior Mode HUD */}
      {cameraMode === 'firstPerson' && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-4 px-5 py-3 rounded-2xl bg-slate-900/90 backdrop-blur-xl text-white shadow-glass-lg border border-white/10">
          <div className="flex items-center gap-2 text-xs">
            <Keyboard className="w-4 h-4 text-blue-400" />
            <span>
              <strong>ZQSD / Flèches</strong> pour marcher ·{' '}
              <strong>Cliquer-glisser</strong> pour regarder (hauteur 1,70 m)
            </span>
          </div>
          <button
            onClick={() => setCameraMode('orbit')}
            className="px-3 py-1.5 rounded-xl bg-white text-slate-900 text-xs font-semibold hover:bg-slate-100 flex items-center gap-1.5 transition-colors"
          >
            <Compass className="w-3.5 h-3.5" />
            Quitter (Échap)
          </button>
        </div>
      )}

      {/* Subtle Bottom-Right Keyboard Hint in Orbit Mode */}
      {cameraMode === 'orbit' && (
        <div className="fixed bottom-4 right-4 z-10 hidden sm:flex items-center gap-3 px-3.5 py-2 rounded-xl bg-white/80 backdrop-blur-md border border-slate-200/80 text-[11px] text-slate-500 shadow-sm pointer-events-none">
          <span className="flex items-center gap-1.5">
            <MousePointerClick className="w-3.5 h-3.5 text-slate-400" />
            Glisser un objet pour déplacer
          </span>
          <span className="text-slate-300">·</span>
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-semibold text-slate-700">
              R
            </kbd>{' '}
            Pivoter 45°
          </span>
          <span className="text-slate-300">·</span>
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-semibold text-slate-700">
              Suppr
            </kbd>{' '}
            Effacer
          </span>
        </div>
      )}

      {/* Export Modal (3D Render PNG, 2D Architectural Plan SVG/PNG/PDF, JSON) */}
      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  );
};

export function App() {
  return (
    <PlannerProvider>
      <PlannerWorkspace />
    </PlannerProvider>
  );
}

export default App;
