import { jsPDF } from 'jspdf';
import { FurnitureInstance, RoomConfig } from '../types';
import { CATALOG_MAP } from '../data/catalog';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtMeters(m: number): string {
  return `${m.toFixed(2).replace('.', ',')} m`;
}

function renderFurnitureSvgSymbol(
  item: FurnitureInstance,
  scale: number
): string {
  const w = item.dimensions[0] * scale;
  const d = item.dimensions[2] * scale;
  const hw = w / 2;
  const hd = d / 2;
  const deg = (-item.rotation * 180) / Math.PI;
  const def = CATALOG_MAP[item.type];
  const label = def?.shortCode ?? item.name.slice(0, 4).toUpperCase();
  const dimText = `${Math.round(item.dimensions[0] * 100)}×${Math.round(
    item.dimensions[2] * 100
  )}`;

  let shape = '';

  switch (item.type) {
    case 'door': {
      const dir = item.doorFlip ? -1 : 1;
      const hingeX = dir > 0 ? -hw : hw;
      const openEndX = hingeX;
      const openEndY = hd + w;
      const sweep = dir > 0 ? 1 : 0;
      shape = `
        <rect x="${-hw}" y="${-hd}" width="${w}" height="${d}" fill="#ffffff" stroke="#0f172a" stroke-width="1.4" />
        <line x1="${hingeX}" y1="${hd}" x2="${openEndX}" y2="${openEndY}" stroke="#0f172a" stroke-width="2" />
        <path d="M ${hingeX + dir * w} ${hd} A ${w} ${w} 0 0 ${sweep} ${openEndX} ${openEndY}" fill="none" stroke="#334155" stroke-width="1.1" stroke-dasharray="4,3" />
      `;
      break;
    }
    case 'window': {
      shape = `
        <rect x="${-hw}" y="${-hd}" width="${w}" height="${d}" fill="#ffffff" stroke="#0f172a" stroke-width="1.5" />
        <line x1="${-hw}" y1="${-hd * 0.25}" x2="${hw}" y2="${-hd * 0.25}" stroke="#0f172a" stroke-width="1.1" />
        <line x1="${-hw}" y1="${hd * 0.25}" x2="${hw}" y2="${hd * 0.25}" stroke="#0f172a" stroke-width="1.1" />
        <line x1="0" y1="${-hd}" x2="0" y2="${hd}" stroke="#0f172a" stroke-width="1.1" />
      `;
      break;
    }
    case 'partition': {
      shape = `
        <rect x="${-hw}" y="${-hd}" width="${w}" height="${d}" fill="url(#wallHatch)" stroke="#0f172a" stroke-width="1.8" />
      `;
      break;
    }
    case 'sofa_straight': {
      const back = Math.min(d * 0.26, 22);
      const arm = Math.min(w * 0.12, 18);
      shape = `
        <rect x="${-hw}" y="${-hd}" width="${w}" height="${d}" rx="3" fill="#ffffff" stroke="#0f172a" stroke-width="1.4" />
        <rect x="${-hw}" y="${-hd}" width="${w}" height="${back}" fill="#f1f5f9" stroke="#0f172a" stroke-width="1" />
        <rect x="${-hw}" y="${-hd}" width="${arm}" height="${d}" fill="#f8fafc" stroke="#0f172a" stroke-width="1" />
        <rect x="${hw - arm}" y="${-hd}" width="${arm}" height="${d}" fill="#f8fafc" stroke="#0f172a" stroke-width="1" />
        <line x1="0" y1="${-hd + back}" x2="0" y2="${hd}" stroke="#64748b" stroke-width="0.9" />
      `;
      break;
    }
    case 'sofa_corner': {
      const mainD = d * 0.52;
      const chaiseW = w * 0.38;
      shape = `
        <path d="M ${-hw} ${-hd} H ${hw} V ${hd} H ${hw - chaiseW} V ${-hd + mainD} H ${-hw} Z" fill="#ffffff" stroke="#0f172a" stroke-width="1.5" />
        <rect x="${-hw}" y="${-hd}" width="${w}" height="${Math.min(18, mainD * 0.25)}" fill="#f1f5f9" stroke="#0f172a" stroke-width="0.9" />
      `;
      break;
    }
    case 'bed_double':
    case 'bed_single': {
      const isDouble = item.type === 'bed_double';
      const headH = Math.min(12, d * 0.08);
      const pillowH = d * 0.17;
      shape = `
        <rect x="${-hw}" y="${-hd}" width="${w}" height="${d}" rx="2" fill="#ffffff" stroke="#0f172a" stroke-width="1.5" />
        <rect x="${-hw}" y="${-hd}" width="${w}" height="${headH}" fill="#e2e8f0" stroke="#0f172a" stroke-width="1" />
        ${
          isDouble
            ? `<rect x="${-hw + 6}" y="${-hd + headH + 5}" width="${hw - 10}" height="${pillowH}" rx="3" fill="#f8fafc" stroke="#475569" stroke-width="0.9" />
               <rect x="${4}" y="${-hd + headH + 5}" width="${hw - 10}" height="${pillowH}" rx="3" fill="#f8fafc" stroke="#475569" stroke-width="0.9" />`
            : `<rect x="${-hw + 8}" y="${-hd + headH + 5}" width="${w - 16}" height="${pillowH}" rx="3" fill="#f8fafc" stroke="#475569" stroke-width="0.9" />`
        }
        <line x1="${-hw}" y1="${-hd + d * 0.38}" x2="${hw}" y2="${-hd + d * 0.38}" stroke="#475569" stroke-width="1" />
        <line x1="${-hw}" y1="${-hd + d * 0.43}" x2="${hw}" y2="${-hd + d * 0.43}" stroke="#94a3b8" stroke-width="0.8" stroke-dasharray="3,2" />
      `;
      break;
    }
    case 'plant': {
      const r = Math.min(hw, hd);
      shape = `
        <circle cx="0" cy="0" r="${r}" fill="#f8fafc" stroke="#0f172a" stroke-width="1.3" />
        <circle cx="0" cy="0" r="${r * 0.55}" fill="none" stroke="#334155" stroke-width="0.9" stroke-dasharray="3,2" />
        <line x1="${-r * 0.75}" y1="0" x2="${r * 0.75}" y2="0" stroke="#475569" stroke-width="0.8" />
        <line x1="0" y1="${-r * 0.75}" x2="0" y2="${r * 0.75}" stroke="#475569" stroke-width="0.8" />
      `;
      break;
    }
    case 'rug': {
      shape = `
        <rect x="${-hw}" y="${-hd}" width="${w}" height="${d}" fill="none" stroke="#64748b" stroke-width="1.1" stroke-dasharray="6,4" />
        <rect x="${-hw + 5}" y="${-hd + 5}" width="${Math.max(4, w - 10)}" height="${Math.max(4, d - 10)}" fill="none" stroke="#94a3b8" stroke-width="0.7" />
      `;
      break;
    }
    case 'office_chair':
    case 'chair': {
      shape = `
        <rect x="${-hw}" y="${-hd}" width="${w}" height="${d}" rx="4" fill="#ffffff" stroke="#0f172a" stroke-width="1.2" />
        <rect x="${-hw + 3}" y="${-hd}" width="${Math.max(4, w - 6)}" height="${Math.max(5, d * 0.22)}" fill="#e2e8f0" stroke="#0f172a" stroke-width="0.9" />
      `;
      break;
    }
    default: {
      shape = `
        <rect x="${-hw}" y="${-hd}" width="${w}" height="${d}" fill="#ffffff" stroke="#0f172a" stroke-width="1.35" />
      `;
      break;
    }
  }

  const showLabels = item.type !== 'window' && item.type !== 'door' && item.type !== 'partition';
  const showDims = showLabels && w > 42 && d > 28;

  return `
    <g transform="translate(${(item.position[0] * scale).toFixed(1)}, ${(item.position[2] * scale).toFixed(1)}) rotate(${deg.toFixed(1)})">
      ${shape}
      ${
        showLabels
          ? `<text x="0" y="${showDims ? -2 : 3}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#0f172a">${escapeXml(label)}</text>`
          : ''
      }
      ${
        showDims
          ? `<text x="0" y="9" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="7.5" fill="#475569">${dimText}</text>`
          : ''
      }
    </g>
  `;
}

