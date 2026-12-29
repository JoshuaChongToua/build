# Atelier 3D — Application d'Aménagement d'Intérieur 3D

Application web moderne et minimaliste d'aménagement d'intérieur en 3D développée avec **React**, **TypeScript**, **Tailwind CSS**, **Three.js** (`@react-three/fiber`, `@react-three/drei`) et **Lucide React**.

## Ouvrir et lancer dans WebStorm

1. Ouvrez directement ce dossier (`e:\projet_antigravity\papers`) dans **WebStorm** (`File > Open`).
2. WebStorm détecte automatiquement `package.json`, `tsconfig.json` et `vite.config.ts`.
3. Installez les dépendances (si ce n'est pas déjà fait) :
   ```bash
   npm install
   ```
4. Lancez le serveur de développement via la fenêtre **npm** de WebStorm (`dev`) ou dans le terminal intégré :
   ```bash
   npm run dev
   ```
5. Ouvrez l'URL affichée (par défaut `http://localhost:5173`).

## Architecture des composants

- `src/components/Scene3D.tsx` — Scène Three.js, éclairage studio, ombres de contact, contrôles caméra hybrides et capture PNG HD.
- `src/components/RoomBuilder.tsx` — Pièce personnalisable (parquet/carrelage procédural, murs avec plinthes, cutaway intelligent style Les Sims, poignées 3D sur les murs et cotes au sol en 3D).
- `src/components/FurnitureItem.tsx` & `src/components/furnitureModels.tsx` — 19 meubles et éléments architecturaux procéduraux avec glisser-déposer, magnétisme 5 cm et limites des murs.
- `src/components/ResizeGizmo.tsx` — Gizmo de redimensionnement style fenêtre Windows (4 poignées latérales, 4 poignées d'angle proportionnelles, 1 poignée supérieure de hauteur + info-bulle en cm).
- `src/components/SidebarCatalog.tsx` — Barre latérale gauche rétractable (Catalogue par catégories + Paramètres de la pièce).
- `src/components/TopToolbar.tsx` — Barre supérieure minimaliste (Annuler/Rétablir, Grille 5cm, Cutaway, Cotes 3D, Orbite / Vue Intérieure 1,70m, Import JSON, Exporter).
- `src/components/ContextPanel.tsx` — Panneau flottant de l'objet sélectionné (matériaux/couleurs, cotes exactes, rotation, élévation, dupliquer, supprimer).
- `src/components/ExportModal.tsx` & `src/utils/export2D.ts` — Export Maquette 3D PNG HD, Plan 2D Architecte (SVG / PNG / PDF A4 imprimable avec cartouche) et Sauvegarde/Import JSON.
