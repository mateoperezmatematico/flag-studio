import { useCallback, useEffect, useReducer } from 'react';
import type {
  ChargeLayer,
  CustomFlagMask,
  CustomRatioPreset,
  DivisionKind,
  DivisionLayer,
  FlagCut,
  FlagDocument,
  FlagLayer,
  FlagPreset,
  LayerAlignTarget,
  PatternLayer,
  PositionedLayer,
  ShapeLayer,
  ShieldLayer,
  SvgLayer,
  SvgSourceMeta,
  TextLayer,
} from '../types/flag';
import { FLAG_PRESETS } from '../data/presets';
import { DIVISION_OPTIONS } from '../data/palettes';
import { parseAndSanitizeSvg, parseSvgAsMask } from '../utils/svgProcessor';
import { edgePercentToLayerCenter, getFlagDimensions } from '../utils/flagGeometry';

const CURRENT_STORAGE_KEY = 'vexilla_current_flag_v1';
const SAVED_STORAGE_KEY = 'vexilla_saved_flags_v1';
const CUSTOM_RATIOS_STORAGE_KEY = 'vexilla_custom_ratios_v1';
const MAX_HISTORY = 40;
const MAX_LOCALSTORAGE_CHARS = 3_500_000;

export function makeId(prefix = 'layer'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
}

function cloneLayer(layer: FlagLayer): FlagLayer {
  if (layer.type === 'division') {
    return {
      ...layer,
      colors: [...layer.colors],
      weights: layer.weights ? [...layer.weights] : undefined,
    };
  }
  if (layer.type === 'shield') {
    return { ...layer, colors: [...layer.colors] };
  }
  if (layer.type === 'svg') {
    return {
      ...layer,
      colorMap: { ...layer.colorMap },
      source: layer.source ? { ...layer.source } : undefined,
    };
  }
  return { ...layer };
}

function cloneDoc(doc: FlagDocument): FlagDocument {
  return {
    ...doc,
    customMask: doc.customMask
      ? {
          ...doc.customMask,
          source: doc.customMask.source ? { ...doc.customMask.source } : undefined,
        }
      : undefined,
    layers: doc.layers.map(cloneLayer),
  };
}

function createInitialDoc(): FlagDocument {
  try {
    const raw = localStorage.getItem(CURRENT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FlagDocument;
      if (parsed && Array.isArray(parsed.layers) && parsed.ratioW && parsed.ratioH) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  const preset = FLAG_PRESETS[0];
  return {
    ...cloneDoc({ ...preset.document, id: makeId('flag'), updatedAt: Date.now() }),
  };
}

function loadSavedProjects(): FlagDocument[] {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function loadCustomRatios(): CustomRatioPreset[] {
  try {
    const raw = localStorage.getItem(CUSTOM_RATIOS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (r): r is CustomRatioPreset =>
            r &&
            typeof r.id === 'string' &&
            typeof r.label === 'string' &&
            typeof r.ratioW === 'number' &&
            typeof r.ratioH === 'number' &&
            r.ratioW > 0 &&
            r.ratioH > 0
        );
      }
    }
  } catch {
    // ignore
  }
  return [];
}

function formatRatioNum(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
}

interface StoreState {
  present: FlagDocument;
  past: FlagDocument[];
  future: FlagDocument[];
  selectedLayerId: string | null;
  selectedLayerIds: string[];
  clipboardLayer: FlagLayer | null;
  savedProjects: FlagDocument[];
  customRatios: CustomRatioPreset[];
}

type DocMetaPatch = Partial<
  Pick<
    FlagDocument,
    | 'name'
    | 'ratioW'
    | 'ratioH'
    | 'cut'
    | 'backgroundColor'
    | 'customMask'
    | 'cutOutlineColor'
    | 'cutOutlineWidth'
    | 'cutShadow'
  >
>;

type Action =
  | { type: 'SELECT_LAYER'; id: string | null }
  | { type: 'TOGGLE_SELECT_LAYER'; id: string }
  | { type: 'GROUP_SELECTED' }
  | { type: 'UNGROUP_SELECTED' }
  | { type: 'MOVE_LAYERS_DELTA'; ids: string[]; dx: number; dy: number; recordHistory?: boolean }
  | { type: 'UPDATE_DOC_META'; patch: DocMetaPatch }
  | { type: 'PROMOTE_SVG_TO_MASK'; layerId: string; customMask: CustomFlagMask }
  | { type: 'ADD_LAYER'; layer: FlagLayer; select?: boolean }
  | { type: 'REPLACE_LAYER'; targetLayerId: string; layer: FlagLayer }
  | { type: 'UPDATE_LAYER'; id: string; patch: Partial<FlagLayer>; recordHistory?: boolean }
  | { type: 'COMMIT_SNAPSHOT'; snapshotBeforeDrag: FlagDocument }
  | { type: 'DELETE_LAYER'; id: string }
  | { type: 'DUPLICATE_LAYER'; id: string }
  | { type: 'REORDER_LAYERS'; fromIndex: number; toIndex: number }
  | { type: 'MOVE_LAYER_STEP'; id: string; delta: -1 | 1 }
  | { type: 'LOAD_DOC'; doc: FlagDocument }
  | { type: 'SET_DIVISION_BASE'; kind: DivisionKind; colors: string[] }
  | { type: 'COPY_LAYER'; id: string }
  | { type: 'PASTE_INTERNAL_LAYER' }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'SAVE_PROJECT' }
  | { type: 'DELETE_SAVED_PROJECT'; id: string }
  | { type: 'ADD_CUSTOM_RATIO'; ratioW: number; ratioH: number; note?: string }
  | { type: 'DELETE_CUSTOM_RATIO'; id: string };

