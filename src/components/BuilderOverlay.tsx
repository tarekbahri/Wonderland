import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Anchor,
  Aperture,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Box,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Circle,
  CloudFog,
  Columns3,
  Copy,
  CornerUpRight,
  Cpu,
  Crosshair,
  Disc3,
  Eraser,
  Eye,
  EyeOff,
  Film,
  Flame,
  FlipHorizontal2,
  FolderOpen,
  Hexagon,
  Landmark,
  Layers,
  LayoutGrid,
  Lightbulb,
  Magnet,
  Minus,
  Monitor,
  Plus,
  Radio,
  Redo2,
  RotateCw,
  Save,
  ScanLine,
  Search,
  Shield,
  Skull,
  Sliders,
  Snowflake,
  Sparkles,
  Speaker,
  Sun,
  Tent,
  Trash2,
  Triangle,
  Type,
  Undo2,
  Upload,
  Users,
  Volume2,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  ARENA_FLOOR_PRESETS,
  ARENA_SKY_MOODS,
  CATALOG_ITEMS,
  GOBO_PATTERNS,
  TRUSS_SUBMENU_ITEMS,
  VENUE_SURROUNDINGS,
  WRISTBAND_MODES,
  getArenaFloorPreset,
  getPitchFlipAngles,
  isAnyLedWallType,
  isControlSystemType,
  isCrowdOrBarrierType,
  isExpandedLedScreenType,
  isExpandedLightingFxType,
  isExpandedScenicType,
  isExpandedStageDeckType,
  isExpandedTrussType,
  isHybridStrobeType,
  isKineticSystemType,
  isPixelBarType,
  isProLaserType,
  isRiggingHardwareType,
  isTrussType,
  type ArenaFloorId,
  type ArenaSkyMoodId,
  type BlockType,
  type BuilderCategory,
  type ConsoleState,
  type GoboPatternId,
  type LedMediaState,
  type LedWallConfig,
  type PitchFlipMode,
  type StageBlockConfig,
  type StageHeightScale,
  type StageShape,
  type StageWidthScale,
  type TrussConfig,
  type TrussSpanLength,
  type VenueSurroundingId,
  type WristbandModeId,
} from '../types/stage';
import { LED_MEDIA_FILE_ACCEPT, formatMediaFileSize } from '../utils/ledMediaHelpers';
import { BuilderLayersPopover } from './BuilderLayersPopover';
import type { BuilderLayerId, LayerFlags } from '../utils/builderProTools';
import type { CustomGlbAsset } from '../stage/customAssets';
import { useCatalogThumbnail } from '../stage/catalogThumbnails';
import { getBlockDimensions } from '../stage/fixtureBuilders';
import {
  computeCategoryCounts,
  filterCatalogItems,
  loadRecentGearTypes,
  pushRecentGearType,
  saveRecentGearTypes,
  type CatalogQuickFilter,
} from '../stage/catalogBrowser';

export interface CatalogFocusRequest {
  seq: number;
  category: 'All' | BuilderCategory;
  subGroup?: string;
  openLibrary?: boolean;
  searchQuery?: string;
}

interface BuilderOverlayProps {
  selectedBlockType: BlockType;
  stageConfig: StageBlockConfig;
  ledConfig: LedWallConfig;
  trussConfig: TrussConfig;
  workLightEnabled: boolean;
  smartSnapEnabled: boolean;
  masterPower: boolean;
  ledMediaState: LedMediaState;
  buildRotY: number;
  buildPitchFlip: PitchFlipMode;
  eraserMode: boolean;
  selectMode: boolean;
  selectedCount: number;
  blockCount: number;
  crowdCount: number;
  canUndo: boolean;
  canRedo: boolean;
  statusMessage: string | null;
  onSelectBlockType: (type: BlockType) => void;
  onChangeStageConfig: (patch: Partial<StageBlockConfig>) => void;
  onChangeLedConfig: (patch: Partial<LedWallConfig>) => void;
  onChangeTrussConfig: (patch: Partial<TrussConfig>) => void;
  onToggleWorkLight: () => void;
  onToggleSmartSnap: () => void;
  onUploadLedMedia: (file: File) => void;
  onClearLedMedia?: () => void;
  onRotate45: () => void;
  onCyclePitchFlip: () => void;
  onFillArenaCrowd: () => void;
  onClearCrowd: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleEraser: () => void;
  onToggleSelectMode: () => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onNudgeGroup: (dx: number, dy: number, dz: number) => void;
  onRotateGroup90: () => void;
  onDuplicateGroup: () => void;
  onDeleteSelected: () => void;
  onClearAll: () => void;
  onSaveStage: () => void;
  onLoadStage: () => void;
  onOpenStageSets: () => void;
  floorPreset?: ArenaFloorId;
  builderFloorMode?: 'cad_grid' | 'venue_floor';
  skyMood?: ArenaSkyMoodId;
  laserOcclusion?: boolean;
  hudHidden?: boolean;
  onToggleBuilderFloorMode?: () => void;
  onChangeFloorPreset?: (floor: ArenaFloorId) => void;
  onChangeSkyMood?: (sky: ArenaSkyMoodId) => void;
  onToggleLaserOcclusion?: () => void;
  onToggleHudHidden?: () => void;
  onFireFireworks?: () => void;
  venueSurrounding?: VenueSurroundingId;
  timeOfDay?: number;
  autoSunsetCycle?: boolean;
  wristbandMode?: WristbandModeId;
  goboPattern?: GoboPatternId;
  waterfallPyroActive?: boolean;
  arenaBalloonsActive?: boolean;
  kineticWaveActive?: boolean;
  projectionMapping?: boolean;
  multiCamAuto?: boolean;
  fpvDroneCam?: boolean;
  spatialAudioEnabled?: boolean;
  shareCopied?: boolean;
  onPatchAtmosphere?: (patch: Partial<ConsoleState>) => void;
  onTriggerStreamers?: () => void;
  onShareStageLink?: () => void;
  cameraBarNode?: React.ReactNode;
  // Pro Builder Ergonomics (Mirror, 3D Gizmo, Layers, GLB/Logo)
  mirrorBuild?: boolean;
  onToggleMirrorBuild?: () => void;
  gizmoEnabled?: boolean;
  onToggleGizmo?: () => void;
  layerVisibility?: LayerFlags;
  layerLocks?: LayerFlags;
  layerCounts?: Record<BuilderLayerId, number>;
  onToggleLayerVisible?: (id: BuilderLayerId) => void;
  onToggleLayerLock?: (id: BuilderLayerId) => void;
  onShowAllLayers?: () => void;
  customGlbAssets?: CustomGlbAsset[];
  activeGlbId?: string | null;
  onImportGlb?: (file: File) => void;
  onSelectGlbForPlace?: (id: string) => void;
  customLogoName?: string | null;
  onImportLogo?: (file: File) => void;
  onClearLogo?: () => void;
  catalogFocusRequest?: CatalogFocusRequest | null;
}

const CATEGORIES: Array<'All' | BuilderCategory> = [
  'All',
  'Stage & LED',
  'Rigging',
  'Pro Audio',
  'Pro Lasers',
  'Lighting & FX',
  'Control Hubs',
  'Crowd & Barriers',
];

const STAGE_SHAPES: Array<{ id: StageShape; label: string }> = [
  { id: 'cube', label: 'Cube' },
  { id: 'wedge', label: 'Wedge' },
  { id: 'ramp', label: 'Ramp' },
  { id: 'cylinder', label: 'Cyl' },
  { id: 'triangle', label: 'Tri' },
];

const TRUSS_SHORT_LABELS: Record<string, string> = {
  truss_vertical: 'Tower',
  truss_horizontal: 'Span',
  truss_corner: 'Cube',
  truss_arch: 'Arch',
  truss_gable: 'Gable',
  truss_flybar: 'Flybar',
  truss_circle_ring: 'Ring',
  truss_hex_pod: 'Hex Pod',
  truss_curved_wing: 'Wing',
  truss_tri_span: 'Tri F33',
  truss_ladder_bar: 'Ladder',
  truss_t_junction: 'T-Junc',
  truss_cross_4way: '4-Way',
  truss_l_corner_90: '90° L',
  truss_octa_ring: 'Octa',
  truss_diamond_frame: 'Diamond',
  truss_pyramid_roof: 'Pyramid',
  truss_cantilever_arm: 'Boom',
  truss_spiral_tower: 'Spiral',
  truss_semi_arch: 'C-Arc',
  truss_heavy_spine: 'HD 52cm',
  truss_hinge_book: 'Hinge',
  truss_star_hub: 'Star 8',
  truss_dome_rib: 'Dome',
};

const WIDTH_SCALES: StageWidthScale[] = [1, 2, 4];
const HEIGHT_SCALES: StageHeightScale[] = [0.5, 1, 2];
const TRUSS_SPAN_LENGTHS: TrussSpanLength[] = [1, 2, 4];

function getStageShapeIcon(shape: StageShape) {
  switch (shape) {
    case 'cube':
      return <Box className="w-3.5 h-3.5" />;
    case 'wedge':
      return <Waves className="w-3.5 h-3.5" />;
    case 'ramp':
      return <Layers className="w-3.5 h-3.5" />;
    case 'cylinder':
      return <Circle className="w-3.5 h-3.5" />;
    case 'triangle':
      return <Triangle className="w-3.5 h-3.5" />;
  }
}

