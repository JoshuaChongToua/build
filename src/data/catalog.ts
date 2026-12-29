import {
  CatalogItem,
  FloorType,
  FurnitureCategory,
  FurnitureInstance,
  MaterialPreset,
  MaterialPresetId,
  RoomConfig
} from '../types';

export const MATERIAL_PRESETS: Record<MaterialPresetId, MaterialPreset> = {
  wood_light: {
    id: 'wood_light',
    label: 'Bois clair',
    color: '#d4b28c',
    secondaryColor: '#b9936a',
    roughness: 0.62,
    metalness: 0.04,
    swatch: '#d4b28c'
  },
  wood_dark: {
    id: 'wood_dark',
    label: 'Bois foncé',
    color: '#5c4033',
    secondaryColor: '#3f2a20',
    roughness: 0.56,
    metalness: 0.06,
    swatch: '#5c4033'
  },
  white: {
    id: 'white',
    label: 'Blanc',
    color: '#f5f6f8',
    secondaryColor: '#dfe3e8',
    roughness: 0.45,
    metalness: 0.04,
    swatch: '#f5f6f8'
  },
  black: {
    id: 'black',
    label: 'Noir',
    color: '#25282e',
    secondaryColor: '#16181c',
    roughness: 0.42,
    metalness: 0.18,
    swatch: '#25282e'
  },
  fabric_gray: {
    id: 'fabric_gray',
    label: 'Tissu gris',
    color: '#8f96a0',
    secondaryColor: '#6f7782',
    roughness: 0.88,
    metalness: 0.0,
    swatch: '#8f96a0'
  },
  fabric_navy: {
    id: 'fabric_navy',
    label: 'Bleu nuit',
    color: '#34495e',
    secondaryColor: '#253545',
    roughness: 0.85,
    metalness: 0.02,
    swatch: '#34495e'
  },
  fabric_sage: {
    id: 'fabric_sage',
    label: 'Vert sauge',
    color: '#7d9382',
    secondaryColor: '#5f7464',
    roughness: 0.85,
    metalness: 0.0,
    swatch: '#7d9382'
  },
  terracotta: {
    id: 'terracotta',
    label: 'Terracotta',
    color: '#c27457',
    secondaryColor: '#9e5940',
    roughness: 0.78,
    metalness: 0.02,
    swatch: '#c27457'
  }
};

export const FLOOR_OPTIONS: {
  id: FloorType;
  label: string;
  preview: string;
}[] = [
  { id: 'parquet_light', label: 'Parquet Chêne Clair', preview: '#d7be9d' },
  { id: 'parquet_dark', label: 'Parquet Noyer', preview: '#75533b' },
  { id: 'tile_light', label: 'Carrelage Pierre', preview: '#e3e2dd' },
  { id: 'tile_slate', label: 'Carrelage Ardoise', preview: '#596069' }
];

export const WALL_COLOR_OPTIONS: { label: string; color: string }[] = [
  { label: 'Blanc Pur', color: '#f7f7f5' },
  { label: 'Blanc Cassé', color: '#f1ede4' },
  { label: 'Gris Perle', color: '#e6e8ec' },
  { label: 'Sable Doux', color: '#e7dfd3' },
  { label: 'Sauge Clair', color: '#dde5de' }
];

export const CATEGORY_META: Record<
  FurnitureCategory,
  { label: string; description: string }
> = {
  structure: { label: 'Structure', description: 'Portes, fenêtres et cloisons' },
  salon: { label: 'Salon', description: 'Canapés, tables, TV et déco' },
  chambre: { label: 'Chambre', description: 'Lits, chevets et rangements' },
  bureau: { label: 'Bureau & Repas', description: 'Bureau, chaise et salle à manger' }
};

