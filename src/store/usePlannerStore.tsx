import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import {
  CameraMode,
  FurnitureInstance,
  FurnitureType,
  MaterialPresetId,
  ProjectExportData,
  RoomConfig,
  SceneSnapshot
} from '../types';
import { CATALOG_MAP, DEFAULT_ROOM, INITIAL_ITEMS } from '../data/catalog';

interface PlannerContextValue {
  projectName: string;
  setProjectName: (name: string) => void;
  room: RoomConfig;
  items: FurnitureInstance[];
  selectedId: string | null;
  selectItem: (id: string | null) => void;
  snapEnabled: boolean;
  setSnapEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  smartCutaway: boolean;
  setSmartCutaway: React.Dispatch<React.SetStateAction<boolean>>;
  cameraMode: CameraMode;
  setCameraMode: React.Dispatch<React.SetStateAction<CameraMode>>;
  showDimensions: boolean;
  setShowDimensions: React.Dispatch<React.SetStateAction<boolean>>;
  isDraggingGizmo: boolean;
  setIsDraggingGizmo: (v: boolean) => void;
  resetCameraTrigger: number;
  triggerResetCamera: () => void;
  isCapturingClean: boolean;
  captureScreenshot: () => Promise<string | null>;
  registerCaptureHandler: (fn: () => string | null) => void;

  // Mutators with undo/redo support
  updateRoom: (patch: Partial<RoomConfig>, commitHistory?: boolean) => void;
  commitCurrentToHistory: () => void;
  addFurniture: (type: FurnitureType) => void;
  updateFurniture: (
    id: string,
    patch: Partial<FurnitureInstance>,
    commitHistory?: boolean
  ) => void;
  rotateFurniture: (id: string, deltaRadians: number) => void;
  duplicateFurniture: (id: string) => void;
  deleteFurniture: (id: string) => void;
  clearRoom: () => void;
  loadStarterLayout: () => void;
  importProject: (data: ProjectExportData) => void;

  // History
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
}

const PlannerContext = createContext<PlannerContextValue | null>(null);

const MAX_HISTORY = 50;

export function clampPositionToRoom(
  pos: [number, number, number],
  dims: [number, number, number],
  rotation: number,
  room: RoomConfig
): [number, number, number] {
  const [w, , d] = dims;
  const cos = Math.abs(Math.cos(rotation));
  const sin = Math.abs(Math.sin(rotation));
  const halfX = (w * cos + d * sin) / 2;
  const halfZ = (w * sin + d * cos) / 2;

  const limitX = Math.max(0, room.width / 2 - halfX);
  const limitZ = Math.max(0, room.length / 2 - halfZ);

  const clampedX = Math.min(limitX, Math.max(-limitX, pos[0]));
  const clampedZ = Math.min(limitZ, Math.max(-limitZ, pos[2]));
  const clampedY = Math.max(0, Math.min(room.height - 0.1, pos[1]));

  return [clampedX, clampedY, clampedZ];
}

function cloneSnapshot(s: SceneSnapshot): SceneSnapshot {
  return {
    projectName: s.projectName,
    room: { ...s.room },
    items: s.items.map((it) => ({
      ...it,
      position: [...it.position] as [number, number, number],
      dimensions: [...it.dimensions] as [number, number, number]
    }))
  };
}

