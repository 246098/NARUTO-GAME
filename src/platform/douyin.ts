interface TTGlobal {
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
  getSystemInfoSync?: () => { windowWidth: number; windowHeight: number; statusBarHeight?: number };
}

declare global {
  interface Window {
    tt?: TTGlobal;
  }
}

const SAVE_KEY = 'shinobi_lord_mini_save_v1';

let webAdHandler: ((title: string, rewardText: string, onComplete: () => void) => void) | null = null;

export function registerWebRewardAdHandler(
  handler: (title: string, rewardText: string, onComplete: () => void) => void
) {
  webAdHandler = handler;
}

export function isDouyinRuntime(): boolean {
  return typeof window !== 'undefined' && typeof window.tt !== 'undefined';
}

export function saveGameRaw(json: string): void {
  try {
    if (isDouyinRuntime() && window.tt?.setStorageSync) {
      window.tt.setStorageSync(SAVE_KEY, json);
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
    if (isDouyinRuntime() && window.tt?.getStorageSync) {
      const val = window.tt.getStorageSync(SAVE_KEY);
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
    if (isDouyinRuntime() && window.tt?.removeStorageSync) {
      window.tt.removeStorageSync(SAVE_KEY);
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
    if (isDouyinRuntime() && window.tt?.vibrateShort) {
      window.tt.vibrateShort({ type: 'light' });
    }
  } catch {
    // ignore
  }
}

export function shareShinobiRecord(title: string): boolean {
  try {
    if (isDouyinRuntime() && window.tt?.shareAppMessage) {
      window.tt.shareAppMessage({ title });
      return true;
    }
  } catch {
    // fallback
  }
  return false;
}

export function showRewardedAd(title: string, rewardText: string, onReward: () => void): void {
  if (isDouyinRuntime() && window.tt?.createRewardedVideoAd) {
    try {
      const ad = window.tt.createRewardedVideoAd({ adUnitId: 'tt_rewarded_shinobi_01' });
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
