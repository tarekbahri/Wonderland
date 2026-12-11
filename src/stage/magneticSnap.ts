import {
  isBarrierBlockType,
  isExpandedTrussType,
  isTrussType,
  type BlockType,
  type LedWallConfig,
  type StageBlockConfig,
  type TrussSpanLength,
  type VoxelBlock,
} from '../types/stage';
import { getExpandedTrussLocalPorts } from './trussExpansion';

export type MagneticSnapCategory =
  | 'truss'
  | 'stage_deck'
  | 'stage_stair'
  | 'stage_rail'
  | 'led'
  | 'barrier'
  | 'speaker';

export interface MagneticPort {
  pos: [number, number, number];
  normal: [number, number, number];
  kind: 'end' | 'side' | 'dock';
}

export interface MagneticSnapCandidate {
  x: number;
  y: number;
  z: number;
  rotY: number;
  snapKind: MagneticSnapCategory;
  score: number;
}

export interface MagneticSnapSolveParams {
  selectedType: BlockType;
  stageConfig: StageBlockConfig;
  ledConfig: LedWallConfig;
  trussSpanLength: TrussSpanLength;
  rotY: number;
  cursorPt: [number, number, number];
  hitBlockId?: string | null;
  hitNormal?: [number, number, number] | null;
  existingBlocks: readonly VoxelBlock[];
  existingLocalMinY?: (block: VoxelBlock) => number;
  previewLocalMinY?: number;
  gridHalfExtent?: number;
}

const TRUSS_HALF_OUTER = 0.272;

export function getPureStageDeckDims(
  type: BlockType,
  stageCfg?: Partial<StageBlockConfig>
): { w: number; h: number; d: number } | null {
  if (type === 'stage_block') {
    const shape = stageCfg?.shape ?? 'cube';
    const w = stageCfg?.scaleW ?? 1;
    const h = stageCfg?.scaleH ?? 1;
    if (shape === 'cylinder') return { w, h, d: w };
    if (shape === 'wedge') return { w, h, d: Math.max(1, w * 0.5) };
    if (shape === 'ramp') return { w, h, d: Math.max(1.4, Math.min(2.4, w * 0.7)) };
    if (shape === 'triangle') return { w, h, d: Math.max(1, w * 0.85) };
    return { w, h, d: 1 };
  }
  switch (type) {
    case 'stage_catwalk_runway':
      return { w: 2.2, h: 1.0, d: 4.0 };
    case 'stage_round_riser':
      return { w: 3.6, h: 0.72, d: 3.6 };
    case 'stage_hex_deck':
      return { w: 3.4, h: 0.9, d: 3.0 };
    case 'led_floor_tile':
      return { w: 4.0, h: 0.16, d: 4.0 };
    default:
      return null;
  }
}

export function getPureLedWallDims(
  type: BlockType,
  ledCfg?: Partial<LedWallConfig>
): { w: number; h: number; d: number } | null {
  switch (type) {
    case 'led_wall':
      return { w: ledCfg?.width ?? 4, h: ledCfg?.height ?? 2, d: 0.34 };
    case 'led_curved_wall':
      return { w: 6.0, h: 3.2, d: 1.4 };
    case 'led_transparent_mesh':
      return { w: 4.0, h: 3.0, d: 0.28 };
    case 'led_arch_portal':
      return { w: 5.6, h: 4.4, d: 0.85 };
    case 'led_ceiling_canopy':
      return { w: 5.0, h: 0.34, d: 3.2 };
    default:
      return null;
  }
}

export function isStageDeckSnapType(type: BlockType): boolean {
  return (
    type === 'stage_block' ||
    type === 'stage_catwalk_runway' ||
    type === 'stage_round_riser' ||
    type === 'stage_hex_deck' ||
    type === 'led_floor_tile'
  );
}

export function isLedMagneticSnapType(type: BlockType): boolean {
  return (
    type === 'led_wall' ||
    type === 'led_curved_wall' ||
    type === 'led_transparent_mesh' ||
    type === 'led_arch_portal' ||
    type === 'led_ceiling_canopy'
  );
}

export function isRiggingMagneticSnapType(type: BlockType): boolean {
  return isTrussType(type) || type === 'stage_roof' || type === 'stage_side_scrim';
}

export function isSpeakerMagneticSnapType(type: BlockType): boolean {
  return (
    type === 'line_array' ||
    type === 'subwoofer' ||
    type === 'audio_cardioid_sub_stack'
  );
}