function getBlockIcon(type: BlockType) {
  switch (type) {
    case 'stage_block':
      return <Box className="w-3.5 h-3.5 text-slate-300" />;
    case 'skull_monument':
      return <Skull className="w-3.5 h-3.5 text-amber-400" />;
    case 'rex_skull':
      return <Skull className="w-3.5 h-3.5 text-amber-200" />;
    case 'dino_horn_arch':
      return <Triangle className="w-3.5 h-3.5 text-amber-400" />;
    case 'kaiju_monster':
      return <Shield className="w-3.5 h-3.5 text-rose-400" />;
    case 'ceremonial_vase':
      return <Flame className="w-3.5 h-3.5 text-orange-400" />;
    case 'kinetic_portal_gate':
      return <Aperture className="w-3.5 h-3.5 text-cyan-300" />;
    case 'mech_guardian':
      return <Cpu className="w-3.5 h-3.5 text-amber-300" />;
    case 'plasma_orb_totem':
      return <Zap className="w-3.5 h-3.5 text-violet-300" />;
    case 'led_wall':
      return <Monitor className="w-3.5 h-3.5 text-indigo-400" />;
    case 'truss_vertical':
      return <Columns3 className="w-3.5 h-3.5 text-slate-100" />;
    case 'truss_horizontal':
      return <Minus className="w-3.5 h-3.5 text-slate-100" />;
    case 'truss_corner':
      return <Box className="w-3.5 h-3.5 text-slate-100" />;
    case 'truss_arch':
      return <Aperture className="w-3.5 h-3.5 text-slate-100" />;
    case 'truss_gable':
      return <Tent className="w-3.5 h-3.5 text-slate-100" />;
    case 'truss_flybar':
      return <CornerUpRight className="w-3.5 h-3.5 text-slate-100" />;
    case 'truss_circle_ring':
      return <Circle className="w-3.5 h-3.5 text-cyan-200" />;
    case 'truss_hex_pod':
      return <Hexagon className="w-3.5 h-3.5 text-sky-200" />;
    case 'truss_curved_wing':
      return <CornerUpRight className="w-3.5 h-3.5 text-amber-200" />;
    case 'chain_hoist':
      return <Anchor className="w-3.5 h-3.5 text-slate-300" />;
    case 'stage_roof':
      return <Tent className="w-3.5 h-3.5 text-slate-200" />;
    case 'line_array':
      return <Radio className="w-3.5 h-3.5 text-emerald-300" />;
    case 'subwoofer':
      return <Speaker className="w-3.5 h-3.5 text-emerald-400" />;
    case 'monitor_wedge':
      return <Volume2 className="w-3.5 h-3.5 text-teal-300" />;
    case 'dj_deck':
      return <Disc3 className="w-3.5 h-3.5 text-purple-400" />;
    case 'ivl_photon':
      return <Hexagon className="w-3.5 h-3.5 text-cyan-300" />;
    case 'kvant_architect':
    case 'kvant_architect_100':
      return <Zap className="w-3.5 h-3.5 text-sky-400" />;
    case 'kvant_spectrum':
      return <Sparkles className="w-3.5 h-3.5 text-cyan-400" />;
    case 'tarm_20':
    case 'las_blitz':
      return <Box className="w-3.5 h-3.5 text-emerald-300" />;
    case 'kvant_logolas':
      return <Type className="w-3.5 h-3.5 text-amber-300" />;
    case 'pl_10000':
    case 'pl_20000':
    case 'pl_30000':
      return <Waves className="w-3.5 h-3.5 text-teal-300" />;
    case 'skywriter_m20':
      return <ScanLine className="w-3.5 h-3.5 text-indigo-300" />;
    case 'beambar_10r':
      return <Columns3 className="w-3.5 h-3.5 text-rose-400" />;
    case 'scorpion_dual':
      return <Aperture className="w-3.5 h-3.5 text-fuchsia-400" />;
    case 'circular_halo_360':
      return <Aperture className="w-3.5 h-3.5 text-cyan-300" />;
    case 'ds_1000rgb':
      return <Activity className="w-3.5 h-3.5 text-lime-300" />;
    case 'beam_mover':
      return <Crosshair className="w-3.5 h-3.5 text-amber-400" />;
    case 'gyro_orb_mover':
      return <Disc3 className="w-3.5 h-3.5 text-cyan-300" />;
    case 'wash_mover':
      return <Lightbulb className="w-3.5 h-3.5 text-sky-300" />;
    case 'blinder':
      return <Sun className="w-3.5 h-3.5 text-orange-300" />;
    case 'cryo_jet':
      return <Snowflake className="w-3.5 h-3.5 text-cyan-200" />;
    case 'aurora_cryo_gantry':
      return <Snowflake className="w-3.5 h-3.5 text-sky-300" />;
    case 'spark_fountain':
      return <Flame className="w-3.5 h-3.5 text-amber-300" />;
    case 'plasma_spark_wheel':
      return <Sparkles className="w-3.5 h-3.5 text-amber-400" />;
    case 'flame_jet':
      return <Flame className="w-3.5 h-3.5 text-orange-500" />;
    case 'flame_cannon':
      return <Flame className="w-3.5 h-3.5 text-red-400" />;
    case 'pyro_mortar_rack':
    case 'pyro_fan_rack':
      return <Sparkles className="w-3.5 h-3.5 text-amber-400" />;
    case 'pyro_mine_box':
    case 'pyro_truss_pod':
      return <Flame className="w-3.5 h-3.5 text-amber-300" />;
    case 'haze_machine':
      return <CloudFog className="w-3.5 h-3.5 text-slate-200" />;
    case 'mojo_barrier':
      return <Shield className="w-3.5 h-3.5 text-slate-200" />;
    case 'crowd_small':
      return <Users className="w-3.5 h-3.5 text-sky-300" />;
    case 'crowd_row':
      return <Users className="w-3.5 h-3.5 text-cyan-300" />;
    case 'crowd_large':
      return <LayoutGrid className="w-3.5 h-3.5 text-indigo-300" />;
    case 'foh_booth':
      return <Tent className="w-3.5 h-3.5 text-amber-300" />;
    default:
      if (isExpandedTrussType(type)) {
        if (type === 'truss_pyramid_roof' || type === 'truss_dome_rib') {
          return <Tent className="w-3.5 h-3.5 text-slate-100" />;
        }
        if (type === 'truss_octa_ring' || type === 'truss_semi_arch') {
          return <Circle className="w-3.5 h-3.5 text-cyan-200" />;
        }
        if (type === 'truss_tri_span' || type === 'truss_diamond_frame') {
          return <Triangle className="w-3.5 h-3.5 text-sky-200" />;
        }
        return <Columns3 className="w-3.5 h-3.5 text-slate-100" />;
      }
      if (isRiggingHardwareType(type)) {
        if (type === 'rig_distro_rack') return <Zap className="w-3.5 h-3.5 text-amber-400" />;
        if (type === 'rig_flight_case') return <Box className="w-3.5 h-3.5 text-orange-400" />;
        if (type === 'rig_scaff_tower' || type === 'rig_gantry_goal') {
          return <LayoutGrid className="w-3.5 h-3.5 text-yellow-300" />;
        }
        return <Anchor className="w-3.5 h-3.5 text-amber-300" />;
      }
      if (isExpandedScenicType(type)) {
        if (type === 'scenic_water_fountain') return <Waves className="w-3.5 h-3.5 text-sky-300" />;
        if (type === 'scenic_volcanic_pillar') return <Flame className="w-3.5 h-3.5 text-orange-400" />;
        if (type === 'scenic_infinity_mirror') return <Hexagon className="w-3.5 h-3.5 text-fuchsia-300" />;
        if (type === 'scenic_clockwork_rose' || type === 'scenic_kinetic_fan') {
          return <Aperture className="w-3.5 h-3.5 text-amber-300" />;
        }
        return <Landmark className="w-3.5 h-3.5 text-amber-200" />;
      }
      if (isExpandedLedScreenType(type)) {
        return <Monitor className="w-3.5 h-3.5 text-indigo-300" />;
      }
      if (isExpandedStageDeckType(type)) {
        return <Layers className="w-3.5 h-3.5 text-slate-200" />;
      }
      if (isExpandedLightingFxType(type)) {
        if (type === 'mirror_disco_ball') return <Disc3 className="w-3.5 h-3.5 text-slate-100" />;
        if (type === 'confetti_stadium_blower') return <Sparkles className="w-3.5 h-3.5 text-pink-300" />;
        if (type === 'low_fog_chiller') return <CloudFog className="w-3.5 h-3.5 text-cyan-200" />;
        if (type === 'portman_p1_retro' || type === 'retro_sunstrip_8') {
          return <Sun className="w-3.5 h-3.5 text-amber-300" />;
        }
        return <Lightbulb className="w-3.5 h-3.5 text-cyan-300" />;
      }
      if (isProLaserType(type)) {
        if (type.startsWith('lightwave_')) return <Sparkles className="w-3.5 h-3.5 text-amber-300" />;
        if (type.startsWith('rti_')) return <Zap className="w-3.5 h-3.5 text-rose-400" />;
        if (type.startsWith('las_')) return <Aperture className="w-3.5 h-3.5 text-slate-100" />;
        if (type.startsWith('tarm_')) return <Sparkles className="w-3.5 h-3.5 text-emerald-300" />;
        if (type.startsWith('ivl_')) return <Hexagon className="w-3.5 h-3.5 text-fuchsia-300" />;
        if (type.startsWith('lw_')) return <Columns3 className="w-3.5 h-3.5 text-emerald-300" />;
        return <Sparkles className="w-3.5 h-3.5 text-cyan-300" />;
      }
      if (isPixelBarType(type)) {
        return <Columns3 className="w-3.5 h-3.5 text-fuchsia-300" />;
      }
      if (isHybridStrobeType(type)) {
        return <Zap className="w-3.5 h-3.5 text-amber-300" />;
      }
      if (isKineticSystemType(type)) {
        if (type === 'kinetic_winch') {
          return <Anchor className="w-3.5 h-3.5 text-sky-300" />;
        }
        if (type === 'kinetic_truss_tri') {
          return <Triangle className="w-3.5 h-3.5 text-cyan-300" />;
        }
        return <Cpu className="w-3.5 h-3.5 text-emerald-300" />;
      }
      if (isControlSystemType(type)) {
        return <Sliders className="w-3.5 h-3.5 text-violet-300" />;
      }
      return <Box className="w-3.5 h-3.5 text-slate-300" />;
  }
}

interface CatalogThumbBoxProps {
  type: BlockType;
  label: string;
  stageConfig: StageBlockConfig;
  ledConfig: LedWallConfig;
  trussConfig: TrussConfig;
  className?: string;
}

const CatalogThumbBox: React.FC<CatalogThumbBoxProps> = ({
  type,
  label,
  stageConfig,
  ledConfig,
  trussConfig,
  className = '',
}) => {
  const thumbUrl = useCatalogThumbnail(
    type,
    type === 'stage_block' ? stageConfig : undefined,
    type === 'led_wall' ? ledConfig : undefined,
    isTrussType(type) ? trussConfig : undefined
  );
  return (
    <div
      className={`w-full rounded bg-[#f1f5f9] border border-slate-300/85 overflow-hidden flex items-center justify-center relative ${className}`}
    >
      {thumbUrl ? (
        <img
          src={thumbUrl}
          alt={label}
          draggable={false}
          className="w-full h-full object-contain pointer-events-none select-none"
        />
      ) : (
        <div className="opacity-70">{getBlockIcon(type)}</div>
      )}
    </div>
  );
};

interface HoldNudgeBtnProps {
  onStep: () => void;
  title: string;
  className?: string;
  children: React.ReactNode;
}

const HoldNudgeBtn: React.FC<HoldNudgeBtnProps> = ({ onStep, title, className = '', children }) => {
  const stepRef = useRef(onStep);
  stepRef.current = onStep;
  const delayTimerRef = useRef<number | null>(null);
  const repeatTimerRef = useRef<number | null>(null);

  const stopHold = () => {
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    if (repeatTimerRef.current !== null) {
      window.clearInterval(repeatTimerRef.current);
      repeatTimerRef.current = null;
    }
  };

  useEffect(() => stopHold, []);

  const startHold = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    stopHold();
    stepRef.current();
    delayTimerRef.current = window.setTimeout(() => {
      repeatTimerRef.current = window.setInterval(() => {
        stepRef.current();
      }, 95);
    }, 300);
  };

  return (
    <button
      type="button"
      title={title}
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerCancel={stopHold}
      onPointerLeave={stopHold}
      onContextMenu={(e) => e.preventDefault()}
      className={`touch-none select-none cursor-pointer transition-colors ${className}`}
    >
      {children}
    </button>
  );
};