function pushHistory(
  state: StoreState,
  nextPresent: FlagDocument,
  nextSelected?: string | null,
  nextSelectedIds?: string[]
): StoreState {
  const past = [...state.past, state.present].slice(-MAX_HISTORY);
  const resolvedId = nextSelected !== undefined ? nextSelected : state.selectedLayerId;
  const resolvedIds =
    nextSelectedIds !== undefined
      ? nextSelectedIds
      : nextSelected !== undefined
        ? nextSelected
          ? [nextSelected]
          : []
        : state.selectedLayerIds;
  return {
    ...state,
    past,
    present: { ...nextPresent, updatedAt: Date.now() },
    future: [],
    selectedLayerId: resolvedId,
    selectedLayerIds: resolvedIds,
  };
}

function expandGroupIds(layers: FlagLayer[], id: string): string[] {
  const target = layers.find((l) => l.id === id);
  if (!target) return [];
  if (target.groupId) {
    return layers.filter((l) => l.groupId === target.groupId).map((l) => l.id);
  }
  return [id];
}

function reducer(state: StoreState, action: Action): StoreState {
  switch (action.type) {
    case 'SELECT_LAYER': {
      if (!action.id) {
        return { ...state, selectedLayerId: null, selectedLayerIds: [] };
      }
      const ids = expandGroupIds(state.present.layers, action.id);
      return { ...state, selectedLayerId: action.id, selectedLayerIds: ids };
    }

    case 'TOGGLE_SELECT_LAYER': {
      const targetIds = expandGroupIds(state.present.layers, action.id);
      if (targetIds.length === 0) return state;
      const allIncluded = targetIds.every((id) => state.selectedLayerIds.includes(id));
      let nextIds: string[];
      if (allIncluded) {
        nextIds = state.selectedLayerIds.filter((id) => !targetIds.includes(id));
      } else {
        nextIds = Array.from(new Set([...state.selectedLayerIds, ...targetIds]));
      }
      const nextPrimary = nextIds.includes(action.id)
        ? action.id
        : nextIds[nextIds.length - 1] ?? null;
      return { ...state, selectedLayerId: nextPrimary, selectedLayerIds: nextIds };
    }

    case 'GROUP_SELECTED': {
      if (state.selectedLayerIds.length < 2) return state;
      const groupId = makeId('grp');
      const selectedSet = new Set(state.selectedLayerIds);
      const nextLayers = state.present.layers.map((l) =>
        selectedSet.has(l.id) ? ({ ...l, groupId } as FlagLayer) : l
      );
      return pushHistory(
        state,
        { ...state.present, layers: nextLayers },
        state.selectedLayerId,
        state.selectedLayerIds
      );
    }

    case 'UNGROUP_SELECTED': {
      const selectedLayers = state.present.layers.filter((l) =>
        state.selectedLayerIds.includes(l.id)
      );
      const groupIdsToClear = new Set(
        selectedLayers.map((l) => l.groupId).filter((g): g is string => Boolean(g))
      );
      if (groupIdsToClear.size === 0) return state;
      const nextLayers = state.present.layers.map((l) =>
        l.groupId && groupIdsToClear.has(l.groupId)
          ? ({ ...l, groupId: undefined } as FlagLayer)
          : l
      );
      return pushHistory(
        state,
        { ...state.present, layers: nextLayers },
        state.selectedLayerId,
        state.selectedLayerIds
      );
    }

    case 'MOVE_LAYERS_DELTA': {
      const idSet = new Set(action.ids);
      const nextLayers = state.present.layers.map((l) => {
        if (!idSet.has(l.id) || l.type === 'division' || l.locked) return l;
        return {
          ...l,
          x: Number((l.x + action.dx).toFixed(6)),
          y: Number((l.y + action.dy).toFixed(6)),
        } as FlagLayer;
      });
      const next = { ...state.present, layers: nextLayers };
      if (action.recordHistory === false) {
        return { ...state, present: next };
      }
      return pushHistory(state, next);
    }

    case 'UPDATE_DOC_META': {
      const next = { ...state.present, ...action.patch };
      return pushHistory(state, next);
    }

    case 'PROMOTE_SVG_TO_MASK': {
      const nextLayers = state.present.layers.filter((l) => l.id !== action.layerId);
      const nextSelected =
        state.selectedLayerId === action.layerId ? null : state.selectedLayerId;
      return pushHistory(
        state,
        {
          ...state.present,
          cut: 'custom-svg',
          customMask: action.customMask,
          layers: nextLayers,
        },
        nextSelected
      );
    }

    case 'ADD_LAYER': {
      const next: FlagDocument = {
        ...state.present,
        layers: [...state.present.layers, action.layer],
      };
      return pushHistory(state, next, action.select === false ? state.selectedLayerId : action.layer.id);
    }

    case 'REPLACE_LAYER': {
      const idx = action.targetLayerId
        ? state.present.layers.findIndex((l) => l.id === action.targetLayerId)
        : -1;
      const nextLayers =
        idx >= 0
          ? state.present.layers.map((l, i) => (i === idx ? action.layer : l))
          : [...state.present.layers, action.layer];
      const nextSelectedId =
        idx >= 0
          ? state.selectedLayerId === action.targetLayerId
            ? action.layer.id
            : state.selectedLayerId
          : action.layer.id;
      const nextSelectedIds =
        idx >= 0
          ? state.selectedLayerIds.map((id) =>
              id === action.targetLayerId ? action.layer.id : id
            )
          : [action.layer.id];
      return {
        ...state,
        present: { ...state.present, layers: nextLayers, updatedAt: Date.now() },
        selectedLayerId: nextSelectedId,
        selectedLayerIds: nextSelectedIds,
      };
    }

    case 'UPDATE_LAYER': {
      const nextLayers = state.present.layers.map((l) =>
        l.id === action.id ? ({ ...l, ...action.patch } as FlagLayer) : l
      );
      const next = { ...state.present, layers: nextLayers };
      if (action.recordHistory === false) {
        return { ...state, present: next };
      }
      return pushHistory(state, next);
    }

    case 'COMMIT_SNAPSHOT': {
      const past = [...state.past, action.snapshotBeforeDrag].slice(-MAX_HISTORY);
      return {
        ...state,
        past,
        future: [],
        present: { ...state.present, updatedAt: Date.now() },
      };
    }

    case 'DELETE_LAYER': {
      const idx = state.present.layers.findIndex((l) => l.id === action.id);
      if (idx === -1) return state;
      const nextLayers = state.present.layers.filter((l) => l.id !== action.id);
      const nextSelected =
        state.selectedLayerId === action.id
          ? nextLayers[Math.max(0, idx - 1)]?.id ?? null
          : state.selectedLayerId;
      return pushHistory(state, { ...state.present, layers: nextLayers }, nextSelected);
    }

    case 'DUPLICATE_LAYER': {
      const idx = state.present.layers.findIndex((l) => l.id === action.id);
      if (idx === -1) return state;
      const orig = state.present.layers[idx];
      const copy = cloneLayer(orig);
      copy.id = makeId(copy.type);
      copy.name = `${orig.name} Copy`;
      if (copy.type !== 'division') {
        copy.x = Math.min(0.95, copy.x + 0.03);
        copy.y = Math.min(0.95, copy.y + 0.03);
      }
      const nextLayers = [...state.present.layers];
      nextLayers.splice(idx + 1, 0, copy);
      return pushHistory(state, { ...state.present, layers: nextLayers }, copy.id);
    }

    case 'REORDER_LAYERS': {
      const { fromIndex, toIndex } = action;
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= state.present.layers.length ||
        toIndex >= state.present.layers.length
      ) {
        return state;
      }
      const nextLayers = [...state.present.layers];
      const [moved] = nextLayers.splice(fromIndex, 1);
      nextLayers.splice(toIndex, 0, moved);
      return pushHistory(state, { ...state.present, layers: nextLayers });
    }

    case 'MOVE_LAYER_STEP': {
      const idx = state.present.layers.findIndex((l) => l.id === action.id);
      if (idx === -1) return state;
      const target = idx + action.delta;
      if (target < 0 || target >= state.present.layers.length) return state;
      const nextLayers = [...state.present.layers];
      const [moved] = nextLayers.splice(idx, 1);
      nextLayers.splice(target, 0, moved);
      return pushHistory(state, { ...state.present, layers: nextLayers });
    }

    case 'LOAD_DOC': {
      const loaded = cloneDoc(action.doc);
      return pushHistory(state, loaded, loaded.layers[loaded.layers.length - 1]?.id ?? null);
    }

    case 'SET_DIVISION_BASE': {
      const newDiv: DivisionLayer = {
        id: makeId('div'),
        name: DIVISION_OPTIONS.find((d) => d.kind === action.kind)?.label ?? 'Field Division',
        type: 'division',
        visible: true,
        locked: false,
        opacity: 1,
        blendMode: 'normal',
        kind: action.kind,
        colors: action.colors,
        crossThickness: 0.18,
        crossOffset: 0.36,
        cantonWidth: 0.44,
        cantonHeight: 0.52,
        chevronDepth: 0.42,
        rayCount: 16,
        rayCenterX: 0.4,
        rayCenterY: 0.5,
        borderWidth: 0.08,
      };
      const firstDivIdx = state.present.layers.findIndex((l) => l.type === 'division');
      let nextLayers: FlagLayer[];
      if (firstDivIdx !== -1 && state.present.layers.length <= 2 && state.present.layers[0].type === 'division') {
        nextLayers = state.present.layers.map((l, i) => (i === firstDivIdx ? { ...newDiv, id: l.id } : l));
        return pushHistory(state, { ...state.present, layers: nextLayers }, nextLayers[firstDivIdx].id);
      }
      nextLayers = [newDiv, ...state.present.layers];
      return pushHistory(state, { ...state.present, layers: nextLayers }, newDiv.id);
    }

    case 'COPY_LAYER': {
      const found = state.present.layers.find((l) => l.id === action.id);
      if (!found) return state;
      return { ...state, clipboardLayer: cloneLayer(found) };
    }

    case 'PASTE_INTERNAL_LAYER': {
      if (!state.clipboardLayer) return state;
      const copy = cloneLayer(state.clipboardLayer);
      copy.id = makeId(copy.type);
      copy.name = `${copy.name} Copy`;
      if (copy.type !== 'division') {
        copy.x = Math.min(0.95, copy.x + 0.04);
        copy.y = Math.min(0.95, copy.y + 0.04);
      }
      return pushHistory(state, { ...state.present, layers: [...state.present.layers, copy] }, copy.id);
    }

    case 'UNDO': {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      const nextPast = state.past.slice(0, -1);
      const nextFuture = [state.present, ...state.future].slice(0, MAX_HISTORY);
      const selExists = previous.layers.some((l) => l.id === state.selectedLayerId);
      const nextPrimary = selExists
        ? state.selectedLayerId
        : previous.layers[previous.layers.length - 1]?.id ?? null;
      return {
        ...state,
        past: nextPast,
        present: previous,
        future: nextFuture,
        selectedLayerId: nextPrimary,
        selectedLayerIds: nextPrimary ? [nextPrimary] : [],
      };
    }

    case 'REDO': {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      const nextFuture = state.future.slice(1);
      const nextPast = [...state.past, state.present].slice(-MAX_HISTORY);
      const selExists = next.layers.some((l) => l.id === state.selectedLayerId);
      const nextPrimary = selExists
        ? state.selectedLayerId
        : next.layers[next.layers.length - 1]?.id ?? null;
      return {
        ...state,
        past: nextPast,
        present: next,
        future: nextFuture,
        selectedLayerId: nextPrimary,
        selectedLayerIds: nextPrimary ? [nextPrimary] : [],
      };
    }

    case 'SAVE_PROJECT': {
      const snapshot = cloneDoc({ ...state.present, updatedAt: Date.now() });
      const idx = state.savedProjects.findIndex((p) => p.id === snapshot.id);
      const nextSaved =
        idx >= 0
          ? state.savedProjects.map((p, i) => (i === idx ? snapshot : p))
          : [snapshot, ...state.savedProjects];
      try {
        localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(nextSaved));
      } catch {
        // ignore quota errors
      }
      return { ...state, savedProjects: nextSaved };
    }

    case 'DELETE_SAVED_PROJECT': {
      const nextSaved = state.savedProjects.filter((p) => p.id !== action.id);
      try {
        localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(nextSaved));
      } catch {
        // ignore
      }
      return { ...state, savedProjects: nextSaved };
    }

    case 'ADD_CUSTOM_RATIO': {
      const rw = Math.max(0.1, Math.min(100, Number(action.ratioW.toFixed(2))));
      const rh = Math.max(0.1, Math.min(100, Number(action.ratioH.toFixed(2))));
      const label = `${formatRatioNum(rw)}:${formatRatioNum(rh)}`;
      const trimmedNote = action.note?.trim() || undefined;
      const existingIdx = state.customRatios.findIndex(
        (r) => r.ratioW === rw && r.ratioH === rh
      );
      let nextRatios: CustomRatioPreset[];
      if (existingIdx >= 0) {
        nextRatios = state.customRatios.map((r, i) =>
          i === existingIdx ? { ...r, label, note: trimmedNote ?? r.note } : r
        );
      } else {
        const entry: CustomRatioPreset = {
          id: makeId('ratio'),
          label,
          ratioW: rw,
          ratioH: rh,
          note: trimmedNote,
        };
        nextRatios = [entry, ...state.customRatios];
      }
      try {
        localStorage.setItem(CUSTOM_RATIOS_STORAGE_KEY, JSON.stringify(nextRatios));
      } catch {
        // ignore
      }
      const withRatio = pushHistory(state, { ...state.present, ratioW: rw, ratioH: rh });
      return { ...withRatio, customRatios: nextRatios };
    }

    case 'DELETE_CUSTOM_RATIO': {
      const nextRatios = state.customRatios.filter((r) => r.id !== action.id);
      try {
        localStorage.setItem(CUSTOM_RATIOS_STORAGE_KEY, JSON.stringify(nextRatios));
      } catch {
        // ignore
      }
      return { ...state, customRatios: nextRatios };
    }

    default:
      return state;
  }
}