export function isSpeakerAnchorType(type: BlockType): boolean {
  return (
    isSpeakerMagneticSnapType(type) ||
    type === 'truss_flybar' ||
    type === 'rig_pa_bumper' ||
    type === 'chain_hoist' ||
    type === 'truss_horizontal'
  );
}

function getSpeakerMagneticPorts(
  type: BlockType,
  trussLen: TrussSpanLength = 1
): MagneticPort[] {
  switch (type) {
    case 'line_array':
      return [
        { pos: [0, 0.28, 0], normal: [0, 1, 0], kind: 'end' },
        { pos: [0, 0, 0], normal: [0, -1, 0], kind: 'end' },
        { pos: [-0.43, 0.14, 0], normal: [-1, 0, 0], kind: 'side' },
        { pos: [0.43, 0.14, 0], normal: [1, 0, 0], kind: 'side' },
      ];
    case 'subwoofer':
      return [
        { pos: [0, 0.95, 0], normal: [0, 1, 0], kind: 'end' },
        { pos: [0, 0, 0], normal: [0, -1, 0], kind: 'end' },
        { pos: [-0.48, 0.475, 0], normal: [-1, 0, 0], kind: 'side' },
        { pos: [0.48, 0.475, 0], normal: [1, 0, 0], kind: 'side' },
      ];
    case 'audio_cardioid_sub_stack':
      return [{ pos: [0, 2.25, 0], normal: [0, 1, 0], kind: 'end' }];
    case 'truss_flybar':
      return [{ pos: [0.78, 0.19, 0], normal: [0, -1, 0], kind: 'dock' }];
    case 'rig_pa_bumper':
      return [{ pos: [0, 0.0, 0], normal: [0, -1, 0], kind: 'dock' }];
    case 'chain_hoist':
      return [{ pos: [0, 0.04, 0], normal: [0, -1, 0], kind: 'dock' }];
    case 'truss_horizontal':
      return [
        { pos: [0, 0.5 - TRUSS_HALF_OUTER, 0], normal: [0, -1, 0], kind: 'dock' },
        ...(trussLen >= 2
          ? [
              { pos: [-trussLen * 0.25, 0.5 - TRUSS_HALF_OUTER, 0] as [number, number, number], normal: [0, -1, 0] as [number, number, number], kind: 'dock' as const },
              { pos: [trussLen * 0.25, 0.5 - TRUSS_HALF_OUTER, 0] as [number, number, number], normal: [0, -1, 0] as [number, number, number], kind: 'dock' as const },
            ]
          : []),
      ];
    default:
      return [];
  }
}

