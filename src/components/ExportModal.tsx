import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Download,
  FileCode2,
  FileImage,
  FileJson,
  FileText,
  Map,
  RefreshCw,
  Upload,
  X
} from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';
import {
  downloadArchitecturalPdf,
  generateArchitecturalSVG,
  svgStringToPngDataUrl,
  triggerFileDownload
} from '../utils/export2D';
import { ProjectExportData } from '../types';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
}

type ExportTab = 'render3d' | 'plan2d' | 'json';

export const ExportModal: React.FC<ExportModalProps> = ({ open, onClose }) => {
  const {
    projectName,
    room,
    items,
    captureScreenshot,
    importProject
  } = usePlanner();

  const [tab, setTab] = useState<ExportTab>('render3d');
  const [preview3D, setPreview3D] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);

  const safeSlug = useMemo(
    () =>
      (projectName || 'atelier-3d')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'atelier-3d',
    [projectName]
  );

  // Capture clean 3D render automatically when opening the modal
  useEffect(() => {
    if (!open) return;
    let active = true;
    setCapturing(true);
    captureScreenshot().then((img) => {
      if (active) {
        setPreview3D(img);
        setCapturing(false);
      }
    });
    return () => {
      active = false;
    };
  }, [open, captureScreenshot]);

  const planSvg = useMemo(
    () => (open ? generateArchitecturalSVG(projectName, room, items) : ''),
    [open, projectName, room, items]
  );

  const planSvgDataUrl = useMemo(() => {
    if (!planSvg) return '';
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(planSvg)}`;
  }, [planSvg]);

  const jsonPayload = useMemo<ProjectExportData>(
    () => ({
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      projectName,
      room,
      items
    }),
    [projectName, room, items]
  );

  const jsonString = useMemo(
    () => JSON.stringify(jsonPayload, null, 2),
    [jsonPayload]
  );

  if (!open) return null;

  const handleRefresh3D = async () => {
    setCapturing(true);
    const img = await captureScreenshot();
    setPreview3D(img);
    setCapturing(false);
  };

  const handleDownload3DPng = () => {
    if (!preview3D) return;
    triggerFileDownload(preview3D, `${safeSlug}-maquette-3d.png`);
  };

  const handleDownload2DSvg = () => {
    const blob = new Blob([planSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    triggerFileDownload(url, `${safeSlug}-plan-architecte.svg`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownload2DPng = async () => {
    const pngUrl = await svgStringToPngDataUrl(planSvg, 2240, 1600);
    triggerFileDownload(pngUrl, `${safeSlug}-plan-architecte.png`);
  };

  const handleDownload2DPdf = async () => {
    setExportingPdf(true);
    try {
      await downloadArchitecturalPdf(planSvg, `${safeSlug}-plan-architecte.pdf`);
    } finally {
      setExportingPdf(false);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([jsonString], {
      type: 'application/json;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    triggerFileDownload(url, `${safeSlug}-projet.json`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ProjectExportData;
        importProject(parsed);
        onClose();
      } catch {
        alert('Fichier JSON invalide.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-white rounded-3xl shadow-glass-lg border border-slate-200/80 overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Exporter le projet
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Maquette 3D haute définition, plan 2D architecte coté ou sauvegarde JSON
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-6 pt-4">
          <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-slate-100">
            <button
              onClick={() => setTab('render3d')}
              className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                tab === 'render3d'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>1. Maquette 3D (PNG)</span>
            </button>
            <button
              onClick={() => setTab('plan2d')}
              className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                tab === 'plan2d'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Map className="w-4 h-4" />
              <span>2. Plan 2D Architecte</span>
            </button>
            <button
              onClick={() => setTab('json')}
              className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                tab === 'json'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileJson className="w-4 h-4" />
              <span>3. Données (JSON)</span>
            </button>
          </div>
        </div>

        {/* Tab Body */}
        <div className="p-6 flex-1 overflow-y-auto">
          {/* === TAB 1: 3D RENDER === */}
          {tab === 'render3d' && (
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/9] flex items-center justify-center">
                {capturing ? (
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Capture haute résolution en cours...
                  </div>
                ) : preview3D ? (
                  <img
                    src={preview3D}
                    alt="Aperçu rendu 3D"
                    className="w-full h-full object-contain bg-[#f1f4f8]"
                  />
                ) : (
                  <span className="text-xs text-slate-400">
                    Aperçu indisponible
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Capture prise sous l&apos;angle caméra actuel, sans poignées ni interface.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleRefresh3D}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Recapturer
                  </button>
                  <button
                    onClick={handleDownload3DPng}
                    disabled={!preview3D || capturing}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-2 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Télécharger PNG HD
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* === TAB 2: 2D ARCHITECTURAL PLAN === */}
          {tab === 'plan2d' && (
            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-inner p-2">
                <img
                  src={planSvgDataUrl}
                  alt="Plan 2D Architecte"
                  className="w-full h-auto max-h-[430px] object-contain mx-auto"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-500">
                  Vue orthographique cotée ({room.width.toFixed(2)}m ×{' '}
                  {room.length.toFixed(2)}m · {(room.width * room.length).toFixed(1)} m²)
                  avec cartouche professionnel.
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleDownload2DSvg}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    SVG Vectoriel
                  </button>
                  <button
                    onClick={handleDownload2DPng}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <FileImage className="w-3.5 h-3.5" />
                    PNG HD
                  </button>
                  <button
                    onClick={handleDownload2DPdf}
                    disabled={exportingPdf}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-2 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {exportingPdf ? 'Génération PDF...' : 'PDF Imprimable (A4)'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* === TAB 3: JSON DATA === */}
          {tab === 'json' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-950 text-slate-200 p-4 max-h-[340px] overflow-auto font-mono text-[11px] leading-relaxed">
                <pre>{jsonString}</pre>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Sauvegarde complète ({items.length} objets + dimensions &amp; matériaux) réimportable à tout moment.
                </p>
                <div className="flex items-center gap-2">
                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportJsonFile}
                    className="hidden"
                  />
                  <button
                    onClick={() => importInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Importer JSON
                  </button>
                  <button
                    onClick={handleCopyJson}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
                  >
                    {copiedJson ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Copié
                      </>
                    ) : (
                      'Copier'
                    )}
                  </button>
                  <button
                    onClick={handleDownloadJson}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-2"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Télécharger .JSON
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