/**
 * Generates a complete, printable black-and-white architectural 2D plan SVG
 * with hatched walls, cotes in m/cm, furniture symbols, area in m², North arrow,
 * and a professional title block (cartouche).
 */
export function generateArchitecturalSVG(
  projectName: string,
  room: RoomConfig,
  items: FurnitureInstance[]
): string {
  const svgW = 1120;
  const svgH = 800;
  const cartoucheH = 110;
  const drawAreaW = svgW - 120;
  const drawAreaH = svgH - cartoucheH - 130;

  const scale = Math.min(
    drawAreaW / (room.width + 1.6),
    drawAreaH / (room.length + 1.6),
    130
  );

  const cx = svgW / 2;
  const cy = (svgH - cartoucheH) / 2 + 8;

  const roomWpx = room.width * scale;
  const roomLpx = room.length * scale;
  const wallTpx = Math.max(8, 0.14 * scale);

  const rx0 = cx - roomWpx / 2;
  const ry0 = cy - roomLpx / 2;
  const rx1 = cx + roomWpx / 2;
  const ry1 = cy + roomLpx / 2;

  const area = room.width * room.length;
  const today = new Date().toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  // Sort rugs first so furniture draws cleanly on top of them
  const orderedItems = [...items].sort((a, b) =>
    a.type === 'rug' ? -1 : b.type === 'rug' ? 1 : 0
  );

  // Architectural scale ratio estimate (e.g., 1:50)
  const approxScale = Math.max(20, Math.round((5000 / scale) / 5) * 5);

  // Dimension line offsets
  const dimTopY = ry0 - wallTpx - 32;
  const dimRightX = rx1 + wallTpx + 38;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgW} ${svgH}" width="${svgW}" height="${svgH}">
  <defs>
    <pattern id="wallHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="8" height="8" fill="#e2e8f0" />
      <line x1="0" y1="0" x2="0" y2="8" stroke="#334155" stroke-width="1.4" />
    </pattern>
    <pattern id="floorGrid" width="${(0.5 * scale).toFixed(2)}" height="${(0.5 * scale).toFixed(2)}" patternUnits="userSpaceOnUse">
      <path d="M ${(0.5 * scale).toFixed(2)} 0 L 0 0 0 ${(0.5 * scale).toFixed(2)}" fill="none" stroke="#e2e8f0" stroke-width="0.7" />
    </pattern>
  </defs>

  <!-- Sheet Background -->
  <rect x="0" y="0" width="${svgW}" height="${svgH}" fill="#ffffff" />
  <!-- Outer CAD Border -->
  <rect x="18" y="18" width="${svgW - 36}" height="${svgH - 36}" fill="none" stroke="#0f172a" stroke-width="1.8" />
  <rect x="23" y="23" width="${svgW - 46}" height="${svgH - 46}" fill="none" stroke="#64748b" stroke-width="0.6" />

  <!-- Subtle top header -->
  <text x="38" y="46" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="600" letter-spacing="1.4" fill="#475569">PLAN D'AMÉNAGEMENT INTÉRIEUR — VUE EN PLAN (COTES EN MÈTRES / CM)</text>

  <!-- North Compass Arrow -->
  <g transform="translate(${svgW - 64}, 66)">
    <circle cx="0" cy="0" r="20" fill="none" stroke="#0f172a" stroke-width="1.1" />
    <polygon points="0,-16 5,4 0,0 -5,4" fill="#0f172a" />
    <text x="0" y="15" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="700" fill="#0f172a">N</text>
  </g>

  <!-- Interior Floor Grid -->
  <rect x="${rx0}" y="${ry0}" width="${roomWpx}" height="${roomLpx}" fill="url(#floorGrid)" />

  <!-- Hatched Structural Perimeter Walls -->
  <path
    d="M ${rx0 - wallTpx} ${ry0 - wallTpx} H ${rx1 + wallTpx} V ${ry1 + wallTpx} H ${rx0 - wallTpx} Z
       M ${rx0} ${ry0} V ${ry1} H ${rx1} V ${ry0} Z"
    fill="url(#wallHatch)"
    fill-rule="evenodd"
    stroke="#0f172a"
    stroke-width="2"
  />

  <!-- Furniture & Architectural Elements -->
  <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)})">
    ${orderedItems.map((it) => renderFurnitureSvgSymbol(it, scale)).join('\n')}
  </g>

  <!-- Center Area Callout Watermark (subtle) -->
  <g transform="translate(${cx}, ${ry1 - 14})">
    <rect x="-66" y="-11" width="132" height="18" rx="3" fill="#ffffff" fill-opacity="0.88" stroke="#cbd5e1" stroke-width="0.8" />
    <text x="0" y="2" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="10" font-weight="600" fill="#0f172a">
      Surface : ${area.toFixed(2).replace('.', ',')} m²
    </text>
  </g>

  <!-- TOP DIMENSION LINE (WIDTH) -->
  <g stroke="#0f172a" stroke-width="1">
    <line x1="${rx0}" y1="${ry0 - wallTpx - 4}" x2="${rx0}" y2="${dimTopY - 8}" stroke="#64748b" stroke-width="0.7" />
    <line x1="${rx1}" y1="${ry0 - wallTpx - 4}" x2="${rx1}" y2="${dimTopY - 8}" stroke="#64748b" stroke-width="0.7" />
    <line x1="${rx0}" y1="${dimTopY}" x2="${rx1}" y2="${dimTopY}" stroke-width="1.2" />
    <!-- Architectural 45° tick marks -->
    <line x1="${rx0 - 5}" y1="${dimTopY + 5}" x2="${rx0 + 5}" y2="${dimTopY - 5}" stroke-width="1.6" />
    <line x1="${rx1 - 5}" y1="${dimTopY + 5}" x2="${rx1 + 5}" y2="${dimTopY - 5}" stroke-width="1.6" />
  </g>
  <rect x="${cx - 56}" y="${dimTopY - 12}" width="112" height="18" fill="#ffffff" />
  <text x="${cx}" y="${dimTopY + 1}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#0f172a">
    ${fmtMeters(room.width)} (${Math.round(room.width * 100)} cm)
  </text>

  <!-- RIGHT DIMENSION LINE (LENGTH) -->
  <g stroke="#0f172a" stroke-width="1">
    <line x1="${rx1 + wallTpx + 4}" y1="${ry0}" x2="${dimRightX + 8}" y2="${ry0}" stroke="#64748b" stroke-width="0.7" />
    <line x1="${rx1 + wallTpx + 4}" y1="${ry1}" x2="${dimRightX + 8}" y2="${ry1}" stroke="#64748b" stroke-width="0.7" />
    <line x1="${dimRightX}" y1="${ry0}" x2="${dimRightX}" y2="${ry1}" stroke-width="1.2" />
    <line x1="${dimRightX - 5}" y1="${ry0 + 5}" x2="${dimRightX + 5}" y2="${ry0 - 5}" stroke-width="1.6" />
    <line x1="${dimRightX - 5}" y1="${ry1 + 5}" x2="${dimRightX + 5}" y2="${ry1 - 5}" stroke-width="1.6" />
  </g>
  <g transform="translate(${dimRightX + 16}, ${cy}) rotate(90)">
    <rect x="-56" y="-11" width="112" height="18" fill="#ffffff" />
    <text x="0" y="2" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#0f172a">
      ${fmtMeters(room.length)} (${Math.round(room.length * 100)} cm)
    </text>
  </g>

  <!-- PROFESSIONAL ARCHITECTURAL CARTOUCHE (TITLE BLOCK) -->
  <g transform="translate(23, ${svgH - cartoucheH - 23})">
    <rect x="0" y="0" width="${svgW - 46}" height="${cartoucheH}" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5" />
    <!-- Vertical dividers -->
    <line x1="390" y1="0" x2="390" y2="${cartoucheH}" stroke="#0f172a" stroke-width="1.1" />
    <line x1="650" y1="0" x2="650" y2="${cartoucheH}" stroke="#0f172a" stroke-width="1.1" />
    <line x1="880" y1="0" x2="880" y2="${cartoucheH}" stroke="#0f172a" stroke-width="1.1" />
    <!-- Horizontal sub-divider on right columns -->
    <line x1="390" y1="55" x2="${svgW - 46}" y2="55" stroke="#94a3b8" stroke-width="0.9" />

    <!-- Column 1: Project Title & Subtitle -->
    <text x="20" y="26" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="600" letter-spacing="1.2" fill="#64748b">PROJET D'AMÉNAGEMENT</text>
    <text x="20" y="54" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="700" fill="#0f172a">${escapeXml(projectName)}</text>
    <text x="20" y="78" font-family="Inter, Arial, sans-serif" font-size="10.5" fill="#475569">ATELIER 3D — Dossier Technique &amp; Plan Coté</text>
    <text x="20" y="96" font-family="Inter, Arial, sans-serif" font-size="9.5" fill="#64748b">Mobilier placé : ${items.length} élément${items.length > 1 ? 's' : ''}</text>

    <!-- Column 2: Dimensions & Surface -->
    <text x="408" y="22" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="600" fill="#64748b">DIMENSIONS INTÉRIEURES</text>
    <text x="408" y="42" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${fmtMeters(room.width)} × ${fmtMeters(room.length)}</text>
    <text x="408" y="76" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="600" fill="#64748b">SURFACE AU SOL</text>
    <text x="408" y="96" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="#0f172a">${area.toFixed(2).replace('.', ',')} m²</text>

    <!-- Column 3: Ceiling Height & Volume -->
    <text x="668" y="22" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="600" fill="#64748b">HAUTEUR SOUS PLAFOND</text>
    <text x="668" y="42" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${fmtMeters(room.height)} (${Math.round(room.height * 100)} cm)</text>
    <text x="668" y="76" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="600" fill="#64748b">VOLUME</text>
    <text x="668" y="96" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${(area * room.height).toFixed(1).replace('.', ',')} m³</text>

    <!-- Column 4: Scale & Date -->
    <text x="898" y="22" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="600" fill="#64748b">ÉCHELLE INDICATIVE</text>
    <text x="898" y="42" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="#0f172a">1 : ${approxScale}</text>
    <text x="898" y="76" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="600" fill="#64748b">DATE D'ÉDITION</text>
    <text x="898" y="96" font-family="Inter, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#0f172a">${today}</text>
  </g>
</svg>`;
}

export async function svgStringToPngDataUrl(
  svgString: string,
  width = 2240,
  height = 1600
): Promise<string> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/png', 1.0));
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export async function downloadArchitecturalPdf(
  svgString: string,
  filename: string
): Promise<void> {
  const pngDataUrl = await svgStringToPngDataUrl(svgString, 2240, 1600);
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 8;
  const maxW = pageW - margin * 2;
  const maxH = pageH - margin * 2;
  const ratio = 1120 / 800;

  let drawW = maxW;
  let drawH = drawW / ratio;
  if (drawH > maxH) {
    drawH = maxH;
    drawW = drawH * ratio;
  }
  const offsetX = (pageW - drawW) / 2;
  const offsetY = (pageH - drawH) / 2;

  pdf.addImage(pngDataUrl, 'PNG', offsetX, offsetY, drawW, drawH);
  pdf.save(filename);
}

export function triggerFileDownload(href: string, filename: string): void {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