function getCoreTrussPorts(type: BlockType, trussLen: TrussSpanLength = 1): MagneticPort[] {
  const H = TRUSS_HALF_OUTER;
  switch (type) {
    case 'truss_vertical':
      return [
        { pos: [0, 1.0, 0], normal: [0, 1, 0], kind: 'end' },
        { pos: [0, 0.0, 0], normal: [0, -1, 0], kind: 'end' },
        { pos: [H, 0.5, 0], normal: [1, 0, 0], kind: 'side' },
        { pos: [-H, 0.5, 0], normal: [-1, 0, 0], kind: 'side' },
        { pos: [0, 0.5, H], normal: [0, 0, 1], kind: 'side' },
        { pos: [0, 0.5, -H], normal: [0, 0, -1], kind: 'side' },
      ];
    case 'truss_horizontal':
      return [
        { pos: [-trussLen / 2, 0.5, 0], normal: [-1, 0, 0], kind: 'end' },
        { pos: [trussLen / 2, 0.5, 0], normal: [1, 0, 0], kind: 'end' },
        { pos: [0, 0.5 + H, 0], normal: [0, 1, 0], kind: 'side' },
        { pos: [0, 0.5 - H, 0], normal: [0, -1, 0], kind: 'side' },
      ];
    case 'truss_corner':
      return [
        { pos: [H, 0.5, 0], normal: [1, 0, 0], kind: 'end' },
        { pos: [-H, 0.5, 0], normal: [-1, 0, 0], kind: 'end' },
        { pos: [0, 0.5 + H, 0], normal: [0, 1, 0], kind: 'end' },
        { pos: [0, 0.5 - H, 0], normal: [0, -1, 0], kind: 'end' },
        { pos: [0, 0.5, H], normal: [0, 0, 1], kind: 'end' },
        { pos: [0, 0.5, -H], normal: [0, 0, -1], kind: 'end' },
      ];
    case 'truss_arch':
      return [
        { pos: [-1.65, 0.0, 0], normal: [0, -1, 0], kind: 'end' },
        { pos: [1.65, 0.0, 0], normal: [0, -1, 0], kind: 'end' },
        { pos: [0, 3.028, 0], normal: [0, 1, 0], kind: 'side' },
      ];
    case 'truss_gable':
      return [
        { pos: [-1.9, 0.166, 0.78], normal: [0, -1, 0], kind: 'end' },
        { pos: [1.9, 0.166, 0.78], normal: [0, -1, 0], kind: 'end' },
        { pos: [-1.9, 0.166, -0.78], normal: [0, -1, 0], kind: 'end' },
        { pos: [1.9, 0.166, -0.78], normal: [0, -1, 0], kind: 'end' },
        { pos: [-2.13, 0.35, 0], normal: [-1, 0, 0], kind: 'side' },
        { pos: [2.13, 0.35, 0], normal: [1, 0, 0], kind: 'side' },
      ];
    case 'truss_flybar':
      return [
        { pos: [-0.99, 0.62, 0], normal: [-1, 0, 0], kind: 'end' },
        { pos: [0.78, 0.19, 0], normal: [0, -1, 0], kind: 'side' },
      ];
    case 'truss_circle_ring':
      return [
        { pos: [-1.85, 0.45, 0], normal: [0, 1, 0], kind: 'side' },
        { pos: [1.85, 0.45, 0], normal: [0, 1, 0], kind: 'side' },
        { pos: [0, 0.45, -1.85], normal: [0, 1, 0], kind: 'side' },
        { pos: [0, 0.45, 1.85], normal: [0, 1, 0], kind: 'side' },
        { pos: [-1.85, 0.05, 0], normal: [0, -1, 0], kind: 'side' },
        { pos: [1.85, 0.05, 0], normal: [0, -1, 0], kind: 'side' },
        { pos: [0, 0.05, -1.85], normal: [0, -1, 0], kind: 'side' },
        { pos: [0, 0.05, 1.85], normal: [0, -1, 0], kind: 'side' },
      ];
    case 'truss_hex_pod':
      return [
        { pos: [0, 0.47, 0], normal: [0, 1, 0], kind: 'side' },
        { pos: [0, 0.03, 0], normal: [0, -1, 0], kind: 'side' },
        { pos: [1.65, 0.25, 0], normal: [1, 0, 0], kind: 'end' },
        { pos: [-1.65, 0.25, 0], normal: [-1, 0, 0], kind: 'end' },
      ];
    case 'truss_curved_wing':
      return [
        { pos: [-1.22, 0.0, 0], normal: [0, -1, 0], kind: 'end' },
        { pos: [1.33, 3.49, 0], normal: [0, 1, 0], kind: 'end' },
        { pos: [1.33, 3.24, 0], normal: [0, -1, 0], kind: 'side' },
      ];
    case 'stage_roof':
      // 4m wide x 3m deep modular festival roof canopy arch: snaps edge-to-edge along X or Z, or onto 4 corner towers
      return [
        { pos: [-2.0, 0.16, 0], normal: [-1, 0, 0], kind: 'end' },
        { pos: [2.0, 0.16, 0], normal: [1, 0, 0], kind: 'end' },
        { pos: [0, 0.16, -1.5], normal: [0, 0, -1], kind: 'end' },
        { pos: [0, 0.16, 1.5], normal: [0, 0, 1], kind: 'end' },
        { pos: [-1.85, 0.0, -1.35], normal: [0, -1, 0], kind: 'dock' },
        { pos: [1.85, 0.0, -1.35], normal: [0, -1, 0], kind: 'dock' },
        { pos: [-1.85, 0.0, 1.35], normal: [0, -1, 0], kind: 'dock' },
        { pos: [1.85, 0.0, 1.35], normal: [0, -1, 0], kind: 'dock' },
      ];
    case 'stage_side_scrim':
      // 3m wide x 5.2m tall acoustic side scrim wing: snaps edge-to-edge along width or up to roof edge
      return [
        { pos: [-1.5, 2.6, 0], normal: [-1, 0, 0], kind: 'end' },
        { pos: [1.5, 2.6, 0], normal: [1, 0, 0], kind: 'end' },
        { pos: [0, 5.2, 0], normal: [0, 1, 0], kind: 'dock' },
      ];
    default:
      if (isExpandedTrussType(type)) {
        return getExpandedTrussLocalPorts(type);
      }
      return [];
  }
}