export const CATALOG_ITEMS: CatalogItem[] = [
  // --- STRUCTURE ---
  {
    type: 'door',
    name: 'Porte intérieure',
    category: 'structure',
    defaultDimensions: [0.9, 2.1, 0.14],
    minDimensions: [0.65, 1.85, 0.08],
    maxDimensions: [1.4, 2.5, 0.3],
    defaultMaterial: 'white',
    description: 'Porte battante avec cadre et sens d’ouverture',
    shortCode: 'P'
  },
  {
    type: 'window',
    name: 'Fenêtre vitrée',
    category: 'structure',
    defaultDimensions: [1.4, 1.25, 0.16],
    minDimensions: [0.6, 0.6, 0.08],
    maxDimensions: [3.2, 2.2, 0.3],
    defaultMaterial: 'white',
    defaultElevation: 0.9,
    description: 'Fenêtre double vantail avec vitrage semi-transparent',
    shortCode: 'F'
  },
  {
    type: 'partition',
    name: 'Cloison',
    category: 'structure',
    defaultDimensions: [1.6, 2.5, 0.12],
    minDimensions: [0.4, 1.0, 0.06],
    maxDimensions: [6.0, 3.8, 0.4],
    defaultMaterial: 'white',
    description: 'Cloison de séparation avec plinthe intégrée',
    shortCode: 'CL'
  },

  // --- SALON ---
  {
    type: 'sofa_straight',
    name: 'Canapé droit',
    category: 'salon',
    defaultDimensions: [2.1, 0.82, 0.92],
    minDimensions: [1.2, 0.65, 0.7],
    maxDimensions: [3.4, 1.2, 1.3],
    defaultMaterial: 'fabric_gray',
    description: 'Canapé 3 places contemporain aux lignes épurées',
    shortCode: 'CAN'
  },
  {
    type: 'sofa_corner',
    name: "Canapé d'angle",
    category: 'salon',
    defaultDimensions: [2.5, 0.82, 1.75],
    minDimensions: [1.8, 0.65, 1.2],
    maxDimensions: [3.8, 1.2, 2.6],
    defaultMaterial: 'fabric_navy',
    description: 'Canapé d’angle avec méridienne confortable',
    shortCode: 'ANG'
  },
  {
    type: 'coffee_table',
    name: 'Table basse',
    category: 'salon',
    defaultDimensions: [1.1, 0.42, 0.62],
    minDimensions: [0.5, 0.25, 0.4],
    maxDimensions: [2.0, 0.7, 1.2],
    defaultMaterial: 'wood_light',
    description: 'Table basse scandinave à double plateau',
    shortCode: 'TB'
  },
  {
    type: 'tv_unit',
    name: 'Meuble TV + TV',
    category: 'salon',
    defaultDimensions: [1.65, 1.18, 0.44],
    minDimensions: [1.0, 0.85, 0.32],
    maxDimensions: [2.8, 1.7, 0.7],
    defaultMaterial: 'wood_dark',
    description: 'Meuble bas audio-vidéo avec écran plat 4K',
    shortCode: 'TV'
  },
  {
    type: 'rug',
    name: 'Tapis tissé',
    category: 'salon',
    defaultDimensions: [2.2, 0.025, 1.6],
    minDimensions: [0.8, 0.015, 0.6],
    maxDimensions: [4.5, 0.06, 4.0],
    defaultMaterial: 'fabric_gray',
    description: 'Tapis texturé moderne à bordure douce',
    shortCode: 'TAP'
  },
  {
    type: 'plant',
    name: 'Plante en pot',
    category: 'salon',
    defaultDimensions: [0.52, 1.25, 0.52],
    minDimensions: [0.25, 0.4, 0.25],
    maxDimensions: [1.2, 2.3, 1.2],
    defaultMaterial: 'terracotta',
    description: 'Plante d’intérieur feuillue dans pot céramique',
    shortCode: 'PL'
  },

  // --- CHAMBRE ---
  {
    type: 'bed_double',
    name: 'Lit double',
    category: 'chambre',
    defaultDimensions: [1.72, 1.02, 2.12],
    minDimensions: [1.3, 0.75, 1.8],
    maxDimensions: [2.3, 1.4, 2.4],
    defaultMaterial: 'wood_light',
    description: 'Lit 2 personnes 160×200 avec tête de lit et oreillers',
    shortCode: 'LIT2'
  },
  {
    type: 'bed_single',
    name: 'Lit simple',
    category: 'chambre',
    defaultDimensions: [1.02, 0.96, 2.04],
    minDimensions: [0.8, 0.7, 1.75],
    maxDimensions: [1.4, 1.35, 2.3],
    defaultMaterial: 'white',
    description: 'Lit 1 personne 90×190 avec couette et oreiller',
    shortCode: 'LIT1'
  },
  {
    type: 'nightstand',
    name: 'Table de chevet',
    category: 'chambre',
    defaultDimensions: [0.48, 0.54, 0.4],
    minDimensions: [0.3, 0.35, 0.28],
    maxDimensions: [0.85, 0.85, 0.65],
    defaultMaterial: 'wood_light',
    description: 'Chevet 2 tiroirs avec lampe de lecture',
    shortCode: 'CHV'
  },
  {
    type: 'wardrobe',
    name: 'Armoire / Dressing',
    category: 'chambre',
    defaultDimensions: [1.5, 2.15, 0.6],
    minDimensions: [0.7, 1.4, 0.4],
    maxDimensions: [3.2, 2.6, 0.9],
    defaultMaterial: 'white',
    description: 'Grande armoire double porte à poignées verticales',
    shortCode: 'ARM'
  },

  // --- BUREAU & SALLE À MANGER ---
  {
    type: 'desk',
    name: 'Bureau rectangulaire',
    category: 'bureau',
    defaultDimensions: [1.45, 0.75, 0.72],
    minDimensions: [0.8, 0.62, 0.45],
    maxDimensions: [2.4, 1.15, 1.2],
    defaultMaterial: 'wood_light',
    description: 'Bureau minimaliste à piètement architectural',
    shortCode: 'BUR'
  },
  {
    type: 'office_chair',
    name: 'Chaise de bureau',
    category: 'bureau',
    defaultDimensions: [0.62, 0.98, 0.62],
    minDimensions: [0.45, 0.75, 0.45],
    maxDimensions: [0.9, 1.35, 0.9],
    defaultMaterial: 'black',
    description: 'Fauteuil ergonomique pivotant sur roulettes',
    shortCode: 'CB'
  },
  {
    type: 'pc_monitor',
    name: 'Écran PC',
    category: 'bureau',
    defaultDimensions: [0.68, 0.46, 0.2],
    minDimensions: [0.38, 0.28, 0.12],
    maxDimensions: [1.3, 0.8, 0.4],
    defaultMaterial: 'black',
    defaultElevation: 0.75,
    description: 'Écran large ultra-fin sur pied métallique',
    shortCode: 'PC'
  },
  {
    type: 'dining_table',
    name: 'Table à manger',
    category: 'bureau',
    defaultDimensions: [1.65, 0.76, 0.92],
    minDimensions: [0.8, 0.65, 0.65],
    maxDimensions: [3.0, 1.0, 1.5],
    defaultMaterial: 'wood_dark',
    description: 'Table conviviale 6 personnes en bois massif',
    shortCode: 'TM'
  },
  {
    type: 'chair',
    name: 'Chaise',
    category: 'bureau',
    defaultDimensions: [0.46, 0.84, 0.5],
    minDimensions: [0.35, 0.68, 0.38],
    maxDimensions: [0.7, 1.1, 0.7],
    defaultMaterial: 'wood_light',
    description: 'Chaise de salle à manger design épuré',
    shortCode: 'CH'
  },
  {
    type: 'bookshelf',
    name: 'Bibliothèque',
    category: 'bureau',
    defaultDimensions: [1.05, 1.92, 0.34],
    minDimensions: [0.5, 0.9, 0.24],
    maxDimensions: [2.6, 2.5, 0.65],
    defaultMaterial: 'wood_light',
    description: 'Étagère 5 niveaux avec livres et objets déco',
    shortCode: 'BIB'
  }
];

