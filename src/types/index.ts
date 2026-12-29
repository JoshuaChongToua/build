export type FloorType =
  | 'parquet_light'
  | 'parquet_dark'
  | 'tile_light'
  | 'tile_slate';

export type MaterialPresetId =
  | 'wood_light'
  | 'wood_dark'
  | 'white'
  | 'black'
  | 'fabric_gray'
  | 'fabric_navy'
  | 'fabric_sage'
  | 'terracotta';

export type FurnitureCategory = 'structure' | 'salon' | 'chambre' | 'bureau';

export type FurnitureType =
  // Structure
  | 'door'
  | 'window'
  | 'partition'
  // Salon
  | 'sofa_straight'
  | 'sofa_corner'
  | 'coffee_table'
  | 'tv_unit'
  | 'rug'
  | 'plant'
  // Chambre
  | 'bed_double'
  | 'bed_single'
  | 'nightstand'
  | 'wardrobe'
  // Bureau & Salle à manger
  | 'desk'
  | 'office_chair'
  | 'pc_monitor'
  | 'dining_table'
  | 'chair'
  | 'bookshelf';

export interface MaterialPreset {
  id: MaterialPresetId;
  label: string;
  color: string;
  secondaryColor: string;
  roughness: number;
  metalness: number;
  swatch: string;
}

export interface CatalogItem {
  type: FurnitureType;
  name: string;
  category: FurnitureCategory;
  defaultDimensions: [number, number, number]; // [width, height, depth] in meters
  minDimensions: [number, number, number];
  maxDimensions: [number, number, number];
  defaultMaterial: MaterialPresetId;
  defaultElevation?: number; // e.g., window at 0.9m or pc_monitor at 0.75m
  description: string;
  shortCode: string; // For 2D architectural plan
}

export interface RoomConfig {
  width: number; // X axis in meters (2.0 - 12.0)
  length: number; // Z axis in meters (2.0 - 12.0)
  height: number; // Y axis in meters (2.0 - 4.5)
  floorType: FloorType;
  wallColor: string;
}

export interface FurnitureInstance {
  id: string;
  type: FurnitureType;
  name: string;
  position: [number, number, number]; // [x, y, z] in meters
  rotation: number; // Y rotation in radians
  dimensions: [number, number, number]; // [width, height, depth] in meters
  materialPreset: MaterialPresetId;
  doorFlip?: boolean;
}

export type CameraMode = 'orbit' | 'firstPerson';

export interface SceneSnapshot {
  projectName: string;
  room: RoomConfig;
  items: FurnitureInstance[];
}

export interface ProjectExportData extends SceneSnapshot {
  version: string;
  exportedAt: string;
}