export function getStageDeckMagneticPorts(
  type: BlockType,
  stageCfg?: Partial<StageBlockConfig>
): MagneticPort[] {
  const dims = getPureStageDeckDims(type, stageCfg);
  if (!dims) return [];
  const hw = dims.w / 2;
  const hd = dims.d / 2;
  const midY = dims.h * 0.5;
  const ports: MagneticPort[] = [
    // Flush perimeter edges (at deck y = 0 origin so adjacent decks align cleanly)
    { pos: [-hw, 0, 0], normal: [-1, 0, 0], kind: 'end' },
    { pos: [hw, 0, 0], normal: [1, 0, 0], kind: 'end' },
    { pos: [0, 0, -hd], normal: [0, 0, -1], kind: 'end' },
    { pos: [0, 0, hd], normal: [0, 0, 1], kind: 'end' },
    // Top perimeter dock points for stairs & safety guardrails (at top deck level y = dims.h)
    { pos: [0, dims.h, hd], normal: [0, 0, 1], kind: 'dock' },
    { pos: [0, dims.h, -hd], normal: [0, 0, -1], kind: 'dock' },
    { pos: [-hw, dims.h, 0], normal: [-1, 0, 0], kind: 'dock' },
    { pos: [hw, dims.h, 0], normal: [1, 0, 0], kind: 'dock' },
    // Vertical stack center port
    { pos: [0, dims.h, 0], normal: [0, 1, 0], kind: 'side' },
    { pos: [0, 0, 0], normal: [0, -1, 0], kind: 'side' },
  ];

  // For wide 4m stage decks or catwalks, add 1m sub-ports along Z/X edges so multi-deck islands lock seamlessly
  if (dims.w >= 3.5) {
    for (const ox of [-1, 1]) {
      ports.push({ pos: [ox, 0, -hd], normal: [0, 0, -1], kind: 'end' });
      ports.push({ pos: [ox, 0, hd], normal: [0, 0, 1], kind: 'end' });
      ports.push({ pos: [ox, dims.h, -hd], normal: [0, 0, -1], kind: 'dock' });
      ports.push({ pos: [ox, dims.h, hd], normal: [0, 0, 1], kind: 'dock' });
    }
  }
  if (dims.d >= 3.5) {
    for (const oz of [-1, 1]) {
      ports.push({ pos: [-hw, 0, oz], normal: [-1, 0, 0], kind: 'end' });
      ports.push({ pos: [hw, 0, oz], normal: [1, 0, 0], kind: 'end' });
      ports.push({ pos: [-hw, dims.h, oz], normal: [-1, 0, 0], kind: 'dock' });
      ports.push({ pos: [hw, dims.h, oz], normal: [1, 0, 0], kind: 'dock' });
    }
  }
  // Keep unused variable satisfied cleanly
  void midY;
  return ports;
}

export function getLedMagneticPorts(
  type: BlockType,
  ledCfg?: Partial<LedWallConfig>
): MagneticPort[] {
  const dims = getPureLedWallDims(type, ledCfg);
  if (!dims) return [];
  const hw = dims.w / 2;
  const hd = dims.d / 2;
  if (type === 'led_ceiling_canopy') {
    return [
      { pos: [-hw, 0.14, 0], normal: [-1, 0, 0], kind: 'end' },
      { pos: [hw, 0.14, 0], normal: [1, 0, 0], kind: 'end' },
      { pos: [0, 0.14, -hd], normal: [0, 0, -1], kind: 'end' },
      { pos: [0, 0.14, hd], normal: [0, 0, 1], kind: 'end' },
    ];
  }
  const midY = dims.h * 0.5;
  return [
    { pos: [-hw, midY, 0], normal: [-1, 0, 0], kind: 'end' },
    { pos: [hw, midY, 0], normal: [1, 0, 0], kind: 'end' },
    { pos: [0, dims.h, 0], normal: [0, 1, 0], kind: 'side' },
    { pos: [0, 0, 0], normal: [0, -1, 0], kind: 'side' },
  ];
}

function rotateY(v: [number, number, number], angle: number): [number, number, number] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
}