export function useFlagStore() {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    const initial = createInitialDoc();
    return {
      present: initial,
      past: [],
      future: [],
      selectedLayerId: initial.layers[initial.layers.length - 1]?.id ?? null,
      selectedLayerIds: initial.layers.length ? [initial.layers[initial.layers.length - 1].id] : [],
      clipboardLayer: null,
      savedProjects: loadSavedProjects(),
      customRatios: loadCustomRatios(),
    };
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const approxChars =
          state.present.layers.reduce(
            (sum, l) => sum + (l.type === 'svg' ? l.rawSvg.length : 120),
            200
          ) + (state.present.customMask?.rawSvg.length ?? 0);
        if (approxChars > MAX_LOCALSTORAGE_CHARS) return;
        const serialized = JSON.stringify(state.present);
        if (serialized.length <= MAX_LOCALSTORAGE_CHARS) {
          localStorage.setItem(CURRENT_STORAGE_KEY, serialized);
        }
      } catch {
        // ignore storage quota errors
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [state.present]);

  const selectLayer = useCallback((id: string | null) => dispatch({ type: 'SELECT_LAYER', id }), []);
  const toggleSelectLayer = useCallback((id: string) => dispatch({ type: 'TOGGLE_SELECT_LAYER', id }), []);
  const groupSelectedLayers = useCallback(() => dispatch({ type: 'GROUP_SELECTED' }), []);
  const ungroupSelectedLayers = useCallback(() => dispatch({ type: 'UNGROUP_SELECTED' }), []);
  const moveLayersDelta = useCallback(
    (ids: string[], dx: number, dy: number, recordHistory = true) =>
      dispatch({ type: 'MOVE_LAYERS_DELTA', ids, dx, dy, recordHistory }),
    []
  );

  const updateDocMeta = useCallback(
    (patch: DocMetaPatch) => dispatch({ type: 'UPDATE_DOC_META', patch }),
    []
  );

  const addPatternLayer = useCallback((preset: 'star-circle' | 'star-grid' | 'seme' = 'star-circle') => {
    const labelMap = {
      'star-circle': 'Star Circle Array',
      'star-grid': 'Star Grid Array',
      seme: 'Semé Pattern',
    };
    const layer: PatternLayer = {
      id: makeId('pat'),
      name: labelMap[preset],
      type: 'pattern',
      visible: true,
      locked: false,
      opacity: 1,
      blendMode: 'normal',
      x: 0.5,
      y: 0.5,
      width: preset === 'star-circle' ? 0.68 : 0.72,
      height: preset === 'star-circle' ? 0.68 : 0.52,
      rotation: 0,
      flipX: false,
      flipY: false,
      patternKind: preset,
      chargeId: preset === 'seme' ? 'fleur-de-lis' : 'star-5',
      fill: '#FACC15',
      stroke: '#111827',
      strokeWidth: 0,
      count: 12,
      rows: preset === 'seme' ? 4 : 5,
      cols: preset === 'seme' ? 5 : 6,
      staggered: preset !== 'star-grid',
      itemScale: preset === 'star-circle' ? 0.16 : 0.62,
      rotateOutward: false,
    };
    dispatch({ type: 'ADD_LAYER', layer });
  }, []);

  const loadWikimediaFlagAsBase = useCallback(
    (rawSvgInput: string, name: string, source: SvgSourceMeta) => {
      const id = makeId('svg');
      const parsed = parseAndSanitizeSvg(rawSvgInput, id);
      if (!parsed.ok) {
        return { ok: false as const, error: parsed.error };
      }
      const ar = Math.max(0.4, Math.min(3.5, parsed.aspectRatio || 1.5));
      const ratioW = 2;
      const ratioH = Number((2 * ar).toFixed(2));
      const colorMap: Record<string, string> = {};
      for (const c of parsed.detectedColors) colorMap[c] = c;

      const doc: FlagDocument = {
        id: makeId('flag'),
        name,
        ratioW,
        ratioH,
        cut: state.present.cut === 'custom-svg' ? 'custom-svg' : 'rectangle',
        customMask: state.present.cut === 'custom-svg' ? state.present.customMask : undefined,
        cutOutlineColor: state.present.cutOutlineColor,
        cutOutlineWidth: state.present.cutOutlineWidth,
        cutShadow: state.present.cutShadow,
        backgroundColor: '#FFFFFF',
        updatedAt: Date.now(),
        layers: [
          {
            id,
            name: `${name} Base`,
            type: 'svg',
            visible: true,
            locked: false,
            opacity: 1,
            blendMode: 'normal',
            x: 0.5,
            y: 0.5,
            width: ar,
            height: 1,
            rotation: 0,
            flipX: false,
            flipY: false,
            rawSvg: parsed.sanitizedSvg,
            viewBox: parsed.viewBox,
            colorMap,
            preserveAspectRatio: false,
            source,
          },
        ],
      };
      dispatch({ type: 'LOAD_DOC', doc });
      return { ok: true as const };
    },
    [
      state.present.cut,
      state.present.customMask,
      state.present.cutOutlineColor,
      state.present.cutOutlineWidth,
      state.present.cutShadow,
    ]
  );

  const setCustomMask = useCallback(
    (
      rawSvgInput: string,
      name = 'Custom SVG Mask',
      source?: SvgSourceMeta,
      overrideViewBox?: string
    ) => {
      const parsed = parseSvgAsMask(rawSvgInput, 'mask', overrideViewBox);
      if (!parsed.ok) {
        return { ok: false as const, error: parsed.error };
      }
      const sanitized = parseAndSanitizeSvg(rawSvgInput, 'mask_src', overrideViewBox);
      if (!sanitized.ok) {
        return { ok: false as const, error: sanitized.error };
      }
      const customMask: CustomFlagMask = {
        name,
        rawSvg: sanitized.sanitizedSvg,
        viewBox: parsed.viewBox,
        fit: state.present.customMask?.fit ?? 'meet',
        aspectRatio: Math.max(0.2, Math.min(5, parsed.aspectRatio || 1)),
        source,
      };
      dispatch({
        type: 'UPDATE_DOC_META',
        patch: { cut: 'custom-svg', customMask },
      });
      return { ok: true as const, customMask };
    },
    [state.present.customMask?.fit]
  );

  const updateCustomMask = useCallback(
    (patch: Partial<CustomFlagMask>) => {
      if (!state.present.customMask) return;
      dispatch({
        type: 'UPDATE_DOC_META',
        patch: { customMask: { ...state.present.customMask, ...patch } },
      });
    },
    [state.present.customMask]
  );

  const matchRatioToMask = useCallback(() => {
    const mask = state.present.customMask;
    if (!mask) return;
    const ar = Math.max(0.2, Math.min(5, mask.aspectRatio || 1));
    dispatch({
      type: 'UPDATE_DOC_META',
      patch: { ratioW: 2, ratioH: Number((2 * ar).toFixed(2)) },
    });
  }, [state.present.customMask]);

  const promoteSvgLayerToMask = useCallback(
    (layerId: string) => {
      const layer = state.present.layers.find((l) => l.id === layerId);
      if (!layer || layer.type !== 'svg') {
        return { ok: false as const, error: 'Selected layer is not an SVG layer.' };
      }
      const parsed = parseSvgAsMask(layer.rawSvg, 'mask', layer.viewBox);
      if (!parsed.ok) {
        return { ok: false as const, error: parsed.error };
      }
      const customMask: CustomFlagMask = {
        name: layer.name,
        rawSvg: layer.rawSvg,
        viewBox: parsed.viewBox,
        fit: state.present.customMask?.fit ?? 'meet',
        aspectRatio: Math.max(0.2, Math.min(5, parsed.aspectRatio || 1)),
        source: layer.source,
      };
      dispatch({ type: 'PROMOTE_SVG_TO_MASK', layerId, customMask });
      return { ok: true as const, customMask };
    },
    [state.present.layers, state.present.customMask?.fit]
  );

  const updateLayer = useCallback(
    (id: string, patch: Partial<FlagLayer>, recordHistory = true) =>
      dispatch({ type: 'UPDATE_LAYER', id, patch, recordHistory }),
    []
  );

  const commitSnapshot = useCallback(
    (snapshotBeforeDrag: FlagDocument) => dispatch({ type: 'COMMIT_SNAPSHOT', snapshotBeforeDrag }),
    []
  );

  const deleteLayer = useCallback((id: string) => dispatch({ type: 'DELETE_LAYER', id }), []);
  const duplicateLayer = useCallback((id: string) => dispatch({ type: 'DUPLICATE_LAYER', id }), []);
  const reorderLayers = useCallback(
    (fromIndex: number, toIndex: number) => dispatch({ type: 'REORDER_LAYERS', fromIndex, toIndex }),
    []
  );
  const moveLayerStep = useCallback(
    (id: string, delta: -1 | 1) => dispatch({ type: 'MOVE_LAYER_STEP', id, delta }),
    []
  );

  const addDivisionLayer = useCallback((kind: DivisionKind = 'horizontal-stripes', colors?: string[]) => {
    const opt = DIVISION_OPTIONS.find((d) => d.kind === kind);
    const layer: DivisionLayer = {
      id: makeId('div'),
      name: opt?.label ?? 'Field Division',
      type: 'division',
      visible: true,
      locked: false,
      opacity: 1,
      blendMode: 'normal',
      kind,
      colors: colors ?? opt?.defaultColors ?? ['#003580', '#FFFFFF', '#C8102E'],
      crossThickness: 0.18,
      crossOffset: 0.36,
      cantonWidth: 0.44,
      cantonHeight: 0.52,
      chevronDepth: 0.42,
      rayCount: 16,
      rayCenterX: 0.4,
      rayCenterY: 0.5,
      borderWidth: 0.08,
    };
    dispatch({ type: 'ADD_LAYER', layer });
  }, []);

  const setBaseDivision = useCallback((kind: DivisionKind, colors: string[]) => {
    dispatch({ type: 'SET_DIVISION_BASE', kind, colors });
  }, []);

  const addShapeLayer = useCallback((shape: ShapeLayer['shape'] = 'star') => {
    const labelMap: Record<ShapeLayer['shape'], string> = {
      rect: 'Rectangle',
      circle: 'Disc / Circle',
      ellipse: 'Ellipse',
      star: 'Star',
      polygon: 'Polygon',
      crescent: 'Crescent',
      ring: 'Annular Ring',
    };
    const layer: ShapeLayer = {
      id: makeId('shape'),
      name: labelMap[shape],
      type: 'shape',
      visible: true,
      locked: false,
      opacity: 1,
      blendMode: 'normal',
      x: 0.5,
      y: 0.5,
      width: 0.36,
      height: 0.36,
      rotation: 0,
      flipX: false,
      flipY: false,
      shape,
      fill: '#FACC15',
      stroke: '#111827',
      strokeWidth: 0,
      points: shape === 'polygon' ? 6 : 5,
      innerRadius: shape === 'ring' ? 0.65 : 0.4,
      cornerRadius: 0,
      crescentOffset: 0.25,
      crescentScale: 0.82,
    };
    dispatch({ type: 'ADD_LAYER', layer });
  }, []);

  const addChargeLayer = useCallback((chargeId: string, name: string, fill = '#FACC15') => {
    const layer: ChargeLayer = {
      id: makeId('charge'),
      name,
      type: 'charge',
      visible: true,
      locked: false,
      opacity: 1,
      blendMode: 'normal',
      x: 0.5,
      y: 0.5,
      width: 0.42,
      height: 0.42,
      rotation: 0,
      flipX: false,
      flipY: false,
      chargeId,
      fill,
      secondaryFill: '#C8102E',
      stroke: '#111827',
      strokeWidth: 0,
    };
    dispatch({ type: 'ADD_LAYER', layer });
  }, []);

  const addShieldLayer = useCallback(
    (opts?: Partial<ShieldLayer>) => {
      const layer: ShieldLayer = {
        id: makeId('shield'),
        name: opts?.name ?? 'Heraldic Shield',
        type: 'shield',
        visible: true,
        locked: false,
        opacity: 1,
        blendMode: 'normal',
        x: 0.5,
        y: 0.5,
        width: 0.36,
        height: 0.44,
        rotation: 0,
        flipX: false,
        flipY: false,
        shieldStyle: 'heater',
        division: 'quarterly',
        colors: ['#C8102E', '#FACC15', '#003087', '#FFFFFF'],
        borderColor: '#FACC15',
        borderWidth: 4,
        stripeCount: 6,
        ...opts,
      };
      dispatch({ type: 'ADD_LAYER', layer });
    },
    []
  );

  const addTextLayer = useCallback((text = 'PRO PATRIA') => {
    const layer: TextLayer = {
      id: makeId('text'),
      name: text,
      type: 'text',
      visible: true,
      locked: false,
      opacity: 1,
      blendMode: 'normal',
      x: 0.5,
      y: 0.82,
      width: 0.65,
      height: 0.14,
      rotation: 0,
      flipX: false,
      flipY: false,
      text,
      fontFamily: 'Cinzel',
      fontSize: 42,
      fontWeight: 700,
      letterSpacing: 4,
      fill: '#FACC15',
      stroke: '#0F172A',
      strokeWidth: 2,
      arcRadius: 0,
    };
    dispatch({ type: 'ADD_LAYER', layer });
  }, []);

  const addSvgLayer = useCallback(
    (rawSvgInput: string, name = 'Custom SVG', source?: SvgSourceMeta, overrideViewBox?: string) => {
      const id = makeId('svg');
      const parsed = parseAndSanitizeSvg(rawSvgInput, id, overrideViewBox);
      if (!parsed.ok) {
        return { ok: false as const, error: parsed.error };
      }
      const colorMap: Record<string, string> = {};
      for (const c of parsed.detectedColors) {
        colorMap[c] = c;
      }
      const baseH = 0.48;
      const clampedAr = Math.max(0.25, Math.min(2.6, parsed.aspectRatio || 1));
      const layer: SvgLayer = {
        id,
        name,
        type: 'svg',
        visible: true,
        locked: false,
        opacity: 1,
        blendMode: 'normal',
        x: 0.5,
        y: 0.5,
        width: Number((baseH * clampedAr).toFixed(3)),
        height: baseH,
        rotation: 0,
        flipX: false,
        flipY: false,
        rawSvg: parsed.sanitizedSvg,
        viewBox: parsed.viewBox,
        colorMap,
        preserveAspectRatio: true,
        source,
      };
      dispatch({ type: 'ADD_LAYER', layer });
      return { ok: true as const, layer };
    },
    []
  );

  const replaceLayerWithSvg = useCallback(
    (
      targetLayerId: string,
      rawSvgInput: string,
      name: string,
      transform: { x: number; y: number; width: number; height: number },
      source?: SvgSourceMeta
    ) => {
      const id = makeId('svg');
      const parsed = parseAndSanitizeSvg(rawSvgInput, id);
      if (!parsed.ok) {
        return { ok: false as const, error: parsed.error };
      }
      const colorMap: Record<string, string> = {};
      for (const c of parsed.detectedColors) {
        colorMap[c] = c;
      }
      const ar = Math.max(0.12, Math.min(4.5, parsed.aspectRatio || 1));
      const fitScale = Math.min(transform.width / ar, transform.height);
      const finalW = Number((ar * fitScale).toFixed(3));
      const finalH = Number(fitScale.toFixed(3));
      const layer: SvgLayer = {
        id,
        name,
        type: 'svg',
        visible: true,
        locked: false,
        opacity: 1,
        blendMode: 'normal',
        x: transform.x,
        y: transform.y,
        width: finalW,
        height: finalH,
        rotation: 0,
        flipX: false,
        flipY: false,
        rawSvg: parsed.sanitizedSvg,
        viewBox: parsed.viewBox,
        colorMap,
        preserveAspectRatio: true,
        source,
      };
      dispatch({ type: 'REPLACE_LAYER', targetLayerId, layer });
      return { ok: true as const, layer };
    },
    []
  );

  const importSvgAsFlagProject = useCallback(
    (rawSvgInput: string, name = 'Imported SVG Flag', overrideViewBox?: string) => {
      const id = makeId('svg');
      const parsed = parseAndSanitizeSvg(rawSvgInput, id, overrideViewBox);
      if (!parsed.ok) {
        return { ok: false as const, error: parsed.error };
      }
      const ar = Math.max(0.5, Math.min(2.5, parsed.aspectRatio || 1.5));
      const ratioW = 2;
      const ratioH = Number((2 * ar).toFixed(2));
      const colorMap: Record<string, string> = {};
      for (const c of parsed.detectedColors) colorMap[c] = c;

      const doc: FlagDocument = {
        id: makeId('flag'),
        name,
        ratioW,
        ratioH,
        cut: 'rectangle',
        backgroundColor: '#FFFFFF',
        updatedAt: Date.now(),
        layers: [
          {
            id,
            name: `${name} Vector`,
            type: 'svg',
            visible: true,
            locked: false,
            opacity: 1,
            blendMode: 'normal',
            x: 0.5,
            y: 0.5,
            width: ar,
            height: 1,
            rotation: 0,
            flipX: false,
            flipY: false,
            rawSvg: parsed.sanitizedSvg,
            viewBox: parsed.viewBox,
            colorMap,
            preserveAspectRatio: false,
            source: { provider: 'paste', title: name },
          },
        ],
      };
      dispatch({ type: 'LOAD_DOC', doc });
      return { ok: true as const };
    },
    []
  );

  const loadPreset = useCallback((preset: FlagPreset) => {
    const doc: FlagDocument = {
      ...cloneDoc({ ...preset.document, id: makeId('flag'), updatedAt: Date.now() }),
    };
    dispatch({ type: 'LOAD_DOC', doc });
  }, []);

  const loadDocument = useCallback((doc: FlagDocument) => {
    dispatch({ type: 'LOAD_DOC', doc });
  }, []);

  const resetBlankFlag = useCallback(() => {
    const doc: FlagDocument = {
      id: makeId('flag'),
      name: 'Untitled Flag',
      ratioW: 2,
      ratioH: 3,
      cut: 'rectangle' as FlagCut,
      backgroundColor: '#003580',
      updatedAt: Date.now(),
      layers: [
        {
          id: makeId('div'),
          name: 'Base Field',
          type: 'division',
          visible: true,
          locked: false,
          opacity: 1,
          blendMode: 'normal',
          kind: 'solid',
          colors: ['#003580'],
          crossThickness: 0.18,
          crossOffset: 0.36,
          cantonWidth: 0.44,
          cantonHeight: 0.52,
          chevronDepth: 0.42,
          rayCount: 16,
          rayCenterX: 0.4,
          rayCenterY: 0.5,
          borderWidth: 0.08,
        },
      ],
    };
    dispatch({ type: 'LOAD_DOC', doc });
  }, []);

  const alignLayer = useCallback(
    (id: string, align: LayerAlignTarget) => {
      const layer = state.present.layers.find((l) => l.id === id);
      if (!layer || layer.type === 'division') return;
      const { width: canvasW, height: canvasH } = getFlagDimensions(
        state.present.ratioW,
        state.present.ratioH
      );
      let patch: Partial<PositionedLayer> = {};
      switch (align) {
        case 'top-left':
          patch = edgePercentToLayerCenter(layer, canvasW, canvasH, { xPct: 0, yPct: 0 });
          break;
        case 'top':
          patch = edgePercentToLayerCenter(layer, canvasW, canvasH, { xPct: 50, yPct: 0 });
          break;
        case 'top-right':
          patch = edgePercentToLayerCenter(layer, canvasW, canvasH, { xPct: 100, yPct: 0 });
          break;
        case 'left':
          patch = edgePercentToLayerCenter(layer, canvasW, canvasH, { xPct: 0, yPct: 50 });
          break;
        case 'center':
          patch = edgePercentToLayerCenter(layer, canvasW, canvasH, { xPct: 50, yPct: 50 });
          break;
        case 'right':
          patch = edgePercentToLayerCenter(layer, canvasW, canvasH, { xPct: 100, yPct: 50 });
          break;
        case 'bottom-left':
          patch = edgePercentToLayerCenter(layer, canvasW, canvasH, { xPct: 0, yPct: 100 });
          break;
        case 'bottom':
          patch = edgePercentToLayerCenter(layer, canvasW, canvasH, { xPct: 50, yPct: 100 });
          break;
        case 'bottom-right':
          patch = edgePercentToLayerCenter(layer, canvasW, canvasH, { xPct: 100, yPct: 100 });
          break;
        case 'center-x':
          patch = edgePercentToLayerCenter(layer, canvasW, canvasH, { xPct: 50 });
          break;
        case 'center-y':
          patch = edgePercentToLayerCenter(layer, canvasW, canvasH, { yPct: 50 });
          break;
        case 'hoist':
          patch = { x: 0.25 };
          break;
        case 'fly':
          patch = { x: 0.75 };
          break;
        case 'canton':
          patch = { x: 0.22, y: 0.26 };
          break;
      }
      dispatch({ type: 'UPDATE_LAYER', id, patch });
    },
    [state.present.layers, state.present.ratioW, state.present.ratioH]
  );

  const undo = useCallback(() => dispatch({ type: 'UNDO' }), []);
  const redo = useCallback(() => dispatch({ type: 'REDO' }), []);
  const copyLayer = useCallback((id: string) => dispatch({ type: 'COPY_LAYER', id }), []);
  const pasteInternalLayer = useCallback(() => dispatch({ type: 'PASTE_INTERNAL_LAYER' }), []);
  const saveProject = useCallback(() => dispatch({ type: 'SAVE_PROJECT' }), []);
  const deleteSavedProject = useCallback((id: string) => dispatch({ type: 'DELETE_SAVED_PROJECT', id }), []);
  const addCustomRatio = useCallback(
    (ratioW: number, ratioH: number, note?: string) => {
      if (!Number.isFinite(ratioW) || !Number.isFinite(ratioH) || ratioW <= 0 || ratioH <= 0) {
        return false;
      }
      dispatch({ type: 'ADD_CUSTOM_RATIO', ratioW, ratioH, note });
      return true;
    },
    []
  );
  const deleteCustomRatio = useCallback((id: string) => dispatch({ type: 'DELETE_CUSTOM_RATIO', id }), []);

  const selectedLayer = state.present.layers.find((l) => l.id === state.selectedLayerId) ?? null;

  return {
    doc: state.present,
    selectedLayerId: state.selectedLayerId,
    selectedLayerIds: state.selectedLayerIds,
    selectedLayer,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    hasCopiedLayer: Boolean(state.clipboardLayer),
    savedProjects: state.savedProjects,
    customRatios: state.customRatios,
    selectLayer,
    toggleSelectLayer,
    groupSelectedLayers,
    ungroupSelectedLayers,
    moveLayersDelta,
    updateDocMeta,
    updateLayer,
    commitSnapshot,
    deleteLayer,
    duplicateLayer,
    reorderLayers,
    moveLayerStep,
    addDivisionLayer,
    setBaseDivision,
    addShapeLayer,
    addChargeLayer,
    addShieldLayer,
    addPatternLayer,
    addTextLayer,
    addSvgLayer,
    replaceLayerWithSvg,
    loadWikimediaFlagAsBase,
    importSvgAsFlagProject,
    loadPreset,
    loadDocument,
    resetBlankFlag,
    alignLayer,
    undo,
    redo,
    copyLayer,
    pasteInternalLayer,
    saveProject,
    deleteSavedProject,
    addCustomRatio,
    deleteCustomRatio,
    setCustomMask,
    updateCustomMask,
    matchRatioToMask,
    promoteSvgLayerToMask,
  };
}
