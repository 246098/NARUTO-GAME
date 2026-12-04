export interface TTGlobal {
  getStorageSync?: (key: string) => string;
  setStorageSync?: (key: string, data: string) => void;
  removeStorageSync?: (key: string) => void;
  shareAppMessage?: (opts: { title: string; desc?: string }) => void;
  vibrateShort?: (opts?: { type?: 'light' | 'medium' | 'heavy' }) => void;
  showToast?: (opts: { title: string; icon?: string }) => void;
  createRewardedVideoAd?: (opts: { adUnitId: string }) => {
    show: () => Promise<void>;
    onClose: (cb: (res: { isEnded: boolean }) => void) => void;
    offClose?: (cb: (res: { isEnded: boolean }) => void) => void;
  };
  getSystemInfoSync?: () => {
    windowWidth: number;
    windowHeight: number;
    screenWidth?: number;
    screenHeight?: number;
    pixelRatio?: number;
    statusBarHeight?: number;
  };
  createCanvas?: () => any;
  createImage?: () => any;
  onTouchStart?: (cb: (e: any) => void) => void;
  onTouchMove?: (cb: (e: any) => void) => void;
  onTouchEnd?: (cb: (e: any) => void) => void;
  onTouchCancel?: (cb: (e: any) => void) => void;
}

declare global {
  interface Window {
    tt?: TTGlobal;
  }
}

export function getTT(): TTGlobal | undefined {
  try {
    const g = globalThis as unknown as { tt?: TTGlobal };
    if (g && g.tt) return g.tt;
  } catch {
    // ignore
  }
  try {
    if (typeof window !== 'undefined' && window.tt) return window.tt;
  } catch {
    // ignore
  }
  return undefined;
}

const SAVE_KEY = 'shinobi_lord_mini_save_v1';

let webAdHandler: ((title: string, rewardText: string, onComplete: () => void) => void) | null = null;

export function registerWebRewardAdHandler(
  handler: (title: string, rewardText: string, onComplete: () => void) => void
) {
  webAdHandler = handler;
}

export function isDouyinRuntime(): boolean {
  return typeof getTT() !== 'undefined';
}

export function saveGameRaw(json: string): void {
  try {
    const tt = getTT();
    if (tt?.setStorageSync) {
      tt.setStorageSync(SAVE_KEY, json);
      return;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SAVE_KEY, json);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadGameRaw(): string | null {
  try {
    const tt = getTT();
    if (tt?.getStorageSync) {
      const val = tt.getStorageSync(SAVE_KEY);
      return val || null;
    }
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(SAVE_KEY);
    }
    return null;
  } catch {
    return null;
  }
}

export function clearGameRaw(): void {
  try {
    const tt = getTT();
    if (tt?.removeStorageSync) {
      tt.removeStorageSync(SAVE_KEY);
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(SAVE_KEY);
    }
  } catch {
    // ignore
  }
}

export function vibrateLight(): void {
  try {
    const tt = getTT();
    if (tt?.vibrateShort) {
      tt.vibrateShort({ type: 'light' });
    }
  } catch {
    // ignore
  }
}

export function shareShinobiRecord(title: string): boolean {
  try {
    const tt = getTT();
    if (tt?.shareAppMessage) {
      tt.shareAppMessage({ title });
      return true;
    }
  } catch {
    // fallback
  }
  return false;
}

export function showRewardedAd(title: string, rewardText: string, onReward: () => void): void {
  const tt = getTT();
  if (tt?.createRewardedVideoAd) {
    try {
      const ad = tt.createRewardedVideoAd({ adUnitId: 'tt_rewarded_shinobi_01' });
      const handler = (res: { isEnded: boolean }) => {
        if (res?.isEnded) onReward();
        ad.offClose?.(handler);
      };
      ad.onClose(handler);
      ad.show().catch(() => {
        if (webAdHandler) webAdHandler(title, rewardText, onReward);
        else onReward();
      });
      return;
    } catch {
      // fallback to web modal
    }
  }
  if (webAdHandler) {
    webAdHandler(title, rewardText, onReward);
  } else {
    onReward();
  }
}