export const BuilderOverlay: React.FC<BuilderOverlayProps> = ({
  selectedBlockType,
  stageConfig,
  ledConfig,
  trussConfig,
  workLightEnabled,
  smartSnapEnabled,
  masterPower,
  ledMediaState,
  buildRotY,
  buildPitchFlip,
  eraserMode,
  selectMode,
  selectedCount,
  blockCount,
  crowdCount,
  canUndo,
  canRedo,
  statusMessage,
  onSelectBlockType,
  onChangeStageConfig,
  onChangeLedConfig,
  onChangeTrussConfig,
  onToggleWorkLight,
  onToggleSmartSnap,
  onUploadLedMedia,
  onClearLedMedia,
  onRotate45,
  onCyclePitchFlip,
  onFillArenaCrowd,
  onClearCrowd,
  onUndo,
  onRedo,
  onToggleEraser,
  onToggleSelectMode,
  onSelectAll,
  onDeselectAll,
  onNudgeGroup,
  onRotateGroup90,
  onDuplicateGroup,
  onDeleteSelected,
  onClearAll,
  onSaveStage,
  onLoadStage,
  onOpenStageSets,
  floorPreset = 'arena_marley',
  builderFloorMode = 'cad_grid',
  skyMood = 'night',
  laserOcclusion = true,
  hudHidden = false,
  onToggleBuilderFloorMode,
  onChangeFloorPreset,
  onChangeSkyMood,
  onToggleLaserOcclusion,
  onToggleHudHidden,
  onFireFireworks,
  venueSurrounding = 'none',
  timeOfDay = 1,
  autoSunsetCycle = false,
  wristbandMode = 'off',
  goboPattern = 'none',
  waterfallPyroActive = false,
  arenaBalloonsActive = false,
  kineticWaveActive = false,
  projectionMapping = false,
  multiCamAuto = false,
  fpvDroneCam = false,
  spatialAudioEnabled = false,
  shareCopied = false,
  onPatchAtmosphere,
  onTriggerStreamers,
  onShareStageLink,
  cameraBarNode,
  mirrorBuild = false,
  onToggleMirrorBuild,
  gizmoEnabled = true,
  onToggleGizmo,
  layerVisibility,
  layerLocks,
  layerCounts,
  onToggleLayerVisible,
  onToggleLayerLock,
  onShowAllLayers,
  customGlbAssets = [],
  activeGlbId = null,
  onImportGlb,
  onSelectGlbForPlace,
  customLogoName = null,
  onImportLogo,
  onClearLogo,
  catalogFocusRequest = null,
}) => {
  const { t } = useI18n();
  const [activeCategory, setActiveCategory] = useState<'All' | BuilderCategory>('All');
  const [activeSubGroup, setActiveSubGroup] = useState<string>('All');
  const [quickFilter, setQuickFilter] = useState<CatalogQuickFilter>('all');
  const [recentGearTypes, setRecentGearTypes] = useState<BlockType[]>(() =>
    loadRecentGearTypes()
  );
  const [libraryExpanded, setLibraryExpanded] = useState<boolean>(false);
  const [venuePopoverOpen, setVenuePopoverOpen] = useState<boolean>(false);
  const [layersPopoverOpen, setLayersPopoverOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const activeFloorMeta = getArenaFloorPreset(floorPreset);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const deg = Math.round(((buildRotY * 180) / Math.PI) % 360);
  const pitchMeta = getPitchFlipAngles(buildPitchFlip);

  useEffect(() => {
    if (!catalogFocusRequest) return;
    setActiveCategory(catalogFocusRequest.category);
    setActiveSubGroup(catalogFocusRequest.subGroup ?? 'All');
    setQuickFilter('all');
    if (catalogFocusRequest.searchQuery !== undefined) {
      setSearchQuery(catalogFocusRequest.searchQuery);
    } else {
      setSearchQuery('');
    }
    if (catalogFocusRequest.openLibrary) {
      setLibraryExpanded(true);
    }
  }, [catalogFocusRequest]);

  useEffect(() => {
    const onSlashFocus = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', onSlashFocus);
    return () => window.removeEventListener('keydown', onSlashFocus);
  }, []);

  const handleChooseCatalogPiece = (type: BlockType) => {
    if (isTrussType(type)) {
      onChangeTrussConfig({ subType: type });
    }
    onSelectBlockType(type);
    setRecentGearTypes((prev) => {
      const next = pushRecentGearType(prev, type);
      saveRecentGearTypes(next);
      return next;
    });
  };

  const handleResetCatalogFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setActiveSubGroup('All');
    setQuickFilter('all');
  };

  const categoryLabels: Record<'All' | BuilderCategory, string> = {
    All: t.catAll,
    'Stage & LED': t.catStageLed,
    Rigging: t.catRigging,
    'Pro Audio': t.catProAudio,
    'Pro Lasers': t.catProLasers,
    'Lighting & FX': t.catLightingFx,
    'Control Hubs': t.catControlHubs,
    'Crowd & Barriers': t.catCrowdBarriers,
  };

  const categoryCounts = React.useMemo(() => computeCategoryCounts(CATALOG_ITEMS), []);

  const subGroupsForCategory = React.useMemo(() => {
    if (activeCategory === 'All') return [];
    const seen = new Set<string>();
    for (const item of CATALOG_ITEMS) {
      if (item.category === activeCategory && item.subGroup) {
        seen.add(item.subGroup);
      }
    }
    return seen.size > 0 ? ['All', ...Array.from(seen)] : [];
  }, [activeCategory]);

  const visibleItems = React.useMemo(
    () =>
      filterCatalogItems({
        activeCategory,
        activeSubGroup,
        searchQuery,
        quickFilter,
        recentTypes: recentGearTypes,
      }),
    [activeCategory, activeSubGroup, searchQuery, quickFilter, recentGearTypes]
  );

  const crowdBarrierItems = CATALOG_ITEMS.filter(
    (item) => item.category === 'Crowd & Barriers'
  );

  const showCrowdSub =
    activeCategory === 'Crowd & Barriers' || isCrowdOrBarrierType(selectedBlockType);
  const showTrussSub =
    isTrussType(selectedBlockType) && activeCategory !== 'Crowd & Barriers';
  const showStageSub =
    selectedBlockType === 'stage_block' && activeCategory !== 'Crowd & Barriers';
  const showLedSub =
    isAnyLedWallType(selectedBlockType) && activeCategory !== 'Crowd & Barriers';

  const showLeftRail =
    !eraserMode &&
    !selectMode &&
    (showTrussSub || showStageSub || showLedSub || showCrowdSub);

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadLedMedia(file);
    e.target.value = '';
  };

  if (hudHidden) {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 p-2 safe-area-x flex items-start gap-1.5">
        <button
          type="button"
          onClick={onToggleHudHidden}
          aria-label="Show Builder HUD (H)"
          title="Restore Builder HUD (shortcut: H)"
          className="pointer-events-auto flex items-center gap-1.5 px-2.5 h-8 rounded-md bg-[#080c14]/92 hover:bg-cyan-500/25 border border-cyan-400/50 text-[11px] font-display font-bold text-cyan-100 cursor-pointer shadow-xl"
        >
          <Eye className="w-3.5 h-3.5 text-cyan-300" />
          <span>Show HUD (H)</span>
        </button>
        {masterPower && onFireFireworks && (
          <button
            type="button"
            onClick={onFireFireworks}
            aria-label="Fire Aerial Fireworks (F)"
            title="Launch Aerial Fireworks Volley (shortcut: F)"
            className="pointer-events-auto flex items-center gap-1.5 px-2.5 h-8 rounded-md bg-[#1a1026]/92 hover:bg-fuchsia-500/30 border border-fuchsia-400/55 text-[11px] font-display font-bold text-fuchsia-100 cursor-pointer shadow-xl"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Fireworks (F)</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <input
        ref={mediaInputRef}
        type="file"
        accept={LED_MEDIA_FILE_ACCEPT}
        onChange={handleMediaChange}
        className="hidden"
      />

      {/* Responsive Full-Viewport Builder HUD Shell (Flexbox bounded inside <main>, zero page scroll) */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-1.5 sm:p-2 gap-1 overflow-hidden safe-area-x">
        {/* TOP SECTION: Scrollable Builder Action Bar + Camera Bar + Status Pill */}
        <div className="flex flex-col gap-1 min-w-0 shrink-0">
          <div className="flex flex-col 2xl:flex-row 2xl:items-center 2xl:justify-between gap-1 min-w-0">
            <div
              aria-label="Builder Action Bar"
              className="pointer-events-auto flex flex-nowrap items-center gap-0.5 p-0.5 rounded-lg bg-[#090c12]/95 border border-white/15 shadow-xl max-w-full min-w-0 overflow-x-auto whitespace-nowrap no-scrollbar h-8 self-start"
            >
              <button
                type="button"
                onClick={onOpenStageSets}
                className="flex items-center gap-1 px-1.5 h-7 rounded-md bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-[11px] font-bold text-cyan-100 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                title="Load 4 Pro Pre-Built Concert Stage Templates or Empty Arena"
              >
                <Landmark className="w-3 h-3 text-cyan-300 shrink-0" />
                <span>{t.stageSetsBtn}</span>
              </button>

              <button
                type="button"
                onClick={onRotate45}
                className="flex items-center gap-1 px-1.5 h-7 rounded-md bg-white/8 hover:bg-cyan-500/25 border border-white/10 text-[11px] font-semibold text-slate-100 cursor-pointer whitespace-nowrap shrink-0"
                title="Rotate placement horizontally in 45° steps (0°, 45°, 90°, 135°, 180°...)"
              >
                <RotateCw className="w-3 h-3 text-cyan-400 shrink-0" />
                <span>{t.yawBtn}</span>
                <span className="font-mono-tabular text-cyan-300">{deg}°</span>
              </button>

              <button
                type="button"
                onClick={onCyclePitchFlip}
                className={`flex items-center gap-1 px-1.5 h-7 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  buildPitchFlip !== 'upright'
                    ? 'bg-fuchsia-500/25 border-fuchsia-400/60 text-fuchsia-100'
                    : 'bg-white/8 hover:bg-fuchsia-500/20 border-white/10 text-slate-100'
                }`}
                title={pitchMeta.title}
              >
                <ArrowUpDown className="w-3 h-3 text-fuchsia-300 shrink-0" />
                <span>{t.pitchFlipBtn}</span>
                <span className="font-mono-tabular text-fuchsia-200">{pitchMeta.shortLabel}</span>
              </button>

              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                aria-label={t.undoBtn}
                className="flex items-center gap-1 px-1.5 h-7 rounded-md bg-white/8 hover:bg-white/18 disabled:opacity-40 border border-white/10 text-[11px] font-semibold text-slate-100 cursor-pointer whitespace-nowrap shrink-0"
                title={`${t.undoBtn} (Ctrl+Z)`}
              >
                <Undo2 className="w-3 h-3 text-sky-300 shrink-0" />
                <span className="hidden 2xl:inline">{t.undoBtn}</span>
              </button>

              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                aria-label={t.redoBtn}
                className="flex items-center gap-1 px-1.5 h-7 rounded-md bg-white/8 hover:bg-white/18 disabled:opacity-40 border border-white/10 text-[11px] font-semibold text-slate-100 cursor-pointer whitespace-nowrap shrink-0"
                title={`${t.redoBtn} (Ctrl+Y)`}
              >
                <Redo2 className="w-3 h-3 text-sky-300 shrink-0" />
                <span className="hidden 2xl:inline">{t.redoBtn}</span>
              </button>

              <button
                type="button"
                onClick={onToggleEraser}
                className={`flex items-center gap-1 px-1.5 h-7 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  eraserMode
                    ? 'bg-rose-600/90 border-rose-400 text-white'
                    : 'bg-white/8 border-white/10 text-slate-200 hover:bg-rose-500/20'
                }`}
                title={t.eraseBtn}
              >
                <Eraser className="w-3 h-3 shrink-0" />
                <span>{t.eraseBtn}</span>
              </button>

              <button
                type="button"
                onClick={onToggleSelectMode}
                className={`flex items-center gap-1 px-1.5 h-7 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  selectMode
                    ? 'bg-cyan-500/90 border-cyan-300 text-slate-950 shadow-sm'
                    : 'bg-white/8 border-white/10 text-slate-200 hover:bg-cyan-500/20'
                }`}
                title={t.selectBtn}
              >
                <CheckSquare className="w-3 h-3 shrink-0" />
                <span>{t.selectBtn}</span>
              </button>

              <button
                type="button"
                onClick={onClearAll}
                disabled={blockCount === 0}
                aria-label={t.clearBtn}
                className="flex items-center gap-1 px-1.5 h-7 rounded-md bg-white/8 hover:bg-rose-500/25 disabled:opacity-40 border border-white/10 text-[11px] font-medium text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
                title={t.clearBtn}
              >
                <Trash2 className="w-3 h-3 text-rose-400 shrink-0" />
                <span className="hidden 2xl:inline">{t.clearBtn}</span>
              </button>

              <div className="w-px h-4 bg-white/15 mx-0.5 shrink-0" />

              <button
                type="button"
                onClick={onSaveStage}
                aria-label={t.save}
                className="flex items-center gap-1 px-1.5 h-7 rounded-md bg-white/8 hover:bg-emerald-500/25 border border-white/10 text-[11px] font-medium text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
                title={t.save}
              >
                <Save className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="hidden 2xl:inline">{t.save}</span>
              </button>

              <button
                type="button"
                onClick={onLoadStage}
                aria-label={t.load}
                className="flex items-center gap-1 px-1.5 h-7 rounded-md bg-white/8 hover:bg-amber-500/25 border border-white/10 text-[11px] font-medium text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
                title={t.load}
              >
                <FolderOpen className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="hidden 2xl:inline">{t.load}</span>
              </button>

              <div className="w-px h-4 bg-white/15 mx-0.5 shrink-0" />

              <button
                type="button"
                onClick={onToggleWorkLight}
                aria-label={t.workLightBtn}
                className={`flex items-center gap-1 px-1.5 h-7 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  masterPower
                    ? 'bg-white/5 border-white/10 text-slate-400'
                    : workLightEnabled
                    ? 'bg-amber-400/20 border-amber-300/60 text-amber-200'
                    : 'bg-white/8 border-white/10 text-slate-300 hover:bg-white/15'
                }`}
                title={t.workLightBtn}
              >
                <Lightbulb
                  className={`w-3 h-3 shrink-0 ${
                    workLightEnabled && !masterPower ? 'text-amber-300' : 'text-slate-400'
                  }`}
                />
                <span className="hidden md:inline">{t.workLightBtn}</span>
              </button>

              <button
                type="button"
                onClick={onToggleSmartSnap}
                className={`flex items-center gap-1 px-1.5 h-7 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  smartSnapEnabled
                    ? 'bg-emerald-500/25 border-emerald-400/70 text-emerald-200'
                    : 'bg-white/8 border-white/10 text-slate-300 hover:bg-white/15'
                }`}
                title="Magnetic End-Point Snap"
              >
                <Magnet
                  className={`w-3 h-3 shrink-0 ${
                    smartSnapEnabled ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                />
                <span>{smartSnapEnabled ? t.snapOn : t.snapOff}</span>
              </button>

              {onToggleMirrorBuild && (
                <button
                  type="button"
                  onClick={onToggleMirrorBuild}
                  aria-pressed={mirrorBuild}
                  title="Mirror Build L↔R Symmetry (shortcut: M)"
                  className={`flex items-center gap-1 px-1.5 h-7 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                    mirrorBuild
                      ? 'bg-cyan-500/25 border-cyan-400/75 text-cyan-100'
                      : 'bg-white/8 border-white/10 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  <FlipHorizontal2
                    className={`w-3 h-3 shrink-0 ${
                      mirrorBuild ? 'text-cyan-300' : 'text-slate-400'
                    }`}
                  />
                  <span className="hidden 2xl:inline">Mirror</span>
                </button>
              )}

              {layerVisibility &&
                layerLocks &&
                layerCounts &&
                onToggleLayerVisible &&
                onToggleLayerLock &&
                onShowAllLayers &&
                onToggleMirrorBuild &&
                onToggleGizmo &&
                onImportGlb &&
                onSelectGlbForPlace &&
                onImportLogo &&
                onClearLogo && (
                  <BuilderLayersPopover
                    open={layersPopoverOpen}
                    onToggleOpen={() => {
                      setLayersPopoverOpen((v) => {
                        const next = !v;
                        if (next) setVenuePopoverOpen(false);
                        return next;
                      });
                    }}
                    mirrorBuild={mirrorBuild}
                    onToggleMirrorBuild={onToggleMirrorBuild}
                    gizmoEnabled={gizmoEnabled}
                    onToggleGizmo={onToggleGizmo}
                    layerVisibility={layerVisibility}
                    layerLocks={layerLocks}
                    layerCounts={layerCounts}
                    onToggleLayerVisible={onToggleLayerVisible}
                    onToggleLayerLock={onToggleLayerLock}
                    onShowAllLayers={onShowAllLayers}
                    customGlbAssets={customGlbAssets}
                    activeGlbId={activeGlbId}
                    onImportGlb={onImportGlb}
                    onSelectGlbForPlace={onSelectGlbForPlace}
                    customLogoName={customLogoName}
                    onImportLogo={onImportLogo}
                    onClearLogo={onClearLogo}
                  />
                )}

              {onToggleBuilderFloorMode && (
                <button
                  type="button"
                  onClick={onToggleBuilderFloorMode}
                  aria-pressed={builderFloorMode === 'venue_floor'}
                  aria-label="Builder Floor Mode"
                  title="Toggle Studio Floor Mode — switch between crisp CAD Grid and textured Venue Floor surface"
                  className={`flex items-center gap-1 px-1.5 h-7 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                    builderFloorMode === 'venue_floor'
                      ? 'bg-amber-500/25 border-amber-400/75 text-amber-100'
                      : 'bg-white/8 border-white/12 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  <LayoutGrid className="w-3 h-3 shrink-0 text-amber-300" />
                  <span>{builderFloorMode === 'venue_floor' ? 'Floor On' : 'Floor'}</span>
                </button>
              )}

              {onChangeFloorPreset && (
                <button
                  type="button"
                  onClick={() =>
                    setVenuePopoverOpen((v) => {
                      const next = !v;
                      if (next) setLayersPopoverOpen(false);
                      return next;
                    })
                  }
                  aria-expanded={venuePopoverOpen}
                  aria-label="Arena Floor & Sky Picker"
                  title="Choose Arena Floor Surface (11) & Sky Mood (5)"
                  className={`flex items-center gap-1 px-1.5 h-7 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                    venuePopoverOpen
                      ? 'bg-cyan-500/25 border-cyan-400/75 text-cyan-100'
                      : 'bg-white/8 border-white/12 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-[3px] border border-white/35 shrink-0"
                    style={{ background: activeFloorMeta.swatch }}
                  />
                  <span className="hidden sm:inline">{activeFloorMeta.shortLabel}</span>
                  <span className="sm:hidden">Surface</span>
                </button>
              )}

              {onToggleLaserOcclusion && (
                <button
                  type="button"
                  onClick={onToggleLaserOcclusion}
                  aria-pressed={laserOcclusion}
                  aria-label="Laser Solid Stop Occlusion"
                  title="Real-time 3D Laser Occlusion — stops beams on solid walls, decks, scenic & floor with glowing hit-spots"
                  className={`flex items-center gap-1 px-1.5 h-7 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                    laserOcclusion
                      ? 'bg-emerald-500/20 border-emerald-400/65 text-emerald-200'
                      : 'bg-white/8 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <Shield
                    className={`w-3 h-3 shrink-0 ${
                      laserOcclusion ? 'text-emerald-300' : 'text-slate-400'
                    }`}
                  />
                  <span className="hidden 2xl:inline">Solid Stop</span>
                  <span className="hidden xl:inline 2xl:hidden">Solid</span>
                </button>
              )}

              {onToggleHudHidden && (
                <button
                  type="button"
                  onClick={onToggleHudHidden}
                  aria-label="Hide Builder HUD (H)"
                  title="Zen View — Hide Builder HUD (shortcut: H)"
                  className="flex items-center gap-1 px-1.5 h-7 rounded-md bg-white/8 hover:bg-white/15 border border-white/10 text-[11px] font-medium text-slate-300 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                >
                  <EyeOff className="w-3 h-3 shrink-0" />
                </button>
              )}
            </div>

            {cameraBarNode && (
              <div className="pointer-events-auto max-w-full min-w-0 shrink-0 self-start md:self-end 2xl:self-auto">
                {cameraBarNode}
              </div>
            )}
          </div>

          {/* Arena Floor (10 Realistic Surfaces) & Sky Atmosphere (5 Moods) Popover */}
          {venuePopoverOpen && onChangeFloorPreset && (
            <div
              role="dialog"
              aria-label="Arena Floor and Sky Selector"
              className="pointer-events-auto w-full max-w-[590px] max-h-[60dvh] overflow-y-auto console-scroll bg-[#080c14]/96 border border-cyan-400/45 rounded-xl p-3 shadow-2xl flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-cyan-300" />
                  <span className="font-display text-xs font-bold tracking-wider uppercase text-white">
                    Venue Floor &amp; Sky Atmosphere
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setVenuePopoverOpen(false)}
                  aria-label="Close Venue Selector"
                  className="p-1 rounded bg-white/8 hover:bg-white/18 text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {onToggleBuilderFloorMode && (
                <div className="flex items-center gap-1.5 bg-[#0e1420] border border-white/10 rounded-lg p-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (builderFloorMode !== 'cad_grid') onToggleBuilderFloorMode();
                    }}
                    aria-pressed={builderFloorMode === 'cad_grid'}
                    className={`flex-1 py-1 px-2 rounded-md text-[10.5px] font-display font-bold cursor-pointer transition-colors ${
                      builderFloorMode === 'cad_grid'
                        ? 'bg-cyan-500/25 border border-cyan-400/70 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    CAD Studio Grid
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (builderFloorMode !== 'venue_floor') onToggleBuilderFloorMode();
                    }}
                    aria-pressed={builderFloorMode === 'venue_floor'}
                    className={`flex-1 py-1 px-2 rounded-md text-[10.5px] font-display font-bold cursor-pointer transition-colors ${
                      builderFloorMode === 'venue_floor'
                        ? 'bg-amber-500/25 border border-amber-400/75 text-amber-100'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Textured Floor Mode
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-6 gap-1.5">
                {ARENA_FLOOR_PRESETS.map((preset) => {
                  const active = preset.id === floorPreset;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onChangeFloorPreset(preset.id)}
                      aria-pressed={active}
                      title={preset.description}
                      className={`p-1.5 rounded-lg border text-left cursor-pointer transition-colors flex flex-col gap-1 ${
                        active
                          ? 'bg-cyan-500/20 border-cyan-400 text-white'
                          : 'bg-[#0e1420] border-white/12 text-slate-300 hover:border-white/30'
                      }`}
                    >
                      <span
                        className="w-full h-5 rounded border border-white/20 block"
                        style={{ background: preset.swatch }}
                      />
                      <span className="text-[10px] font-display font-bold leading-tight truncate">
                        {preset.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {onChangeSkyMood && (
                <div className="flex flex-col gap-1.5 pt-1.5 border-t border-white/10">
                  <span className="text-[9.5px] font-display font-bold uppercase tracking-wider text-slate-400">
                    Sky Atmosphere
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {ARENA_SKY_MOODS.map((mood) => {
                      const active = mood.id === skyMood;
                      return (
                        <button
                          key={mood.id}
                          type="button"
                          onClick={() => onChangeSkyMood(mood.id)}
                          aria-pressed={active}
                          className={`px-2.5 py-1.5 rounded-lg border cursor-pointer flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                            active
                              ? 'bg-violet-500/25 border-violet-400 text-white'
                              : 'bg-[#0e1420] border-white/12 text-slate-300 hover:border-white/30'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-sm border border-white/30 shrink-0"
                            style={{ background: mood.swatch }}
                          />
                          <span className="text-[9.5px] font-semibold truncate">{mood.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {onPatchAtmosphere && (
                <>
                  {/* Surrounding Venue Shells */}
                  <div className="flex flex-col gap-1.5 pt-1.5 border-t border-white/10">
                    <span className="text-[9.5px] font-display font-bold uppercase tracking-wider text-slate-400">
                      Venue Surroundings
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {VENUE_SURROUNDINGS.map((v) => {
                        const active = v.id === venueSurrounding;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => onPatchAtmosphere({ venueSurrounding: v.id })}
                            aria-pressed={active}
                            className={`px-2.5 py-1 rounded-lg border text-[10px] font-display font-bold cursor-pointer whitespace-nowrap transition-colors ${
                              active
                                ? 'bg-cyan-500/25 border-cyan-400 text-white'
                                : 'bg-[#0e1420] border-white/12 text-slate-300 hover:border-white/30'
                            }`}
                          >
                            {v.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dynamic Day -> Sunset -> Night Cycle */}
                  <div className="flex flex-col gap-1.5 pt-1.5 border-t border-white/10">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9.5px] font-display font-bold uppercase tracking-wider text-slate-400">
                        Day / Sunset / Night Cycle
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-[10px] text-amber-300">
                          {autoSunsetCycle
                            ? 'AUTO'
                            : timeOfDay < 0.25
                              ? 'Day'
                              : timeOfDay < 0.58
                                ? 'Golden Hour'
                                : timeOfDay < 0.85
                                  ? 'Dusk'
                                  : 'Night'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onPatchAtmosphere({ autoSunsetCycle: !autoSunsetCycle })}
                          aria-pressed={autoSunsetCycle}
                          className={`px-2 py-0.5 rounded border text-[9.5px] font-display font-bold cursor-pointer whitespace-nowrap transition-colors ${
                            autoSunsetCycle
                              ? 'bg-amber-400 border-amber-200 text-slate-950'
                              : 'bg-[#0e1420] border-white/15 text-slate-300 hover:text-white'
                          }`}
                        >
                          Auto Sunset
                        </button>
                      </div>
                    </div>
                    <input
                      type="range"
                      aria-label="Time of Day Sunset Cycle"
                      min={0}
                      max={1}
                      step={0.02}
                      value={timeOfDay}
                      onChange={(e) =>
                        onPatchAtmosphere({
                          timeOfDay: Number(e.target.value),
                          autoSunsetCycle: false,
                        })
                      }
                      className="w-full h-1.5 accent-amber-400 cursor-pointer"
                    />
                  </div>

                  {/* Stadium LED Wristbands & Gobo Floor Projections */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1.5 border-t border-white/10">
                    <div className="flex flex-col gap-1">
                      <span className="text-[9.5px] font-display font-bold uppercase tracking-wider text-slate-400">
                        LED Wristbands (1,200)
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {WRISTBAND_MODES.map((m) => {
                          const active = m.id === wristbandMode;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => onPatchAtmosphere({ wristbandMode: m.id })}
                              aria-pressed={active}
                              className={`px-2 py-1 rounded border text-[9.5px] font-display font-bold cursor-pointer whitespace-nowrap transition-colors ${
                                active
                                  ? 'bg-pink-500/25 border-pink-400 text-white'
                                  : 'bg-[#0e1420] border-white/12 text-slate-300 hover:border-white/30'
                              }`}
                            >
                              {m.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="text-[9.5px] font-display font-bold uppercase tracking-wider text-slate-400">
                        Floor Gobo Projection
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {GOBO_PATTERNS.map((g) => {
                          const active = g.id === goboPattern;
                          return (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => onPatchAtmosphere({ goboPattern: g.id })}
                              aria-pressed={active}
                              className={`px-2 py-1 rounded border text-[9.5px] font-display font-bold cursor-pointer whitespace-nowrap transition-colors ${
                                active
                                  ? 'bg-emerald-500/25 border-emerald-400 text-white'
                                  : 'bg-[#0e1420] border-white/12 text-slate-300 hover:border-white/30'
                              }`}
                            >
                              {g.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Special Arena FX, Kinetic Automation, Multi-Cam & Share Link */}
                  <div className="flex flex-col gap-1.5 pt-1.5 border-t border-white/10">
                    <span className="text-[9.5px] font-display font-bold uppercase tracking-wider text-slate-400">
                      Show FX &amp; Broadcast Tools
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        aria-pressed={waterfallPyroActive}
                        onClick={() => onPatchAtmosphere({ waterfallPyroActive: !waterfallPyroActive })}
                        className={`px-2.5 py-1 rounded-lg border text-[10px] font-display font-bold cursor-pointer whitespace-nowrap ${
                          waterfallPyroActive
                            ? 'bg-amber-500 border-amber-200 text-slate-950'
                            : 'bg-[#0e1420] border-white/12 text-slate-200 hover:border-amber-300/60'
                        }`}
                      >
                        Waterfall Pyro
                      </button>
                      {onTriggerStreamers && (
                        <button
                          type="button"
                          onClick={onTriggerStreamers}
                          className="px-2.5 py-1 rounded-lg border bg-[#19152a] border-fuchsia-400/45 text-fuchsia-200 hover:bg-fuchsia-500/25 text-[10px] font-display font-bold cursor-pointer whitespace-nowrap"
                        >
                          Launch Streamers
                        </button>
                      )}
                      <button
                        type="button"
                        aria-pressed={arenaBalloonsActive}
                        onClick={() => onPatchAtmosphere({ arenaBalloonsActive: !arenaBalloonsActive })}
                        className={`px-2.5 py-1 rounded-lg border text-[10px] font-display font-bold cursor-pointer whitespace-nowrap ${
                          arenaBalloonsActive
                            ? 'bg-sky-400 border-sky-200 text-slate-950'
                            : 'bg-[#0e1420] border-white/12 text-slate-200 hover:border-sky-300/60'
                        }`}
                      >
                        Arena Balloons
                      </button>
                      <button
                        type="button"
                        aria-pressed={kineticWaveActive}
                        onClick={() => onPatchAtmosphere({ kineticWaveActive: !kineticWaveActive })}
                        className={`px-2.5 py-1 rounded-lg border text-[10px] font-display font-bold cursor-pointer whitespace-nowrap ${
                          kineticWaveActive
                            ? 'bg-cyan-400 border-cyan-200 text-slate-950'
                            : 'bg-[#0e1420] border-white/12 text-slate-200 hover:border-cyan-300/60'
                        }`}
                      >
                        Kinetic Wave
                      </button>
                      <button
                        type="button"
                        aria-pressed={projectionMapping}
                        onClick={() => onPatchAtmosphere({ projectionMapping: !projectionMapping })}
                        className={`px-2.5 py-1 rounded-lg border text-[10px] font-display font-bold cursor-pointer whitespace-nowrap ${
                          projectionMapping
                            ? 'bg-violet-400 border-violet-200 text-slate-950'
                            : 'bg-[#0e1420] border-white/12 text-slate-200 hover:border-violet-300/60'
                        }`}
                      >
                        3D Mapping
                      </button>
                      <button
                        type="button"
                        aria-pressed={multiCamAuto}
                        onClick={() =>
                          onPatchAtmosphere({
                            multiCamAuto: !multiCamAuto,
                            fpvDroneCam: false,
                          })
                        }
                        className={`px-2.5 py-1 rounded-lg border text-[10px] font-display font-bold cursor-pointer whitespace-nowrap ${
                          multiCamAuto
                            ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                            : 'bg-[#0e1420] border-white/12 text-slate-200 hover:border-emerald-300/60'
                        }`}
                      >
                        Multi-Cam Auto
                      </button>
                      <button
                        type="button"
                        aria-pressed={fpvDroneCam}
                        onClick={() =>
                          onPatchAtmosphere({
                            fpvDroneCam: !fpvDroneCam,
                            multiCamAuto: false,
                            cinemaOrbit: false,
                          })
                        }
                        className={`px-2.5 py-1 rounded-lg border text-[10px] font-display font-bold cursor-pointer whitespace-nowrap ${
                          fpvDroneCam
                            ? 'bg-rose-400 border-rose-200 text-slate-950'
                            : 'bg-[#0e1420] border-white/12 text-slate-200 hover:border-rose-300/60'
                        }`}
                      >
                        FPV Drone
                      </button>
                      <button
                        type="button"
                        aria-pressed={spatialAudioEnabled}
                        onClick={() => onPatchAtmosphere({ spatialAudioEnabled: !spatialAudioEnabled })}
                        className={`px-2.5 py-1 rounded-lg border text-[10px] font-display font-bold cursor-pointer whitespace-nowrap ${
                          spatialAudioEnabled
                            ? 'bg-teal-400 border-teal-200 text-slate-950'
                            : 'bg-[#0e1420] border-white/12 text-slate-200 hover:border-teal-300/60'
                        }`}
                      >
                        3D Audio
                      </button>
                      {onShareStageLink && (
                        <button
                          type="button"
                          onClick={onShareStageLink}
                          className="px-2.5 py-1 rounded-lg border bg-white/10 hover:bg-white/20 border-white/25 text-white text-[10px] font-display font-bold cursor-pointer whitespace-nowrap"
                        >
                          {shareCopied ? 'Link Copied!' : 'Share Stage Link'}
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Slim Floating Status & Select Helper Strip (in normal flow, zero overlap) */}
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {selectMode && (
              <div className="pointer-events-auto flex items-center gap-1 p-0.5 rounded-md bg-[#080c14]/92 border border-cyan-400/35 shadow-xl">
                <button
                  type="button"
                  onClick={onSelectAll}
                  disabled={blockCount === 0}
                  className="px-2 py-0.5 rounded bg-cyan-500/25 hover:bg-cyan-500/40 disabled:opacity-35 border border-cyan-300/40 text-[10px] font-semibold text-cyan-100 cursor-pointer whitespace-nowrap"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={onDeselectAll}
                  disabled={selectedCount === 0}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 disabled:opacity-35 border border-white/15 text-[10px] font-semibold text-slate-200 cursor-pointer whitespace-nowrap"
                >
                  Deselect
                </button>
              </div>
            )}

            <div className="px-2 py-0.5 rounded-md bg-[#080c14]/88 border border-white/12 text-[10px] text-slate-300 font-mono-tabular whitespace-nowrap">
              {statusMessage
                ? statusMessage
                : eraserMode
                ? t.eraseBtn
                : selectMode
                ? `${selectedCount} · ${t.selectBtn}`
                : `${blockCount} ${t.items} · ${t.tapToPlace}`}
            </div>

            {masterPower && onFireFireworks && (
              <button
                type="button"
                onClick={onFireFireworks}
                aria-label="Fire Aerial Fireworks (F)"
                title="Launch Aerial Fireworks Volley from placed Mortar Racks & Mine Pods (shortcut: F)"
                className="pointer-events-auto flex items-center gap-1 px-2 py-0.5 rounded-md bg-fuchsia-600/25 hover:bg-fuchsia-500/40 border border-fuchsia-400/55 text-[10px] font-display font-bold text-fuchsia-100 cursor-pointer whitespace-nowrap transition-colors"
              >
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Fireworks</span>
              </button>
            )}
          </div>
        </div>

        {/* MIDDLE SECTION: Compact Left Rail + Unobstructed 3D Canvas Center + Optional Right Move Pad */}
        <div className="flex-1 min-h-0 flex items-center justify-between gap-1.5 overflow-hidden">
          {showLeftRail ? (
            <aside
              aria-label="Fixture Sub-Options"
              className={`pointer-events-auto ${showTrussSub ? 'w-14 sm:w-28' : 'w-12 sm:w-16'} max-h-full overflow-y-auto bg-black/75 border border-white/15 rounded-xl p-1 flex flex-col items-stretch gap-0.5 shadow-2xl no-scrollbar shrink-0`}
            >
          {/* Truss Sub-Options */}
          {showTrussSub && (
            <>
              <div className="text-[9px] font-bold tracking-wider uppercase text-cyan-300/90 text-center py-0.5">
                Truss ({TRUSS_SUBMENU_ITEMS.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-0.5">
                {TRUSS_SUBMENU_ITEMS.map((opt) => {
                  const active = selectedBlockType === opt.type;
                  return (
                    <button
                      key={opt.type}
                      type="button"
                      onClick={() => {
                        onChangeTrussConfig({ subType: opt.type });
                        onSelectBlockType(opt.type);
                      }}
                      title={opt.description}
                      className={`flex flex-col items-center justify-center gap-0.5 py-1 px-0.5 rounded-lg border text-center cursor-pointer transition-colors ${
                        active
                          ? 'bg-cyan-500/30 border-cyan-300 text-white'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/12 hover:text-white'
                      }`}
                    >
                      {getBlockIcon(opt.type)}
                      <span className="text-[7.5px] font-semibold leading-tight truncate max-w-full">
                        {TRUSS_SHORT_LABELS[opt.type] ?? opt.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedBlockType === 'truss_horizontal' && (
                <>
                  <div className="h-px bg-white/15 my-0.5" />
                  <div className="text-[8px] font-bold uppercase text-slate-400 text-center">
                    Span
                  </div>
                  <div className="grid grid-cols-3 gap-0.5">
                    {TRUSS_SPAN_LENGTHS.map((len) => (
                      <button
                        key={len}
                        type="button"
                        onClick={() => onChangeTrussConfig({ spanLength: len })}
                        className={`py-1 rounded text-[9px] font-mono-tabular font-bold border cursor-pointer ${
                          trussConfig.spanLength === len
                            ? 'bg-amber-400 border-amber-200 text-slate-950'
                            : 'bg-white/6 border-white/10 text-slate-200 hover:bg-white/12'
                        }`}
                      >
                        {len}x
                      </button>
                    ))}
                  </div>
                </>
              )}

              {(selectedBlockType === 'truss_gable' || selectedBlockType === 'truss_pyramid_roof') && (
                <>
                  <div className="h-px bg-white/15 my-0.5" />
                  <button
                    type="button"
                    onClick={() => onChangeTrussConfig({ whiteCanopy: !trussConfig.whiteCanopy })}
                    className={`py-1.5 px-1 rounded-lg text-[9px] font-bold border cursor-pointer text-center leading-tight ${
                      trussConfig.whiteCanopy
                        ? 'bg-slate-100 border-white text-slate-950'
                        : 'bg-white/6 border-white/15 text-slate-300 hover:bg-white/12'
                    }`}
                  >
                    Canopy
                    <br />
                    {trussConfig.whiteCanopy ? 'ON' : 'OFF'}
                  </button>
                </>
              )}
            </>
          )}

          {/* Stage Block Shapes & Scales */}
          {showStageSub && (
            <>
              <div className="text-[8.5px] sm:text-[9px] font-bold tracking-wider uppercase text-cyan-300/90 text-center py-0.5">
                Shape
              </div>
              {STAGE_SHAPES.map((s) => {
                const active = stageConfig.shape === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onChangeStageConfig({ shape: s.id })}
                    className={`flex flex-col items-center justify-center gap-0.5 py-1 sm:py-1.5 px-0.5 sm:px-1 rounded-lg border cursor-pointer transition-colors ${
                      active
                        ? 'bg-cyan-500 border-cyan-300 text-slate-950 font-bold'
                        : 'bg-white/6 border-white/10 text-slate-200 hover:bg-white/12'
                    }`}
                  >
                    {getStageShapeIcon(s.id)}
                    <span className="text-[8px] sm:text-[9px] leading-tight">{s.label}</span>
                  </button>
                );
              })}

              <div className="h-px bg-white/15 my-0.5" />
              <div className="text-[7.5px] sm:text-[8px] font-bold uppercase text-slate-400 text-center">
                Width
              </div>
              <div className="grid grid-cols-3 gap-0.5">
                {WIDTH_SCALES.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => onChangeStageConfig({ scaleW: w })}
                    className={`py-0.5 sm:py-1 rounded text-[7.5px] sm:text-[9px] font-mono-tabular font-bold border cursor-pointer leading-none ${
                      stageConfig.scaleW === w
                        ? 'bg-amber-400 border-amber-200 text-slate-950'
                        : 'bg-white/6 border-white/10 text-slate-200'
                    }`}
                  >
                    {w}x
                  </button>
                ))}
              </div>

              <div className="text-[7.5px] sm:text-[8px] font-bold uppercase text-slate-400 text-center mt-0.5">
                Height
              </div>
              <div className="grid grid-cols-3 gap-0.5">
                {HEIGHT_SCALES.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => onChangeStageConfig({ scaleH: h })}
                    className={`py-0.5 sm:py-1 rounded text-[7.5px] sm:text-[9px] font-mono-tabular font-bold border cursor-pointer leading-none ${
                      stageConfig.scaleH === h
                        ? 'bg-amber-400 border-amber-200 text-slate-950'
                        : 'bg-white/6 border-white/10 text-slate-200'
                    }`}
                  >
                    {h === 0.5 ? '.5' : `${h}x`}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* LED Wall Compact Size & Unlimited Media Controls */}
          {showLedSub && (
            <>
              <div className="text-[9px] font-bold tracking-wider uppercase text-indigo-300 text-center py-0.5">
                LED
              </div>
              {selectedBlockType === 'led_wall' && (
                <>
                  <div className="text-[9px] font-mono-tabular text-center text-slate-200 font-semibold">
                    W {ledConfig.width}m
                  </div>
                  <div className="grid grid-cols-2 gap-0.5">
                    <button
                      type="button"
                      onClick={() => onChangeLedConfig({ width: Math.max(1, ledConfig.width - 1) })}
                      className="py-1 rounded bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center cursor-pointer"
                      title="Decrease LED width"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeLedConfig({ width: Math.min(12, ledConfig.width + 1) })}
                      className="py-1 rounded bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center cursor-pointer"
                      title="Increase LED width"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="text-[9px] font-mono-tabular text-center text-slate-200 font-semibold mt-0.5">
                    H {ledConfig.height}m
                  </div>
                  <div className="grid grid-cols-2 gap-0.5">
                    <button
                      type="button"
                      onClick={() => onChangeLedConfig({ height: Math.max(1, ledConfig.height - 1) })}
                      className="py-1 rounded bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center cursor-pointer"
                      title="Decrease LED height"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeLedConfig({ height: Math.min(8, ledConfig.height + 1) })}
                      className="py-1 rounded bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center cursor-pointer"
                      title="Increase LED height"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="h-px bg-white/15 my-0.5" />
                </>
              )}

              <button
                type="button"
                onClick={() => mediaInputRef.current?.click()}
                disabled={Boolean(ledMediaState.loading)}
                className="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg bg-indigo-500/85 hover:bg-indigo-400 disabled:opacity-60 text-white text-[9px] font-semibold cursor-pointer"
                title="Upload LED video or image (any size)"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{ledMediaState.loading ? 'Load…' : 'Media'}</span>
              </button>

              {ledMediaState.kind !== 'none' && (
                <>
                  {Boolean(ledMediaState.sizeBytes) && (
                    <div
                      className="text-[7.5px] font-mono-tabular text-center text-emerald-300/90 truncate px-0.5"
                      title={ledMediaState.name}
                    >
                      {formatMediaFileSize(ledMediaState.sizeBytes)}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => onChangeLedConfig({ useMedia: !ledConfig.useMedia })}
                    className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg border text-[9px] font-semibold cursor-pointer ${
                      ledConfig.useMedia
                        ? 'bg-emerald-500/90 border-emerald-300 text-slate-950'
                        : 'bg-white/10 border-white/15 text-slate-200'
                    }`}
                  >
                    <Film className="w-3 h-3" />
                    <span>{ledConfig.useMedia ? 'Video' : 'Shader'}</span>
                  </button>
                  {onClearLedMedia && (
                    <button
                      type="button"
                      onClick={onClearLedMedia}
                      className="py-1 px-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/35 text-rose-200 text-[8px] font-semibold flex items-center justify-center gap-0.5 cursor-pointer"
                      title="Remove uploaded LED media"
                    >
                      <X className="w-2.5 h-2.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </>
              )}

              {ledMediaState.error && (
                <div
                  className="text-[7.5px] leading-tight text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded p-1 text-center break-words"
                  title={ledMediaState.error}
                >
                  {ledMediaState.error.slice(0, 42)}
                </div>
              )}
            </>
          )}

          {/* Crowd & Barriers Sub-Menu */}
          {showCrowdSub && (
            <>
              <div className="text-[9px] font-bold tracking-wider uppercase text-cyan-300/90 text-center py-0.5">
                Crowd
              </div>
              {crowdBarrierItems.map((opt) => {
                const active = selectedBlockType === opt.type;
                return (
                  <button
                    key={opt.type}
                    type="button"
                    onClick={() => onSelectBlockType(opt.type)}
                    title={opt.description}
                    className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg border text-center cursor-pointer transition-colors ${
                      active
                        ? 'bg-cyan-500/30 border-cyan-300 text-white'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/12 hover:text-white'
                    }`}
                  >
                    {getBlockIcon(opt.type)}
                    <span className="text-[9px] font-semibold leading-tight">
                      {opt.shortLabel}
                    </span>
                  </button>
                );
              })}

              {selectedBlockType === 'mojo_barrier' && (
                <>
                  <div className="h-px bg-white/15 my-0.5" />
                  <button
                    type="button"
                    onClick={onRotate45}
                    title="Rotate barrier 45° for angled front-of-stage lines & VIP pens"
                    className="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg bg-white/8 hover:bg-cyan-500/25 border border-white/15 text-slate-100 cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5 text-cyan-300" />
                    <span className="text-[9px] font-semibold leading-tight">+45° ({deg}°)</span>
                  </button>
                </>
              )}

              <div className="h-px bg-white/15 my-0.5" />
              <button
                type="button"
                onClick={onFillArenaCrowd}
                title="Populate the front arena floor with realistic crowd sections"
                className="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 border border-emerald-400/50 text-emerald-100 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                <span className="text-[9px] font-bold leading-tight text-center">
                  Fill Arena
                  <br />
                  Crowd
                </span>
              </button>

              <button
                type="button"
                onClick={onClearCrowd}
                disabled={crowdCount === 0}
                title="Remove all placed crowd sections"
                className="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 disabled:opacity-35 border border-rose-400/40 text-rose-100 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-300" />
                <span className="text-[9px] font-semibold leading-tight text-center">
                  Clear Crowd
                </span>
              </button>
            </>
          )}
            </aside>
          ) : (
            <div />
          )}

          {/* Floating 3D Directional Move Pad (Right Side, when >= 1 item selected) */}
          {selectedCount > 0 && (
            <aside
              aria-label="3D Group Move Pad"
              className="pointer-events-auto w-[144px] sm:w-[172px] max-h-full overflow-y-auto console-scroll bg-[#080c14]/92 border border-cyan-400/35 rounded-2xl p-1.5 sm:p-2 shadow-2xl flex flex-col gap-1 sm:gap-1.5 shrink-0"
            >
          <div className="flex items-center justify-between gap-1 px-0.5">
            <span className="text-[10px] font-bold tracking-wide uppercase text-cyan-300 font-mono-tabular">
              {selectedCount} Selected
            </span>
            <button
              type="button"
              onClick={onDeselectAll}
              title="Deselect all"
              className="p-1 rounded-md bg-white/8 hover:bg-white/20 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          {/* Horizontal / Depth (X & Z) D-Pad */}
          <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400 text-center">
            Move X / Z (0.5m)
          </div>
          <div className="grid grid-cols-3 gap-1">
            <div />
            <HoldNudgeBtn
              onStep={() => onNudgeGroup(0, 0, -0.5)}
              title="Move Forward (-Z)"
              className="flex flex-col items-center justify-center py-1.5 rounded-lg bg-white/10 hover:bg-cyan-500/30 active:bg-cyan-500/50 border border-white/15 text-slate-100"
            >
              <ArrowUp className="w-3.5 h-3.5 text-cyan-300" />
              <span className="text-[8px] font-semibold leading-none mt-0.5">Fwd</span>
            </HoldNudgeBtn>
            <div />

            <HoldNudgeBtn
              onStep={() => onNudgeGroup(-0.5, 0, 0)}
              title="Move Left (-X)"
              className="flex flex-col items-center justify-center py-1.5 rounded-lg bg-white/10 hover:bg-cyan-500/30 active:bg-cyan-500/50 border border-white/15 text-slate-100"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-cyan-300" />
              <span className="text-[8px] font-semibold leading-none mt-0.5">Left</span>
            </HoldNudgeBtn>
            <div className="flex items-center justify-center rounded-lg bg-white/5 border border-white/10 text-[9px] font-mono-tabular text-cyan-200">
              0.5
            </div>
            <HoldNudgeBtn
              onStep={() => onNudgeGroup(0.5, 0, 0)}
              title="Move Right (+X)"
              className="flex flex-col items-center justify-center py-1.5 rounded-lg bg-white/10 hover:bg-cyan-500/30 active:bg-cyan-500/50 border border-white/15 text-slate-100"
            >
              <ArrowRight className="w-3.5 h-3.5 text-cyan-300" />
              <span className="text-[8px] font-semibold leading-none mt-0.5">Right</span>
            </HoldNudgeBtn>

            <div />
            <HoldNudgeBtn
              onStep={() => onNudgeGroup(0, 0, 0.5)}
              title="Move Back (+Z)"
              className="flex flex-col items-center justify-center py-1.5 rounded-lg bg-white/10 hover:bg-cyan-500/30 active:bg-cyan-500/50 border border-white/15 text-slate-100"
            >
              <ArrowDown className="w-3.5 h-3.5 text-cyan-300" />
              <span className="text-[8px] font-semibold leading-none mt-0.5">Back</span>
            </HoldNudgeBtn>
            <div />
          </div>

          {/* Vertical Elevation (Y) */}
          <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400 text-center mt-0.5">
            Elevation (Y)
          </div>
          <div className="grid grid-cols-2 gap-1">
            <HoldNudgeBtn
              onStep={() => onNudgeGroup(0, 0.5, 0)}
              title="Raise Group (+Y)"
              className="flex items-center justify-center gap-1 py-1.5 px-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 active:bg-sky-500/55 border border-sky-300/35 text-[10px] font-semibold text-sky-100"
            >
              <ChevronUp className="w-3.5 h-3.5 text-sky-300" />
              <span>Up</span>
            </HoldNudgeBtn>
            <HoldNudgeBtn
              onStep={() => onNudgeGroup(0, -0.5, 0)}
              title="Lower Group (-Y)"
              className="flex items-center justify-center gap-1 py-1.5 px-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 active:bg-sky-500/55 border border-sky-300/35 text-[10px] font-semibold text-sky-100"
            >
              <ChevronDown className="w-3.5 h-3.5 text-sky-300" />
              <span>Down</span>
            </HoldNudgeBtn>
          </div>

          <div className="h-px bg-white/15 my-0.5" />

          {/* Group Actions */}
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={onRotateGroup90}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-white/10 hover:bg-cyan-500/25 border border-white/15 text-[10px] font-semibold text-slate-100 cursor-pointer"
            >
              <RotateCw className="w-3 h-3 text-cyan-300" />
              <span>Rotate Group 90°</span>
            </button>
            <button
              type="button"
              onClick={onDuplicateGroup}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-white/10 hover:bg-emerald-500/25 border border-white/15 text-[10px] font-semibold text-slate-100 cursor-pointer"
            >
              <Copy className="w-3 h-3 text-emerald-300" />
              <span>Duplicate Group</span>
            </button>
            <button
              type="button"
              onClick={onDeleteSelected}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-rose-500/25 hover:bg-rose-500/45 border border-rose-400/45 text-[10px] font-semibold text-rose-100 cursor-pointer"
            >
              <Trash2 className="w-3 h-3 text-rose-300" />
              <span>Delete Selected</span>
            </button>
          </div>
            </aside>
          )}
        </div>

        {/* BOTTOM SECTION: Instant Search + Quick Filters + Visual Equipment Grid Drawer + Slim Hotbar */}
        <div className="flex flex-col items-center gap-1 min-w-0 w-full max-w-[980px] mx-auto shrink-0 safe-area-bottom">
          {/* Expanded Categorized Gear Grid Drawer */}
          {libraryExpanded && (
            <div className="pointer-events-auto w-full max-h-[44dvh] sm:max-h-[46dvh] bg-[#080c14]/96 border border-cyan-400/35 rounded-xl p-2.5 shadow-2xl flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-display font-bold text-white truncate">
                    {searchQuery.trim()
                      ? `Search: "${searchQuery.trim()}"`
                      : quickFilter === 'essentials'
                      ? 'Stage Essentials'
                      : quickFilter === 'recent'
                      ? 'Recently Used Gear'
                      : `${categoryLabels[activeCategory]}${
                          activeSubGroup !== 'All' ? ` · ${activeSubGroup}` : ''
                        }`}
                  </span>
                  <span className="text-[11px] font-mono-tabular text-cyan-300 whitespace-nowrap">
                    {visibleItems.length} {visibleItems.length === 1 ? 'piece' : 'pieces'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setLibraryExpanded(false)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-slate-100 flex items-center gap-1 cursor-pointer min-h-[30px] whitespace-nowrap"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>{t.close}</span>
                </button>
              </div>

              {visibleItems.length === 0 ? (
                <div className="py-8 flex flex-col items-center justify-center gap-2 text-center">
                  <p className="text-xs text-slate-300">
                    No equipment matches your current search or filter.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetCatalogFilters}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold cursor-pointer"
                  >
                    Reset Search & Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-1.5 overflow-y-auto console-scroll pr-0.5">
                  {visibleItems.map((item) => {
                    const isSelected = !eraserMode && !selectMode && selectedBlockType === item.type;
                    const localizedShortLabel =
                      item.type === 'skull_monument'
                        ? t.scenicSkullLabel
                        : item.type === 'rex_skull'
                        ? t.scenicRexSkullLabel
                        : item.type === 'dino_horn_arch'
                        ? t.scenicHornArchLabel
                        : item.type === 'kaiju_monster'
                        ? t.scenicKaijuLabel
                        : item.type === 'circular_halo_360'
                        ? t.laserHalo360Label
                        : item.type === 'ceremonial_vase'
                        ? t.scenicVaseLabel
                        : item.type === 'kinetic_portal_gate'
                        ? t.scenicPortalLabel
                        : item.type === 'mech_guardian'
                        ? t.scenicTitanLabel
                        : item.type === 'plasma_orb_totem'
                        ? t.scenicTeslaLabel
                        : item.type === 'kinetic_truss_tri'
                        ? t.fxKineticTriLabel
                        : item.type === 'gyro_orb_mover'
                        ? t.fxGyroRingLabel
                        : item.type === 'plasma_spark_wheel'
                        ? t.fxPyroWheelLabel
                        : item.type === 'aurora_cryo_gantry'
                        ? t.fxCryoLedLabel
                        : item.shortLabel;
                    const localizedSubGroup =
                      item.subGroup === 'Festival Scenic' ? t.catSubScenic : item.subGroup;
                    const dims = getBlockDimensions(
                      item.type,
                      stageConfig,
                      ledConfig,
                      trussConfig
                    );
                    const sizeText = `${Number(dims.w.toFixed(1))}×${Number(dims.d.toFixed(1))}m`;
                    const metaText = localizedSubGroup
                      ? `${localizedSubGroup} · ${sizeText}`
                      : `${item.category} · ${sizeText}`;

                    return (
                      <button
                        key={item.type}
                        type="button"
                        onClick={() => {
                          handleChooseCatalogPiece(item.type);
                          setLibraryExpanded(false);
                        }}
                        title={`${item.label} — ${item.description}`}
                        className={`relative flex flex-col items-start justify-between p-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-cyan-500/25 border-cyan-400 text-white shadow-md'
                            : 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/12 hover:border-white/25'
                        }`}
                      >
                        <div className="w-full relative">
                          <CatalogThumbBox
                            type={item.type}
                            label={localizedShortLabel}
                            stageConfig={stageConfig}
                            ledConfig={ledConfig}
                            trussConfig={trussConfig}
                            className="h-16 sm:h-[72px]"
                          />
                        </div>
                        <span className="mt-1.5 text-[11px] font-semibold leading-tight line-clamp-1 w-full">
                          {localizedShortLabel}
                        </span>
                        <span className="text-[9px] text-slate-400 leading-tight truncate w-full font-mono-tabular">
                          {metaText}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Persistent Instant Search + Essentials / Recent Bar */}
          <div className="pointer-events-auto w-full flex flex-wrap sm:flex-nowrap items-center gap-1.5 px-1.5 py-1 rounded-lg bg-[#080c14]/94 border border-white/15 shadow-xl">
            <div className="flex items-center gap-1.5 flex-1 min-w-[160px] bg-white/6 focus-within:bg-white/10 border border-white/12 focus-within:border-cyan-400/65 rounded-md px-2 h-8 transition-colors">
              <Search className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  if (val.trim()) {
                    setQuickFilter('all');
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchQuery('');
                    e.currentTarget.blur();
                  }
                }}
                aria-label="Search stage equipment"
                placeholder="Search gear: fireworks, mortar, truss, led, laser... (/)"
                className="w-full bg-transparent text-[11px] text-white placeholder:text-slate-400 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear equipment search"
                  className="text-slate-400 hover:text-white cursor-pointer p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setQuickFilter((q) => (q === 'essentials' ? 'all' : 'essentials'))}
                aria-pressed={quickFilter === 'essentials'}
                className={`px-2 h-8 rounded-md border text-[10.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  quickFilter === 'essentials'
                    ? 'bg-amber-400 border-amber-300 text-slate-950'
                    : 'bg-white/6 border-white/12 text-slate-200 hover:bg-white/14'
                }`}
              >
                Essentials
              </button>
              <button
                type="button"
                disabled={recentGearTypes.length === 0}
                onClick={() => setQuickFilter((q) => (q === 'recent' ? 'all' : 'recent'))}
                aria-pressed={quickFilter === 'recent'}
                className={`px-2 h-8 rounded-md border text-[10.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 transition-colors ${
                  quickFilter === 'recent'
                    ? 'bg-violet-500 border-violet-300 text-white'
                    : 'bg-white/6 border-white/12 text-slate-200 hover:bg-white/14'
                }`}
              >
                Recent ({recentGearTypes.length})
              </button>
              <button
                type="button"
                onClick={() => setLibraryExpanded((v) => !v)}
                aria-expanded={libraryExpanded}
                title="Expand / Collapse Visual Equipment Grid"
                className={`px-2.5 h-8 rounded-md border text-[10.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 transition-colors ${
                  libraryExpanded
                    ? 'bg-cyan-400 border-cyan-300 text-slate-950'
                    : 'bg-white/10 border-white/15 text-cyan-200 hover:bg-white/20'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{libraryExpanded ? 'Hide Grid' : 'Browse Grid'}</span>
              </button>
            </div>
          </div>

          {/* Sub-Group Filter Tabs (hidden when searching globally) */}
          {!searchQuery.trim() && quickFilter === 'all' && subGroupsForCategory.length > 0 && (
            <div className="pointer-events-auto flex flex-nowrap items-center gap-1 p-0.5 rounded-md bg-[#080c14]/92 border border-cyan-400/25 overflow-x-auto whitespace-nowrap no-scrollbar max-w-full">
              {subGroupsForCategory.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setActiveSubGroup(sub)}
                  className={`px-2.5 py-1 rounded text-[10px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    activeSubGroup === sub
                      ? 'bg-violet-500 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {sub === 'Festival Scenic' ? t.catSubScenic : sub === 'All' ? t.catAll : sub}
                </button>
              ))}
            </div>
          )}

          {/* Primary Category Tabs with Live Item Counts */}
          <div
            aria-label="Builder Catalog Bar"
            className="pointer-events-auto flex flex-nowrap items-center gap-0.5 p-0.5 rounded-md bg-[#080c14]/92 border border-white/12 overflow-x-auto whitespace-nowrap no-scrollbar max-w-full"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setActiveSubGroup('All');
                  setQuickFilter('all');
                  if (searchQuery) setSearchQuery('');
                }}
                className={`px-2 py-1 rounded text-[10px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors flex items-center gap-1 ${
                  activeCategory === cat && !searchQuery.trim() && quickFilter === 'all'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:text-white hover:bg-white/8'
                }`}
              >
                <span>{categoryLabels[cat]}</span>
                <span className="font-mono-tabular text-[9px] opacity-75">
                  ({categoryCounts[cat]})
                </span>
              </button>
            ))}
          </div>

          <div
            aria-label="Pro Concert Gear Hotbar"
            className="pointer-events-auto w-full h-[72px] sm:h-[78px] bg-[#0b111c]/95 border border-white/15 rounded-xl px-1.5 py-1 shadow-2xl overflow-x-auto whitespace-nowrap no-scrollbar flex items-center"
          >
            {visibleItems.length === 0 ? (
              <div className="w-full flex items-center justify-center gap-2 text-xs text-slate-300">
                <span>No matching pieces.</span>
                <button
                  type="button"
                  onClick={handleResetCatalogFilters}
                  className="px-2 py-1 rounded bg-cyan-500 text-slate-950 font-bold text-[11px] cursor-pointer"
                >
                  Reset
                </button>
              </div>
            ) : (
              <div className="flex flex-nowrap items-center justify-start gap-1.5 min-w-max">
                {visibleItems.map((item) => {
                  const isSelected = !eraserMode && !selectMode && selectedBlockType === item.type;
                  const localizedShortLabel =
                    item.type === 'skull_monument'
                      ? t.scenicSkullLabel
                      : item.type === 'rex_skull'
                      ? t.scenicRexSkullLabel
                      : item.type === 'dino_horn_arch'
                      ? t.scenicHornArchLabel
                      : item.type === 'kaiju_monster'
                      ? t.scenicKaijuLabel
                      : item.type === 'circular_halo_360'
                      ? t.laserHalo360Label
                      : item.type === 'ceremonial_vase'
                      ? t.scenicVaseLabel
                      : item.type === 'kinetic_portal_gate'
                      ? t.scenicPortalLabel
                      : item.type === 'mech_guardian'
                      ? t.scenicTitanLabel
                      : item.type === 'plasma_orb_totem'
                      ? t.scenicTeslaLabel
                      : item.type === 'kinetic_truss_tri'
                      ? t.fxKineticTriLabel
                      : item.type === 'gyro_orb_mover'
                      ? t.fxGyroRingLabel
                      : item.type === 'plasma_spark_wheel'
                      ? t.fxPyroWheelLabel
                      : item.type === 'aurora_cryo_gantry'
                      ? t.fxCryoLedLabel
                      : item.shortLabel;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => handleChooseCatalogPiece(item.type)}
                      title={`${item.label} — ${item.description}`}
                      className={`relative flex flex-col items-center justify-between w-[80px] sm:w-[92px] h-[62px] sm:h-[66px] p-1 rounded-lg border transition-all cursor-pointer shrink-0 ${
                        isSelected
                          ? 'bg-cyan-500/25 border-cyan-400 text-white shadow-md ring-1 ring-cyan-400/50'
                          : 'bg-slate-900/75 border-white/12 text-slate-200 hover:bg-slate-800/90 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <div className="w-full relative">
                        <CatalogThumbBox
                          type={item.type}
                          label={localizedShortLabel}
                          stageConfig={stageConfig}
                          ledConfig={ledConfig}
                          trussConfig={trussConfig}
                          className="h-10 sm:h-11"
                        />
                      </div>
                      <span className="text-[9.5px] font-semibold leading-none truncate max-w-[96%] px-0.5">
                        {localizedShortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
