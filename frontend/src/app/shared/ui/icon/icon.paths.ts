export type SvgEl =
  | { tag: 'path'; d: string; fillCurrent?: boolean }
  | { tag: 'circle'; cx: string; cy: string; r: string; fillCurrent?: boolean }
  | { tag: 'rect'; x: string; y: string; width: string; height: string; rx?: string; ry?: string }
  | { tag: 'line'; x1: string; y1: string; x2: string; y2: string }
  | { tag: 'polyline'; points: string }
  | { tag: 'polygon'; points: string };

const CIRCLE_CHECK: readonly SvgEl[] = [
  { tag: 'circle', cx: '12', cy: '12', r: '10' },
  { tag: 'path', d: 'm9 12 2 2 4-4' },
];

export const ICON_PATHS = {
  activity: [{ tag: 'path', d: 'M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2' }],
  'app-window': [
    { tag: 'rect', x: '2', y: '4', width: '20', height: '16', rx: '2' },
    { tag: 'path', d: 'M10 4v4' },
    { tag: 'path', d: 'M2 8h20' },
    { tag: 'path', d: 'M6 4v4' },
  ],
  archive: [
    { tag: 'rect', x: '2', y: '3', width: '20', height: '5', rx: '1' },
    { tag: 'path', d: 'M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8' },
    { tag: 'path', d: 'M10 12h4' },
  ],
  'arrow-down': [
    { tag: 'path', d: 'M12 5v14' },
    { tag: 'path', d: 'm19 12-7 7-7-7' },
  ],
  'arrow-down-right': [
    { tag: 'path', d: 'm7 7 10 10' },
    { tag: 'path', d: 'M17 7v10H7' },
  ],
  'arrow-right': [
    { tag: 'path', d: 'M5 12h14' },
    { tag: 'path', d: 'm12 5 7 7-7 7' },
  ],
  'arrow-right-left': [
    { tag: 'path', d: 'm16 3 4 4-4 4' },
    { tag: 'path', d: 'M20 7H4' },
    { tag: 'path', d: 'm8 21-4-4 4-4' },
    { tag: 'path', d: 'M4 17h16' },
  ],
  'arrow-up': [
    { tag: 'path', d: 'm5 12 7-7 7 7' },
    { tag: 'path', d: 'M12 19V5' },
  ],
  'arrow-up-right': [
    { tag: 'path', d: 'M7 7h10v10' },
    { tag: 'path', d: 'M7 17 17 7' },
  ],
  'badge-check': [
    { tag: 'path', d: 'M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z' },
    { tag: 'path', d: 'm9 12 2 2 4-4' },
  ],
  ban: [
    { tag: 'circle', cx: '12', cy: '12', r: '10' },
    { tag: 'path', d: 'm4.9 4.9 14.2 14.2' },
  ],
  bell: [
    { tag: 'path', d: 'M10.268 21a2 2 0 0 0 3.464 0' },
    { tag: 'path', d: 'M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326' },
  ],
  bookmark: [{ tag: 'path', d: 'm19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z' }],
  'bookmark-plus': [
    { tag: 'path', d: 'm19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z' },
    { tag: 'line', x1: '12', x2: '12', y1: '7', y2: '13' },
    { tag: 'line', x1: '15', x2: '9', y1: '10', y2: '10' },
  ],
  'building-2': [
    { tag: 'path', d: 'M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z' },
    { tag: 'path', d: 'M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2' },
    { tag: 'path', d: 'M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2' },
    { tag: 'path', d: 'M10 6h4' },
    { tag: 'path', d: 'M10 10h4' },
    { tag: 'path', d: 'M10 14h4' },
    { tag: 'path', d: 'M10 18h4' },
  ],
  calendar: [
    { tag: 'path', d: 'M8 2v4' },
    { tag: 'path', d: 'M16 2v4' },
    { tag: 'rect', x: '3', y: '4', width: '18', height: '18', rx: '2' },
    { tag: 'path', d: 'M3 10h18' },
  ],
  'calendar-x': [
    { tag: 'path', d: 'M8 2v4' },
    { tag: 'path', d: 'M16 2v4' },
    { tag: 'rect', x: '3', y: '4', width: '18', height: '18', rx: '2' },
    { tag: 'path', d: 'M3 10h18' },
    { tag: 'path', d: 'm14 14-4 4' },
    { tag: 'path', d: 'm10 14 4 4' },
  ],
  'chart-column': [
    { tag: 'path', d: 'M3 3v16a2 2 0 0 0 2 2h16' },
    { tag: 'path', d: 'M18 17V9' },
    { tag: 'path', d: 'M13 17V5' },
    { tag: 'path', d: 'M8 17v-3' },
  ],
  check: [{ tag: 'path', d: 'M20 6 9 17l-5-5' }],
  'check-circle-2': CIRCLE_CHECK,
  'chevron-down': [{ tag: 'path', d: 'm6 9 6 6 6-6' }],
  'chevron-left': [{ tag: 'path', d: 'm15 18-6-6 6-6' }],
  'chevron-right': [{ tag: 'path', d: 'm9 18 6-6-6-6' }],
  'chevron-up': [{ tag: 'path', d: 'm18 15-6-6-6 6' }],
  'chevrons-left': [
    { tag: 'path', d: 'm11 17-5-5 5-5' },
    { tag: 'path', d: 'm18 17-5-5 5-5' },
  ],
  'chevrons-right': [
    { tag: 'path', d: 'm6 17 5-5-5-5' },
    { tag: 'path', d: 'm13 17 5-5-5-5' },
  ],
  'chevrons-up-down': [
    { tag: 'path', d: 'm7 15 5 5 5-5' },
    { tag: 'path', d: 'm7 9 5-5 5 5' },
  ],
  'circle-alert': [
    { tag: 'circle', cx: '12', cy: '12', r: '10' },
    { tag: 'line', x1: '12', x2: '12', y1: '8', y2: '12' },
    { tag: 'line', x1: '12', x2: '12.01', y1: '16', y2: '16' },
  ],
  'circle-check': CIRCLE_CHECK,
  'circle-dashed': [
    { tag: 'path', d: 'M10.1 2.182a10 10 0 0 1 3.8 0' },
    { tag: 'path', d: 'M13.9 21.818a10 10 0 0 1-3.8 0' },
    { tag: 'path', d: 'M17.609 3.721a10 10 0 0 1 2.69 2.7' },
    { tag: 'path', d: 'M2.182 13.9a10 10 0 0 1 0-3.8' },
    { tag: 'path', d: 'M20.279 17.609a10 10 0 0 1-2.7 2.69' },
    { tag: 'path', d: 'M21.818 10.1a10 10 0 0 1 0 3.8' },
    { tag: 'path', d: 'M3.721 6.391a10 10 0 0 1 2.7-2.69' },
    { tag: 'path', d: 'M6.391 20.279a10 10 0 0 1-2.69-2.7' },
  ],
  'circle-help': [
    { tag: 'circle', cx: '12', cy: '12', r: '10' },
    { tag: 'path', d: 'M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3' },
    { tag: 'path', d: 'M12 17h.01' },
  ],
  'circle-pause': [
    { tag: 'circle', cx: '12', cy: '12', r: '10' },
    { tag: 'line', x1: '10', x2: '10', y1: '15', y2: '9' },
    { tag: 'line', x1: '14', x2: '14', y1: '15', y2: '9' },
  ],
  'circle-play': [
    { tag: 'circle', cx: '12', cy: '12', r: '10' },
    { tag: 'polygon', points: '10 8 16 12 10 16 10 8' },
  ],
  'circle-x': [
    { tag: 'circle', cx: '12', cy: '12', r: '10' },
    { tag: 'path', d: 'm15 9-6 6' },
    { tag: 'path', d: 'm9 9 6 6' },
  ],
  'clipboard-check': [
    { tag: 'rect', x: '8', y: '2', width: '8', height: '4', rx: '1', ry: '1' },
    { tag: 'path', d: 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2' },
    { tag: 'path', d: 'm9 14 2 2 4-4' },
  ],
  clock: [
    { tag: 'circle', cx: '12', cy: '12', r: '10' },
    { tag: 'polyline', points: '12 6 12 12 16 14' },
  ],
  'cloud-off': [
    { tag: 'path', d: 'm2 2 20 20' },
    { tag: 'path', d: 'M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193' },
    { tag: 'path', d: 'M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07' },
  ],
  'columns-3': [
    { tag: 'rect', x: '3', y: '3', width: '18', height: '18', rx: '2' },
    { tag: 'path', d: 'M9 3v18' },
    { tag: 'path', d: 'M15 3v18' },
  ],
  copy: [
    { tag: 'rect', x: '8', y: '8', width: '14', height: '14', rx: '2', ry: '2' },
    { tag: 'path', d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2' },
  ],
  'credit-card': [
    { tag: 'rect', x: '2', y: '5', width: '20', height: '14', rx: '2' },
    { tag: 'line', x1: '2', x2: '22', y1: '10', y2: '10' },
  ],
  download: [
    { tag: 'path', d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' },
    { tag: 'polyline', points: '7 10 12 15 17 10' },
    { tag: 'line', x1: '12', x2: '12', y1: '15', y2: '3' },
  ],
  ellipsis: [
    { tag: 'circle', cx: '12', cy: '12', r: '1' },
    { tag: 'circle', cx: '19', cy: '12', r: '1' },
    { tag: 'circle', cx: '5', cy: '12', r: '1' },
  ],
  'external-link': [
    { tag: 'path', d: 'M15 3h6v6' },
    { tag: 'path', d: 'M10 14 21 3' },
    { tag: 'path', d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6' },
  ],
  eye: [
    { tag: 'path', d: 'M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0' },
    { tag: 'circle', cx: '12', cy: '12', r: '3' },
  ],
  'eye-off': [
    { tag: 'path', d: 'M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49' },
    { tag: 'path', d: 'M14.084 14.158a3 3 0 0 1-4.242-4.242' },
    { tag: 'path', d: 'M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143' },
    { tag: 'path', d: 'm2 2 20 20' },
  ],
  'file-check-2': [
    { tag: 'path', d: 'M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4' },
    { tag: 'path', d: 'M14 2v4a2 2 0 0 0 2 2h4' },
    { tag: 'path', d: 'm3 15 2 2 4-4' },
  ],
  'file-search': [
    { tag: 'path', d: 'M14 2v4a2 2 0 0 0 2 2h4' },
    { tag: 'path', d: 'M4.268 21a2 2 0 0 0 1.727 1H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3' },
    { tag: 'path', d: 'm9 18-1.5-1.5' },
    { tag: 'circle', cx: '5', cy: '14', r: '3' },
  ],
  'file-spreadsheet': [
    { tag: 'path', d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' },
    { tag: 'path', d: 'M14 2v4a2 2 0 0 0 2 2h4' },
    { tag: 'path', d: 'M8 13h2' },
    { tag: 'path', d: 'M14 13h2' },
    { tag: 'path', d: 'M8 17h2' },
    { tag: 'path', d: 'M14 17h2' },
  ],
  'file-text': [
    { tag: 'path', d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' },
    { tag: 'path', d: 'M14 2v4a2 2 0 0 0 2 2h4' },
    { tag: 'path', d: 'M10 9H8' },
    { tag: 'path', d: 'M16 13H8' },
    { tag: 'path', d: 'M16 17H8' },
  ],
  fingerprint: [
    { tag: 'path', d: 'M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4' },
    { tag: 'path', d: 'M14 13.12c0 2.38 0 6.38-1 8.88' },
    { tag: 'path', d: 'M17.29 21.02c.12-.6.43-2.3.5-3.02' },
    { tag: 'path', d: 'M2 12a10 10 0 0 1 18-6' },
    { tag: 'path', d: 'M2 16h.01' },
    { tag: 'path', d: 'M21.8 16c.2-2 .131-5.354 0-6' },
    { tag: 'path', d: 'M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2' },
    { tag: 'path', d: 'M8.65 22c.21-.66.45-1.32.57-2' },
    { tag: 'path', d: 'M9 6.8a6 6 0 0 1 9 5.2v2' },
  ],
  'flask-conical': [
    { tag: 'path', d: 'M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2' },
    { tag: 'path', d: 'M6.453 15h11.094' },
    { tag: 'path', d: 'M8.5 2h7' },
  ],
  globe: [
    { tag: 'circle', cx: '12', cy: '12', r: '10' },
    { tag: 'path', d: 'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20' },
    { tag: 'path', d: 'M2 12h20' },
  ],
  'grip-vertical': [
    { tag: 'circle', cx: '9', cy: '12', r: '1' },
    { tag: 'circle', cx: '9', cy: '5', r: '1' },
    { tag: 'circle', cx: '9', cy: '19', r: '1' },
    { tag: 'circle', cx: '15', cy: '12', r: '1' },
    { tag: 'circle', cx: '15', cy: '5', r: '1' },
    { tag: 'circle', cx: '15', cy: '19', r: '1' },
  ],
  headset: [
    { tag: 'path', d: 'M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z' },
    { tag: 'path', d: 'M21 16v2a4 4 0 0 1-4 4h-5' },
  ],
  history: [
    { tag: 'path', d: 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8' },
    { tag: 'path', d: 'M3 3v5h5' },
    { tag: 'path', d: 'M12 7v5l4 2' },
  ],
  hourglass: [
    { tag: 'path', d: 'M5 22h14' },
    { tag: 'path', d: 'M5 2h14' },
    { tag: 'path', d: 'M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22' },
    { tag: 'path', d: 'M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2' },
  ],
  'image-down': [
    { tag: 'path', d: 'M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-3.1-3.1a2 2 0 0 0-2.814.014L6 21' },
    { tag: 'path', d: 'm14 19 3 3v-5.5' },
    { tag: 'path', d: 'm17 22 3-3' },
    { tag: 'circle', cx: '9', cy: '9', r: '2' },
  ],
  info: [
    { tag: 'circle', cx: '12', cy: '12', r: '10' },
    { tag: 'path', d: 'M12 16v-4' },
    { tag: 'path', d: 'M12 8h.01' },
  ],
  'key-round': [
    { tag: 'path', d: 'M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z' },
    { tag: 'circle', cx: '16.5', cy: '7.5', r: '.5', fillCurrent: true },
  ],
  keyboard: [
    { tag: 'path', d: 'M10 8h.01' },
    { tag: 'path', d: 'M12 12h.01' },
    { tag: 'path', d: 'M14 8h.01' },
    { tag: 'path', d: 'M16 12h.01' },
    { tag: 'path', d: 'M18 8h.01' },
    { tag: 'path', d: 'M6 8h.01' },
    { tag: 'path', d: 'M7 16h10' },
    { tag: 'path', d: 'M8 12h.01' },
    { tag: 'rect', x: '2', y: '4', width: '20', height: '16', rx: '2' },
  ],
  landmark: [
    { tag: 'line', x1: '3', x2: '21', y1: '22', y2: '22' },
    { tag: 'line', x1: '6', x2: '6', y1: '18', y2: '11' },
    { tag: 'line', x1: '10', x2: '10', y1: '18', y2: '11' },
    { tag: 'line', x1: '14', x2: '14', y1: '18', y2: '11' },
    { tag: 'line', x1: '18', x2: '18', y1: '18', y2: '11' },
    { tag: 'polygon', points: '12 2 20 7 4 7' },
  ],
  layers: [
    { tag: 'path', d: 'm12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z' },
    { tag: 'path', d: 'm2 12 8.58 3.91a2 2 0 0 0 1.66 0L21 12' },
    { tag: 'path', d: 'm2 17 8.58 3.91a2 2 0 0 0 1.66 0L21 17' },
  ],
  'layout-dashboard': [
    { tag: 'rect', x: '3', y: '3', width: '7', height: '9', rx: '1' },
    { tag: 'rect', x: '14', y: '3', width: '7', height: '5', rx: '1' },
    { tag: 'rect', x: '14', y: '12', width: '7', height: '9', rx: '1' },
    { tag: 'rect', x: '3', y: '16', width: '7', height: '5', rx: '1' },
  ],
  'layout-grid': [
    { tag: 'rect', x: '3', y: '3', width: '7', height: '7', rx: '1' },
    { tag: 'rect', x: '14', y: '3', width: '7', height: '7', rx: '1' },
    { tag: 'rect', x: '14', y: '14', width: '7', height: '7', rx: '1' },
    { tag: 'rect', x: '3', y: '14', width: '7', height: '7', rx: '1' },
  ],
  'life-buoy': [
    { tag: 'circle', cx: '12', cy: '12', r: '10' },
    { tag: 'path', d: 'm4.93 4.93 4.24 4.24' },
    { tag: 'path', d: 'm14.83 9.17 4.24-4.24' },
    { tag: 'path', d: 'm14.83 14.83 4.24 4.24' },
    { tag: 'path', d: 'm9.17 14.83-4.24 4.24' },
    { tag: 'circle', cx: '12', cy: '12', r: '4' },
  ],
  link: [
    { tag: 'path', d: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' },
    { tag: 'path', d: 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' },
  ],
  'loader-circle': [{ tag: 'path', d: 'M21 12a9 9 0 1 1-6.219-8.56' }],
  lock: [
    { tag: 'rect', x: '3', y: '11', width: '18', height: '11', rx: '2', ry: '2' },
    { tag: 'path', d: 'M7 11V7a5 5 0 0 1 10 0v4' },
  ],
  'log-in': [
    { tag: 'path', d: 'M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4' },
    { tag: 'polyline', points: '10 17 15 12 10 7' },
    { tag: 'line', x1: '15', x2: '3', y1: '12', y2: '12' },
  ],
  'log-out': [
    { tag: 'path', d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4' },
    { tag: 'polyline', points: '16 17 21 12 16 7' },
    { tag: 'line', x1: '21', x2: '9', y1: '12', y2: '12' },
  ],
  mail: [
    { tag: 'rect', x: '2', y: '4', width: '20', height: '16', rx: '2' },
    { tag: 'path', d: 'm22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7' },
  ],
  mailbox: [
    { tag: 'path', d: 'M22 17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.5C2 7 4 5 6.5 5H18c2.2 0 4 1.8 4 4v8Z' },
    { tag: 'polyline', points: '15,9 18,9 18,11' },
    { tag: 'path', d: 'M6.5 5C9 5 11 7 11 9.5V17a2 2 0 0 1-2 2' },
    { tag: 'line', x1: '6', x2: '7', y1: '10', y2: '10' },
  ],
  'map-pin': [
    { tag: 'path', d: 'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0' },
    { tag: 'circle', cx: '12', cy: '10', r: '3' },
  ],
  megaphone: [
    { tag: 'path', d: 'm3 11 18-5v12L3 14v-3z' },
    { tag: 'path', d: 'M11.6 16.8a3 3 0 1 1-5.8-1.6' },
  ],
  menu: [
    { tag: 'line', x1: '4', x2: '20', y1: '12', y2: '12' },
    { tag: 'line', x1: '4', x2: '20', y1: '6', y2: '6' },
    { tag: 'line', x1: '4', x2: '20', y1: '18', y2: '18' },
  ],
  minus: [{ tag: 'path', d: 'M5 12h14' }],
  'octagon-alert': [
    { tag: 'path', d: 'M12 16h.01' },
    { tag: 'path', d: 'M12 8v4' },
    { tag: 'path', d: 'M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z' },
  ],
  'package-plus': [
    { tag: 'path', d: 'M16 16h6' },
    { tag: 'path', d: 'M19 13v6' },
    { tag: 'path', d: 'M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14' },
    { tag: 'path', d: 'm7.5 4.27 9 5.15' },
    { tag: 'polyline', points: '3.29 7 12 12 20.71 7' },
    { tag: 'line', x1: '12', x2: '12', y1: '22', y2: '12' },
  ],
  'panel-right-open': [
    { tag: 'rect', x: '3', y: '3', width: '18', height: '18', rx: '2' },
    { tag: 'path', d: 'M15 3v18' },
    { tag: 'path', d: 'm10 15-3-3 3-3' },
  ],
  pause: [
    { tag: 'rect', x: '14', y: '4', width: '4', height: '16', rx: '1' },
    { tag: 'rect', x: '6', y: '4', width: '4', height: '16', rx: '1' },
  ],
  'pause-circle': [
    { tag: 'circle', cx: '12', cy: '12', r: '10' },
    { tag: 'line', x1: '10', x2: '10', y1: '15', y2: '9' },
    { tag: 'line', x1: '14', x2: '14', y1: '15', y2: '9' },
  ],
  pencil: [
    { tag: 'path', d: 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z' },
    { tag: 'path', d: 'm15 5 4 4' },
  ],
  phone: [{ tag: 'path', d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z' }],
  play: [{ tag: 'polygon', points: '6 3 20 12 6 21 6 3' }],
  plus: [
    { tag: 'path', d: 'M5 12h14' },
    { tag: 'path', d: 'M12 5v14' },
  ],
  power: [
    { tag: 'path', d: 'M12 2v10' },
    { tag: 'path', d: 'M18.4 6.6a9 9 0 1 1-12.77.04' },
  ],
  'power-off': [
    { tag: 'path', d: 'M18.36 6.64A9 9 0 0 1 20.77 15' },
    { tag: 'path', d: 'M6.16 6.16a9 9 0 1 0 12.68 12.68' },
    { tag: 'path', d: 'M12 2v4' },
    { tag: 'path', d: 'm2 2 20 20' },
  ],
  puzzle: [
    { tag: 'path', d: 'M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z' },
  ],
  receipt: [
    { tag: 'path', d: 'M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z' },
    { tag: 'path', d: 'M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8' },
    { tag: 'path', d: 'M12 17.5v-11' },
  ],
  'refresh-cw': [
    { tag: 'path', d: 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8' },
    { tag: 'path', d: 'M21 3v5h-5' },
    { tag: 'path', d: 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16' },
    { tag: 'path', d: 'M8 16H3v5' },
  ],
  'rotate-ccw': [
    { tag: 'path', d: 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8' },
    { tag: 'path', d: 'M3 3v5h5' },
  ],
  route: [
    { tag: 'circle', cx: '6', cy: '19', r: '3' },
    { tag: 'path', d: 'M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15' },
    { tag: 'circle', cx: '18', cy: '5', r: '3' },
  ],
  'rows-3': [
    { tag: 'rect', x: '3', y: '3', width: '18', height: '18', rx: '2' },
    { tag: 'path', d: 'M21 9H3' },
    { tag: 'path', d: 'M21 15H3' },
  ],
  'rows-4': [
    { tag: 'rect', x: '3', y: '3', width: '18', height: '18', rx: '2' },
    { tag: 'path', d: 'M21 7.5H3' },
    { tag: 'path', d: 'M21 12H3' },
    { tag: 'path', d: 'M21 16.5H3' },
  ],
  scale: [
    { tag: 'path', d: 'm16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z' },
    { tag: 'path', d: 'm2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z' },
    { tag: 'path', d: 'M7 21h10' },
    { tag: 'path', d: 'M12 3v18' },
    { tag: 'path', d: 'M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2' },
  ],
  'scroll-text': [
    { tag: 'path', d: 'M15 12h-5' },
    { tag: 'path', d: 'M15 8h-5' },
    { tag: 'path', d: 'M19 17V5a2 2 0 0 0-2-2H4' },
    { tag: 'path', d: 'M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3' },
  ],
  search: [
    { tag: 'circle', cx: '11', cy: '11', r: '8' },
    { tag: 'path', d: 'm21 21-4.3-4.3' },
  ],
  'search-x': [
    { tag: 'path', d: 'm13.5 8.5-5 5' },
    { tag: 'path', d: 'm8.5 8.5 5 5' },
    { tag: 'circle', cx: '11', cy: '11', r: '8' },
    { tag: 'path', d: 'm21 21-4.3-4.3' },
  ],
  send: [
    { tag: 'path', d: 'M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z' },
    { tag: 'path', d: 'm21.854 2.147-10.94 10.939' },
  ],
  server: [
    { tag: 'rect', x: '2', y: '2', width: '20', height: '8', rx: '2', ry: '2' },
    { tag: 'rect', x: '2', y: '14', width: '20', height: '8', rx: '2', ry: '2' },
    { tag: 'line', x1: '6', x2: '6.01', y1: '6', y2: '6' },
    { tag: 'line', x1: '6', x2: '6.01', y1: '18', y2: '18' },
  ],
  'server-crash': [
    { tag: 'path', d: 'M6 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2' },
    { tag: 'path', d: 'M6 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2' },
    { tag: 'path', d: 'M6 6h.01' },
    { tag: 'path', d: 'M6 18h.01' },
    { tag: 'path', d: 'm13 6-4 6h6l-4 6' },
  ],
  settings: [
    { tag: 'path', d: 'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z' },
    { tag: 'circle', cx: '12', cy: '12', r: '3' },
  ],
  'settings-2': [
    { tag: 'path', d: 'M20 7h-9' },
    { tag: 'path', d: 'M14 17H5' },
    { tag: 'circle', cx: '17', cy: '17', r: '3' },
    { tag: 'circle', cx: '7', cy: '7', r: '3' },
  ],
  'shield-alert': [
    { tag: 'path', d: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z' },
    { tag: 'path', d: 'M12 8v4' },
    { tag: 'path', d: 'M12 16h.01' },
  ],
  'shield-check': [
    { tag: 'path', d: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z' },
    { tag: 'path', d: 'm9 12 2 2 4-4' },
  ],
  'shield-off': [
    { tag: 'path', d: 'm2 2 20 20' },
    { tag: 'path', d: 'M5 5a1 1 0 0 0-1 1v7c0 5 3.5 7.5 7.67 8.94a1 1 0 0 0 .67.01c2.35-.82 4.48-1.97 5.9-3.71' },
    { tag: 'path', d: 'M9.309 3.652A12.252 12.252 0 0 0 11.24 2.28a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1v7a9.784 9.784 0 0 1-.08 1.264' },
  ],
  'sliders-horizontal': [
    { tag: 'line', x1: '21', x2: '14', y1: '4', y2: '4' },
    { tag: 'line', x1: '10', x2: '3', y1: '4', y2: '4' },
    { tag: 'line', x1: '21', x2: '12', y1: '12', y2: '12' },
    { tag: 'line', x1: '8', x2: '3', y1: '12', y2: '12' },
    { tag: 'line', x1: '21', x2: '16', y1: '20', y2: '20' },
    { tag: 'line', x1: '12', x2: '3', y1: '20', y2: '20' },
    { tag: 'line', x1: '14', x2: '14', y1: '2', y2: '6' },
    { tag: 'line', x1: '8', x2: '8', y1: '10', y2: '14' },
    { tag: 'line', x1: '16', x2: '16', y1: '18', y2: '22' },
  ],
  smartphone: [
    { tag: 'rect', x: '5', y: '2', width: '14', height: '20', rx: '2', ry: '2' },
    { tag: 'path', d: 'M12 18h.01' },
  ],
  sparkles: [
    { tag: 'path', d: 'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z' },
    { tag: 'path', d: 'M20 3v4' },
    { tag: 'path', d: 'M22 5h-4' },
    { tag: 'path', d: 'M4 17v2' },
    { tag: 'path', d: 'M5 18H3' },
  ],
  star: [{ tag: 'polygon', points: '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' }],
  'table-2': [
    { tag: 'path', d: 'M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18' },
  ],
  tag: [
    { tag: 'path', d: 'M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z' },
    { tag: 'circle', cx: '7.5', cy: '7.5', r: '.5', fillCurrent: true },
  ],
  'thumbs-down': [
    { tag: 'path', d: 'M17 14V2' },
    { tag: 'path', d: 'M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z' },
  ],
  ticket: [
    { tag: 'path', d: 'M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z' },
    { tag: 'path', d: 'M13 5v2' },
    { tag: 'path', d: 'M13 17v2' },
    { tag: 'path', d: 'M13 11v2' },
  ],
  timer: [
    { tag: 'line', x1: '10', x2: '14', y1: '2', y2: '2' },
    { tag: 'line', x1: '12', x2: '15', y1: '14', y2: '11' },
    { tag: 'circle', cx: '12', cy: '14', r: '8' },
  ],
  'trash-2': [
    { tag: 'path', d: 'M3 6h18' },
    { tag: 'path', d: 'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6' },
    { tag: 'path', d: 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2' },
    { tag: 'line', x1: '10', x2: '10', y1: '11', y2: '17' },
    { tag: 'line', x1: '14', x2: '14', y1: '11', y2: '17' },
  ],
  'trending-up': [
    { tag: 'polyline', points: '22 7 13.5 15.5 8.5 10.5 2 17' },
    { tag: 'polyline', points: '16 7 22 7 22 13' },
  ],
  'triangle-alert': [
    { tag: 'path', d: 'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3' },
    { tag: 'path', d: 'M12 9v4' },
    { tag: 'path', d: 'M12 17h.01' },
  ],
  upload: [
    { tag: 'path', d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' },
    { tag: 'polyline', points: '17 8 12 3 7 8' },
    { tag: 'line', x1: '12', x2: '12', y1: '3', y2: '15' },
  ],
  'user-check': [
    { tag: 'path', d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' },
    { tag: 'circle', cx: '9', cy: '7', r: '4' },
    { tag: 'polyline', points: '16 11 18 13 22 9' },
  ],
  'user-plus': [
    { tag: 'path', d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' },
    { tag: 'circle', cx: '9', cy: '7', r: '4' },
    { tag: 'line', x1: '19', x2: '19', y1: '8', y2: '14' },
    { tag: 'line', x1: '22', x2: '16', y1: '11', y2: '11' },
  ],
  'user-round': [
    { tag: 'circle', cx: '12', cy: '8', r: '5' },
    { tag: 'path', d: 'M20 21a8 8 0 0 0-16 0' },
  ],
  users: [
    { tag: 'path', d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' },
    { tag: 'circle', cx: '9', cy: '7', r: '4' },
    { tag: 'path', d: 'M22 21v-2a4 4 0 0 0-3-3.87' },
    { tag: 'path', d: 'M16 3.13a4 4 0 0 1 0 7.75' },
  ],
  wallet: [
    { tag: 'path', d: 'M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1' },
    { tag: 'path', d: 'M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4' },
  ],
  x: [
    { tag: 'path', d: 'M18 6 6 18' },
    { tag: 'path', d: 'm6 6 12 12' },
  ],
  zap: [{ tag: 'path', d: 'M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z' }],
} as const satisfies Record<string, readonly SvgEl[]>;

export type IconName = keyof typeof ICON_PATHS;