export const CATALOG_MAP: Record<string, CatalogItem> = Object.fromEntries(
  CATALOG_ITEMS.map((item) => [item.type, item])
);

export const DEFAULT_ROOM: RoomConfig = {
  width: 4.0,
  length: 5.0,
  height: 2.5,
  floorType: 'parquet_light',
  wallColor: '#f7f7f5'
};

export const INITIAL_ITEMS: FurnitureInstance[] = [
  {
    id: 'init-window-1',
    type: 'window',
    name: 'Fenêtre vitrée',
    position: [0, 0.9, -2.46],
    rotation: 0,
    dimensions: [1.6, 1.25, 0.14],
    materialPreset: 'white'
  },
  {
    id: 'init-door-1',
    type: 'door',
    name: 'Porte intérieure',
    position: [-1.96, 0, 1.65],
    rotation: Math.PI / 2,
    dimensions: [0.9, 2.1, 0.14],
    materialPreset: 'white',
    doorFlip: false
  },
  {
    id: 'init-rug-1',
    type: 'rug',
    name: 'Tapis tissé',
    position: [-0.2, 0, -0.35],
    rotation: 0,
    dimensions: [2.3, 0.025, 1.75],
    materialPreset: 'fabric_gray'
  },
  {
    id: 'init-sofa-1',
    type: 'sofa_straight',
    name: 'Canapé droit',
    position: [-1.42, 0, -0.35],
    rotation: Math.PI / 2,
    dimensions: [2.1, 0.82, 0.92],
    materialPreset: 'fabric_sage'
  },
  {
    id: 'init-coffee-1',
    type: 'coffee_table',
    name: 'Table basse',
    position: [-0.25, 0, -0.35],
    rotation: Math.PI / 2,
    dimensions: [1.05, 0.4, 0.58],
    materialPreset: 'wood_light'
  },
  {
    id: 'init-tv-1',
    type: 'tv_unit',
    name: 'Meuble TV + TV',
    position: [1.68, 0, -0.35],
    rotation: -Math.PI / 2,
    dimensions: [1.65, 1.18, 0.44],
    materialPreset: 'wood_dark'
  },
  {
    id: 'init-plant-1',
    type: 'plant',
    name: 'Plante en pot',
    position: [1.52, 0, -1.95],
    rotation: 0,
    dimensions: [0.54, 1.32, 0.54],
    materialPreset: 'terracotta'
  },
  {
    id: 'init-desk-1',
    type: 'desk',
    name: 'Bureau rectangulaire',
    position: [0.85, 0, 1.9],
    rotation: Math.PI,
    dimensions: [1.45, 0.75, 0.72],
    materialPreset: 'wood_light'
  },
  {
    id: 'init-monitor-1',
    type: 'pc_monitor',
    name: 'Écran PC',
    position: [0.85, 0.75, 2.08],
    rotation: Math.PI,
    dimensions: [0.68, 0.46, 0.2],
    materialPreset: 'black'
  },
  {
    id: 'init-office-chair-1',
    type: 'office_chair',
    name: 'Chaise de bureau',
    position: [0.85, 0, 1.25],
    rotation: 0,
    dimensions: [0.62, 0.98, 0.62],
    materialPreset: 'black'
  },
  {
    id: 'init-bookshelf-1',
    type: 'bookshelf',
    name: 'Bibliothèque',
    position: [-1.3, 0, -2.26],
    rotation: 0,
    dimensions: [1.05, 1.92, 0.34],
    materialPreset: 'wood_light'
  }
];
