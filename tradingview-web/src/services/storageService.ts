import { DEFAULT_CHART_SETTINGS, type ChartSettings } from '@/types/chartSettings';
import type { Timeframe } from '@/types/market';

export type RightPanelTab = 'watchlist' | 'alerts' | 'objects' | 'trading' | null;

export interface WorkspaceState {
  symbol: string;
  timeframe: Timeframe;
  dark: boolean;
  chartType: 'candle' | 'line';
  ethEnabled: boolean;
  rightTab: RightPanelTab;
  settings: ChartSettings;
}

const STORAGE_KEY = 'tv_workspace_v1';

export const DEFAULT_WORKSPACE_STATE: WorkspaceState = {
  symbol: 'BTCUSDT',
  timeframe: '5m',
  dark: false,
  chartType: 'candle',
  ethEnabled: true,
  rightTab: 'watchlist',
  settings: DEFAULT_CHART_SETTINGS,
};

export function loadWorkspaceState(): WorkspaceState {
  if (typeof window === 'undefined') return DEFAULT_WORKSPACE_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_WORKSPACE_STATE;
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    return {
      ...DEFAULT_WORKSPACE_STATE,
      ...parsed,
      settings: {
        ...DEFAULT_CHART_SETTINGS,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return DEFAULT_WORKSPACE_STATE;
  }
}

export function saveWorkspaceState(partial: Partial<WorkspaceState>): void {
  if (typeof window === 'undefined') return;
  try {
    const current = loadWorkspaceState();
    const next: WorkspaceState = {
      ...current,
      ...partial,
      settings: partial.settings
        ? { ...current.settings, ...partial.settings }
        : current.settings,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private mode errors
  }
}