function dist3(a: readonly [number, number, number], b: readonly [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function dot3(a: readonly [number, number, number], b: readonly [number, number, number]): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function getCategoryForType(type: BlockType): MagneticSnapCategory | null {
  if (isRiggingMagneticSnapType(type)) return 'truss';
  if (isBarrierBlockType(type)) return 'barrier';
  if (isStageDeckSnapType(type)) return 'stage_deck';
  if (type === 'stage_stairs_pro') return 'stage_stair';
  if (type === 'stage_guardrail_bar') return 'stage_rail';
  if (isLedMagneticSnapType(type)) return 'led';
  if (isSpeakerMagneticSnapType(type)) return 'speaker';
  return null;
}

export function solveMagneticSnap(params: MagneticSnapSolveParams): MagneticSnapCandidate | null {
  const {
    selectedType,
    stageConfig,
    ledConfig,
    trussSpanLength,
    rotY,
    cursorPt,
    hitBlockId = null,
    hitNormal = null,
    existingBlocks,
    existingLocalMinY,
    previewLocalMinY = 0,
    gridHalfExtent = 30,
  } = params;

  const cat = getCategoryForType(selectedType);
  if (!cat) return null;

  const hasHitNormal = Boolean(hitNormal);
  let best: MagneticSnapCandidate | null = null;

  const checkOccupied = (nx: number, ny: number, nz: number, tol = 0.14): boolean =>
    existingBlocks.some(
      (b) =>
        Math.abs(b.gx - nx) < tol &&
        Math.abs(b.gy - ny) < tol &&
        Math.abs(b.gz - nz) < tol
    );

  // 1. Trusses / Roofs / Side Scrims
  if (cat === 'truss') {
    const newPorts = getCoreTrussPorts(selectedType, trussSpanLength);
    for (const ex of existingBlocks) {
      if (!isRiggingMagneticSnapType(ex.type)) continue;
      const isHit = ex.id === hitBlockId;
      const maxDist = isHit ? 3.2 : 1.9;
      const exPorts = getCoreTrussPorts(ex.type, ex.trussLen ?? 1);
      for (const ep of exPorts) {
        const epRot = rotateY(ep.pos, ex.rotY);
        const epWorld: [number, number, number] = [ex.gx + epRot[0], ex.gy + epRot[1], ex.gz + epRot[2]];
        const exNorm = rotateY(ep.normal, ex.rotY);
        const dist = dist3(epWorld, cursorPt);
        if (dist > maxDist) continue;
        const faceAlign = hasHitNormal && hitNormal ? dot3(exNorm, hitNormal) : 0;

        for (const np of newPorts) {
          const newNorm = rotateY(np.normal, rotY);
          if (dot3(exNorm, newNorm) > -0.75) continue;
          const npRot = rotateY(np.pos, rotY);
          const nx = Number((epWorld[0] - npRot[0]).toFixed(4));
          const ny = Number((epWorld[1] - npRot[1]).toFixed(4));
          const nz = Number((epWorld[2] - npRot[2]).toFixed(4));
          if (
            Math.abs(nx) > gridHalfExtent ||
            Math.abs(nz) > gridHalfExtent ||
            ny + previewLocalMinY < -0.02 ||
            ny > 24
          ) {
            continue;
          }
          if (checkOccupied(nx, ny, nz, 0.08)) continue;
          let score = dist;
          if (isHit && faceAlign > 0.65) score -= 2.0;
          else if (isHit) score -= 0.4;
          if (ep.kind === 'end' && np.kind === 'end') score -= 0.35;
          if (!best || score < best.score) {
            best = { x: nx, y: ny, z: nz, rotY, snapKind: 'truss', score };
          }
        }
      }
    }
    return best;
  }

  // 2. Mojo Barriers
  if (cat === 'barrier') {
    const newPorts: MagneticPort[] = [
      { pos: [-0.5, 0.55, 0], normal: [-1, 0, 0], kind: 'end' },
      { pos: [0.5, 0.55, 0], normal: [1, 0, 0], kind: 'end' },
    ];
    const floorFlushY = Number((-previewLocalMinY).toFixed(4));
    for (const ex of existingBlocks) {
      if (!isBarrierBlockType(ex.type)) continue;
      const isHit = ex.id === hitBlockId;
      const maxDist = isHit ? 2.4 : 1.45;
      for (const ep of newPorts) {
        const epRot = rotateY(ep.pos, ex.rotY);
        const epWorld: [number, number, number] = [ex.gx + epRot[0], ex.gy + epRot[1], ex.gz + epRot[2]];
        const exNorm = rotateY(ep.normal, ex.rotY);
        const dist = dist3(epWorld, cursorPt);
        if (dist > maxDist) continue;
        for (const np of newPorts) {
          const newNorm = rotateY(np.normal, rotY);
          if (dot3(exNorm, newNorm) > -0.45) continue;
          const npRot = rotateY(np.pos, rotY);
          const nx = Number((epWorld[0] - npRot[0]).toFixed(4));
          const ny = floorFlushY;
          const nz = Number((epWorld[2] - npRot[2]).toFixed(4));
          if (Math.abs(nx) > gridHalfExtent || Math.abs(nz) > gridHalfExtent) continue;
          if (checkOccupied(nx, ny, nz, 0.25)) continue;
          const score = dist - (isHit ? 0.5 : 0);
          if (!best || score < best.score) {
            best = { x: nx, y: ny, z: nz, rotY, snapKind: 'barrier', score };
          }
        }
      }
    }
    return best;
  }

  // 3. Stage Decks Edge-to-Edge & Vertical Risers
  if (cat === 'stage_deck') {
    const newPorts = getStageDeckMagneticPorts(selectedType, stageConfig).filter(
      (p) => p.kind === 'end' || p.kind === 'side'
    );
    for (const ex of existingBlocks) {
      if (!isStageDeckSnapType(ex.type)) continue;
      const isHit = ex.id === hitBlockId;
      const maxDist = isHit ? 3.2 : 1.95;
      const exPorts = getStageDeckMagneticPorts(ex.type, {
        shape: ex.shape,
        scaleW: ex.scaleW,
        scaleH: ex.scaleH,
      }).filter((p) => p.kind === 'end' || p.kind === 'side');

      for (const ep of exPorts) {
        const epRot = rotateY(ep.pos, ex.rotY);
        const epWorld: [number, number, number] = [ex.gx + epRot[0], ex.gy + epRot[1], ex.gz + epRot[2]];
        const exNorm = rotateY(ep.normal, ex.rotY);
        const dist = dist3(epWorld, cursorPt);
        if (dist > maxDist) continue;
        const faceAlign = hasHitNormal && hitNormal ? dot3(exNorm, hitNormal) : 0;

        for (const np of newPorts) {
          const newNorm = rotateY(np.normal, rotY);
          if (dot3(exNorm, newNorm) > -0.78) continue;
          const npRot = rotateY(np.pos, rotY);
          const nx = Number((epWorld[0] - npRot[0]).toFixed(4));
          const ny = Number((epWorld[1] - npRot[1]).toFixed(4));
          const nz = Number((epWorld[2] - npRot[2]).toFixed(4));
          if (Math.abs(nx) > gridHalfExtent || Math.abs(nz) > gridHalfExtent || ny < -0.02 || ny > 12) {
            continue;
          }
          if (checkOccupied(nx, ny, nz, 0.22)) continue;
          let score = dist;
          if (isHit && faceAlign > 0.65) score -= 1.6;
          if (ep.kind === 'end' && np.kind === 'end') score -= 0.45;
          if (!best || score < best.score) {
            best = { x: nx, y: ny, z: nz, rotY, snapKind: 'stage_deck', score };
          }
        }
      }
    }
    return best;
  }

  // 4. Stage Access Stairs docking flush to any Stage Deck perimeter edge
  if (cat === 'stage_stair') {
    const stairDockLocal: [number, number, number] = [0, 1.0, -0.975];
    const stairDockNorm: [number, number, number] = [0, 0, -1];
    for (const ex of existingBlocks) {
      if (!isStageDeckSnapType(ex.type)) continue;
      const isHit = ex.id === hitBlockId;
      const maxDist = isHit ? 3.2 : 2.1;
      const exDocks = getStageDeckMagneticPorts(ex.type, {
        shape: ex.shape,
        scaleW: ex.scaleW,
        scaleH: ex.scaleH,
      }).filter((p) => p.kind === 'dock');

      for (const ep of exDocks) {
        const epRot = rotateY(ep.pos, ex.rotY);
        const epWorld: [number, number, number] = [ex.gx + epRot[0], ex.gy + epRot[1], ex.gz + epRot[2]];
        const exNorm = rotateY(ep.normal, ex.rotY);
        const dist = dist3(epWorld, cursorPt);
        if (dist > maxDist) continue;

        // Auto-orient stairs outward from the stage perimeter edge (-normal faces into deck)
        const targetRotY = Math.atan2(exNorm[0], exNorm[2]);
        const newNorm = rotateY(stairDockNorm, targetRotY);
        if (dot3(exNorm, newNorm) > -0.8) continue;
        const npRot = rotateY(stairDockLocal, targetRotY);
        const nx = Number((epWorld[0] - npRot[0]).toFixed(4));
        const ny = Math.max(0, Number((epWorld[1] - npRot[1]).toFixed(4)));
        const nz = Number((epWorld[2] - npRot[2]).toFixed(4));
        if (Math.abs(nx) > gridHalfExtent || Math.abs(nz) > gridHalfExtent) continue;
        if (checkOccupied(nx, ny, nz, 0.35)) continue;
        const score = dist - (isHit ? 0.8 : 0);
        if (!best || score < best.score) {
          best = { x: nx, y: ny, z: nz, rotY: targetRotY, snapKind: 'stage_stair', score };
        }
      }
    }
    return best;
  }

  // 5. Stage Safety Guardrails (end-to-end OR onto Stage Deck top perimeter edge)
  if (cat === 'stage_rail') {
    const railEndPorts: MagneticPort[] = [
      { pos: [-1.19, 0.5, 0], normal: [-1, 0, 0], kind: 'end' },
      { pos: [1.19, 0.5, 0], normal: [1, 0, 0], kind: 'end' },
    ];
    for (const ex of existingBlocks) {
      const isHit = ex.id === hitBlockId;
      if (ex.type === 'stage_guardrail_bar') {
        const maxDist = isHit ? 2.6 : 1.7;
        for (const ep of railEndPorts) {
          const epRot = rotateY(ep.pos, ex.rotY);
          const epWorld: [number, number, number] = [ex.gx + epRot[0], ex.gy + epRot[1], ex.gz + epRot[2]];
          const exNorm = rotateY(ep.normal, ex.rotY);
          const dist = dist3(epWorld, cursorPt);
          if (dist > maxDist) continue;
          for (const np of railEndPorts) {
            const newNorm = rotateY(np.normal, rotY);
            if (dot3(exNorm, newNorm) > -0.45) continue;
            const npRot = rotateY(np.pos, rotY);
            const nx = Number((epWorld[0] - npRot[0]).toFixed(4));
            const ny = Number((epWorld[1] - npRot[1]).toFixed(4));
            const nz = Number((epWorld[2] - npRot[2]).toFixed(4));
            if (Math.abs(nx) > gridHalfExtent || Math.abs(nz) > gridHalfExtent) continue;
            if (checkOccupied(nx, ny, nz, 0.25)) continue;
            const score = dist - 0.35;
            if (!best || score < best.score) {
              best = { x: nx, y: ny, z: nz, rotY, snapKind: 'stage_rail', score };
            }
          }
        }
      } else if (isStageDeckSnapType(ex.type)) {
        const maxDist = isHit ? 3.2 : 1.75;
        const exDocks = getStageDeckMagneticPorts(ex.type, {
          shape: ex.shape,
          scaleW: ex.scaleW,
          scaleH: ex.scaleH,
        }).filter((p) => p.kind === 'dock');

        for (const ep of exDocks) {
          const epRot = rotateY(ep.pos, ex.rotY);
          const epWorld: [number, number, number] = [ex.gx + epRot[0], ex.gy + epRot[1], ex.gz + epRot[2]];
          const exNorm = rotateY(ep.normal, ex.rotY);
          const dist = dist3(epWorld, cursorPt);
          if (dist > maxDist) continue;
          const targetRotY = Math.atan2(exNorm[0], exNorm[2]);
          const inset = 0.08;
          const nx = Number((epWorld[0] - exNorm[0] * inset).toFixed(4));
          const ny = Number(epWorld[1].toFixed(4));
          const nz = Number((epWorld[2] - exNorm[2] * inset).toFixed(4));
          if (Math.abs(nx) > gridHalfExtent || Math.abs(nz) > gridHalfExtent) continue;
          if (checkOccupied(nx, ny, nz, 0.3)) continue;
          const score = dist - (isHit ? 0.5 : 0);
          if (!best || score < best.score) {
            best = { x: nx, y: ny, z: nz, rotY: targetRotY, snapKind: 'stage_rail', score };
          }
        }
      }
    }
    return best;
  }

  // 6. LED Walls & Screens edge-to-edge tiling (horizontal & vertical stacking)
  if (cat === 'led') {
    const newPorts = getLedMagneticPorts(selectedType, ledConfig);
    for (const ex of existingBlocks) {
      if (!isLedMagneticSnapType(ex.type)) continue;
      const isHit = ex.id === hitBlockId;
      const maxDist = isHit ? 3.4 : 2.1;
      const exPorts = getLedMagneticPorts(ex.type, {
        width: (ex.ledW as LedWallConfig['width'] | undefined) ?? 4,
        height: (ex.ledH as LedWallConfig['height'] | undefined) ?? 2,
      });

      for (const ep of exPorts) {
        const epRot = rotateY(ep.pos, ex.rotY);
        const epWorld: [number, number, number] = [ex.gx + epRot[0], ex.gy + epRot[1], ex.gz + epRot[2]];
        const exNorm = rotateY(ep.normal, ex.rotY);
        const dist = dist3(epWorld, cursorPt);
        if (dist > maxDist) continue;
        const faceAlign = hasHitNormal && hitNormal ? dot3(exNorm, hitNormal) : 0;

        // Match panel rotation when tiling side-by-side horizontally unless user explicitly rotated differently
        const candidateRotY = ep.kind === 'end' ? ex.rotY : rotY;

        for (const np of newPorts) {
          const newNorm = rotateY(np.normal, candidateRotY);
          if (dot3(exNorm, newNorm) > -0.78) continue;
          const npRot = rotateY(np.pos, candidateRotY);
          const nx = Number((epWorld[0] - npRot[0]).toFixed(4));
          const ny = Number((epWorld[1] - npRot[1]).toFixed(4));
          const nz = Number((epWorld[2] - npRot[2]).toFixed(4));
          const minY = existingLocalMinY ? existingLocalMinY(ex) : 0;
          void minY;
          if (Math.abs(nx) > gridHalfExtent || Math.abs(nz) > gridHalfExtent || ny < -0.02 || ny > 22) {
            continue;
          }
          if (checkOccupied(nx, ny, nz, 0.2)) continue;
          let score = dist;
          if (isHit && faceAlign > 0.6) score -= 1.6;
          if (ep.kind === 'end' && np.kind === 'end') score -= 0.4;
          if (!best || score < best.score) {
            best = { x: nx, y: ny, z: nz, rotY: candidateRotY, snapKind: 'led', score };
          }
        }
      }
    }
    return best;
  }

  // 7. Individual Stackable Line Array Cabinets & Subwoofers (stack up, side-by-side, or hang under flybars/hoists)
  if (cat === 'speaker') {
    const newPorts = getSpeakerMagneticPorts(selectedType);
    for (const ex of existingBlocks) {
      if (!isSpeakerAnchorType(ex.type)) continue;
      // Subwoofers/stacks only snap to speakers/subs, not overhead flybars
      if (selectedType !== 'line_array' && !isSpeakerMagneticSnapType(ex.type)) continue;
      const isHit = ex.id === hitBlockId;
      const maxDist = isHit ? 3.2 : 1.5;
      const exPorts = getSpeakerMagneticPorts(ex.type, ex.trussLen ?? 1);

      for (const ep of exPorts) {
        const epRot = rotateY(ep.pos, ex.rotY);
        const epWorld: [number, number, number] = [ex.gx + epRot[0], ex.gy + epRot[1], ex.gz + epRot[2]];
        const exNorm = rotateY(ep.normal, ex.rotY);
        const dist = dist3(epWorld, cursorPt);
        if (dist > maxDist) continue;
        const faceAlign = hasHitNormal && hitNormal ? dot3(exNorm, hitNormal) : 0;

        // Preserve speaker rotation when stacking onto existing speakers/subs; allow user yaw beneath flybars
        const candidateRotY =
          ex.type === 'truss_flybar' || ex.type === 'chain_hoist' || ex.type === 'truss_horizontal'
            ? rotY
            : ex.rotY;

        for (const np of newPorts) {
          const newNorm = rotateY(np.normal, candidateRotY);
          if (dot3(exNorm, newNorm) > -0.78) continue;
          const npRot = rotateY(np.pos, candidateRotY);
          const nx = Number((epWorld[0] - npRot[0]).toFixed(4));
          const ny = Number((epWorld[1] - npRot[1]).toFixed(4));
          const nz = Number((epWorld[2] - npRot[2]).toFixed(4));
          if (
            Math.abs(nx) > gridHalfExtent ||
            Math.abs(nz) > gridHalfExtent ||
            ny + previewLocalMinY < -0.02 ||
            ny > 24
          ) {
            continue;
          }
          if (checkOccupied(nx, ny, nz, 0.08)) continue;
          let score = dist;
          if (isHit && faceAlign > 0.6) score -= 2.0;
          else if (isHit) score -= 0.45;
          if (ep.kind === 'end' || ep.kind === 'dock') score -= 0.3;
          if (!best || score < best.score) {
            best = { x: nx, y: ny, z: nz, rotY: candidateRotY, snapKind: 'speaker', score };
          }
        }
      }
    }
    return best;
  }

  return null;
}