export const PlannerProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const [snapshot, setSnapshot] = useState<SceneSnapshot>(() => ({
    projectName: 'Salon & Bureau Moderne',
    room: { ...DEFAULT_ROOM },
    items: INITIAL_ITEMS.map((it) => ({
      ...it,
      position: [...it.position] as [number, number, number],
      dimensions: [...it.dimensions] as [number, number, number]
    }))
  }));

  const [past, setPast] = useState<SceneSnapshot[]>([]);
  const [future, setFuture] = useState<SceneSnapshot[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [snapEnabled, setSnapEnabled] = useState<boolean>(true);
  const [smartCutaway, setSmartCutaway] = useState<boolean>(true);
  const [cameraMode, setCameraMode] = useState<CameraMode>('orbit');
  const [showDimensions, setShowDimensions] = useState<boolean>(true);
  const [isDraggingGizmo, setIsDraggingGizmo] = useState<boolean>(false);
  const [resetCameraTrigger, setResetCameraTrigger] = useState<number>(0);
  const [isCapturingClean, setIsCapturingClean] = useState<boolean>(false);

  const snapshotRef = useRef<SceneSnapshot>(snapshot);
  snapshotRef.current = snapshot;

  const preDragSnapshotRef = useRef<SceneSnapshot | null>(null);
  const captureHandlerRef = useRef<(() => string | null) | null>(null);

  const pushHistory = useCallback((prev: SceneSnapshot) => {
    setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), cloneSnapshot(prev)]);
    setFuture([]);
  }, []);

  const commitCurrentToHistory = useCallback(() => {
    if (preDragSnapshotRef.current) {
      pushHistory(preDragSnapshotRef.current);
      preDragSnapshotRef.current = null;
    }
  }, [pushHistory]);

  const setProjectName = useCallback((projectName: string) => {
    setSnapshot((prev) => ({ ...prev, projectName }));
  }, []);

  const updateRoom = useCallback(
    (patch: Partial<RoomConfig>, commitHistory = true) => {
      setSnapshot((prev) => {
        if (commitHistory) {
          pushHistory(prev);
          preDragSnapshotRef.current = null;
        } else if (!preDragSnapshotRef.current) {
          preDragSnapshotRef.current = cloneSnapshot(prev);
        }

        const nextRoom: RoomConfig = {
          ...prev.room,
          ...patch,
          width: Math.min(12, Math.max(2, patch.width ?? prev.room.width)),
          length: Math.min(12, Math.max(2, patch.length ?? prev.room.length)),
          height: Math.min(4.5, Math.max(2, patch.height ?? prev.room.height))
        };

        // Keep existing furniture inside updated room boundaries
        const nextItems = prev.items.map((item) => ({
          ...item,
          position: clampPositionToRoom(
            item.position,
            item.dimensions,
            item.rotation,
            nextRoom
          )
        }));

        return {
          ...prev,
          room: nextRoom,
          items: nextItems
        };
      });
    },
    [pushHistory]
  );

  const addFurniture = useCallback(
    (type: FurnitureType) => {
      const def = CATALOG_MAP[type];
      if (!def) return;

      const id = `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setSnapshot((prev) => {
        pushHistory(prev);
        const y = def.defaultElevation ?? 0;
        let x = 0;
        let z = 0;
        // Place doors & windows neatly against the back wall by default
        if (type === 'window' || type === 'door') {
          z = -prev.room.length / 2 + def.defaultDimensions[2] / 2;
        } else {
          // Slight offset so repeated additions don't completely overlap
          const count = prev.items.length % 5;
          x = (count - 2) * 0.18;
          z = (count - 2) * 0.14;
        }

        const pos = clampPositionToRoom(
          [x, y, z],
          def.defaultDimensions,
          0,
          prev.room
        );

        const newItem: FurnitureInstance = {
          id,
          type,
          name: def.name,
          position: pos,
          rotation: 0,
          dimensions: [...def.defaultDimensions] as [number, number, number],
          materialPreset: def.defaultMaterial,
          doorFlip: type === 'door' ? false : undefined
        };

        return {
          ...prev,
          items: [...prev.items, newItem]
        };
      });
      setSelectedId(id);
    },
    [pushHistory]
  );

  const updateFurniture = useCallback(
    (id: string, patch: Partial<FurnitureInstance>, commitHistory = true) => {
      setSnapshot((prev) => {
        if (commitHistory) {
          pushHistory(prev);
          preDragSnapshotRef.current = null;
        } else if (!preDragSnapshotRef.current) {
          preDragSnapshotRef.current = cloneSnapshot(prev);
        }

        const nextItems = prev.items.map((item) => {
          if (item.id !== id) return item;
          const nextDims = patch.dimensions ?? item.dimensions;
          const nextRot = patch.rotation ?? item.rotation;
          const rawPos = patch.position ?? item.position;
          const clampedPos = clampPositionToRoom(
            rawPos,
            nextDims,
            nextRot,
            prev.room
          );
          return {
            ...item,
            ...patch,
            dimensions: nextDims,
            rotation: nextRot,
            position: clampedPos
          };
        });

        return { ...prev, items: nextItems };
      });
    },
    [pushHistory]
  );

  const rotateFurniture = useCallback(
    (id: string, deltaRadians: number) => {
      setSnapshot((prev) => {
        pushHistory(prev);
        const nextItems = prev.items.map((item) => {
          if (item.id !== id) return item;
          const nextRot = (item.rotation + deltaRadians) % (Math.PI * 2);
          const clampedPos = clampPositionToRoom(
            item.position,
            item.dimensions,
            nextRot,
            prev.room
          );
          return { ...item, rotation: nextRot, position: clampedPos };
        });
        return { ...prev, items: nextItems };
      });
    },
    [pushHistory]
  );

  const duplicateFurniture = useCallback(
    (id: string) => {
      const source = snapshotRef.current.items.find((i) => i.id === id);
      if (!source) return;
      const newId = `${source.type}-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      setSnapshot((prev) => {
        pushHistory(prev);
        const rawPos: [number, number, number] = [
          source.position[0] + 0.35,
          source.position[1],
          source.position[2] + 0.35
        ];
        const pos = clampPositionToRoom(
          rawPos,
          source.dimensions,
          source.rotation,
          prev.room
        );
        const copy: FurnitureInstance = {
          ...source,
          id: newId,
          position: pos,
          dimensions: [...source.dimensions] as [number, number, number]
        };
        return { ...prev, items: [...prev.items, copy] };
      });
      setSelectedId(newId);
    },
    [pushHistory]
  );

  const deleteFurniture = useCallback(
    (id: string) => {
      setSnapshot((prev) => {
        pushHistory(prev);
        return { ...prev, items: prev.items.filter((i) => i.id !== id) };
      });
      setSelectedId((curr) => (curr === id ? null : curr));
    },
    [pushHistory]
  );

  const clearRoom = useCallback(() => {
    setSnapshot((prev) => {
      pushHistory(prev);
      return { ...prev, items: [] };
    });
    setSelectedId(null);
  }, [pushHistory]);

  const loadStarterLayout = useCallback(() => {
    setSnapshot((prev) => {
      pushHistory(prev);
      return {
        projectName: 'Salon & Bureau Moderne',
        room: { ...DEFAULT_ROOM },
        items: INITIAL_ITEMS.map((it) => ({
          ...it,
          position: [...it.position] as [number, number, number],
          dimensions: [...it.dimensions] as [number, number, number]
        }))
      };
    });
    setSelectedId(null);
  }, [pushHistory]);

  const importProject = useCallback(
    (data: ProjectExportData) => {
      if (!data || !data.room || !Array.isArray(data.items)) return;
      setSnapshot((prev) => {
        pushHistory(prev);
        return {
          projectName: data.projectName || 'Projet importé',
          room: {
            width: Number(data.room.width) || 4,
            length: Number(data.room.length) || 5,
            height: Number(data.room.height) || 2.5,
            floorType: data.room.floorType || 'parquet_light',
            wallColor: data.room.wallColor || '#f7f7f5'
          },
          items: data.items.map((it) => ({
            ...it,
            id: it.id || `imp-${Math.random().toString(36).slice(2, 8)}`,
            materialPreset: (it.materialPreset || 'wood_light') as MaterialPresetId,
            position: [
              Number(it.position?.[0]) || 0,
              Number(it.position?.[1]) || 0,
              Number(it.position?.[2]) || 0
            ],
            dimensions: [
              Number(it.dimensions?.[0]) || 1,
              Number(it.dimensions?.[1]) || 1,
              Number(it.dimensions?.[2]) || 1
            ],
            rotation: Number(it.rotation) || 0
          }))
        };
      });
      setSelectedId(null);
    },
    [pushHistory]
  );

  const undo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      setFuture((f) => [cloneSnapshot(snapshotRef.current), ...f]);
      setSnapshot(cloneSnapshot(previous));
      setSelectedId(null);
      return prevPast.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const next = prevFuture[0];
      setPast((p) => [...p, cloneSnapshot(snapshotRef.current)]);
      setSnapshot(cloneSnapshot(next));
      setSelectedId(null);
      return prevFuture.slice(1);
    });
  }, []);

  const triggerResetCamera = useCallback(() => {
    setResetCameraTrigger((n) => n + 1);
  }, []);

  const registerCaptureHandler = useCallback((fn: () => string | null) => {
    captureHandlerRef.current = fn;
  }, []);

  const captureScreenshot = useCallback(async (): Promise<string | null> => {
    setIsCapturingClean(true);
    // Wait two animation frames so gizmos & wall handles hide completely before reading WebGL buffer
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    );
    const dataUrl = captureHandlerRef.current ? captureHandlerRef.current() : null;
    setIsCapturingClean(false);
    return dataUrl;
  }, []);

  const value = useMemo<PlannerContextValue>(
    () => ({
      projectName: snapshot.projectName,
      setProjectName,
      room: snapshot.room,
      items: snapshot.items,
      selectedId,
      selectItem: setSelectedId,
      snapEnabled,
      setSnapEnabled,
      smartCutaway,
      setSmartCutaway,
      cameraMode,
      setCameraMode,
      showDimensions,
      setShowDimensions,
      isDraggingGizmo,
      setIsDraggingGizmo,
      resetCameraTrigger,
      triggerResetCamera,
      isCapturingClean,
      captureScreenshot,
      registerCaptureHandler,
      updateRoom,
      commitCurrentToHistory,
      addFurniture,
      updateFurniture,
      rotateFurniture,
      duplicateFurniture,
      deleteFurniture,
      clearRoom,
      loadStarterLayout,
      importProject,
      canUndo: past.length > 0,
      canRedo: future.length > 0,
      undo,
      redo
    }),
    [
      snapshot,
      setProjectName,
      selectedId,
      snapEnabled,
      smartCutaway,
      cameraMode,
      showDimensions,
      isDraggingGizmo,
      resetCameraTrigger,
      triggerResetCamera,
      isCapturingClean,
      captureScreenshot,
      registerCaptureHandler,
      updateRoom,
      commitCurrentToHistory,
      addFurniture,
      updateFurniture,
      rotateFurniture,
      duplicateFurniture,
      deleteFurniture,
      clearRoom,
      loadStarterLayout,
      importProject,
      past.length,
      future.length,
      undo,
      redo
    ]
  );

  return (
    <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>
  );
};

export function usePlanner(): PlannerContextValue {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error('usePlanner must be used inside PlannerProvider');
  return ctx;
}
