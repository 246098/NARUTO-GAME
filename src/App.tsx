import { useEffect, useRef, useState } from 'react';
import { NINJA_MAP } from './data/ninjas';
import { GameState } from './data/types';
import { sound } from './engine/sound';
import { createInitialGameState, loadInitialState, persistState } from './engine/store';
import { applyRegen } from './engine/progression';
import { clearGameRaw, registerWebRewardAdHandler } from './platform/douyin';
import { AmbientParticles } from './components/AmbientParticles';
import { BottomNav, NavTab } from './components/BottomNav';
import { TopBar } from './components/TopBar';
import { RewardAdModal } from './components/RewardAdModal';
import { HomeScreen, NavigateOptions } from './screens/HomeScreen';
import { LineupScreen } from './screens/LineupScreen';
import { BagScreen } from './screens/BagScreen';
import { CampaignScreen } from './screens/CampaignScreen';
import { TreasureScreen } from './screens/TreasureScreen';
import { NationalWarScreen } from './screens/NationalWarScreen';
import { ShopScreen } from './screens/ShopScreen';

export function App() {
  const [state, setState] = useState<GameState>(() => loadInitialState());
  const [tab, setTab] = useState<NavTab>('home');
  const [treasureSubTab, setTreasureSubTab] = useState<'snatch' | 'arena'>('snatch');
  const [shopSubTab, setShopSubTab] = useState<'gacha' | 'items'>('gacha');
  const [lineupSlot, setLineupSlot] = useState<number>(0);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const [adModal, setAdModal] = useState<{
    title: string;
    rewardText: string;
    onComplete: () => void;
  } | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    sound.muted = state.muted;
    persistState(state);
  }, [state]);

  useEffect(() => {
    registerWebRewardAdHandler((title, rewardText, onComplete) => {
      setAdModal({ title, rewardText, onComplete });
    });
    const timer = window.setInterval(() => {
      setState((prev) => applyRegen(prev));
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const handleToggleMute = () => {
    setState((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const handleResetSave = () => {
    clearGameRaw();
    const fresh = createInitialGameState();
    setState(fresh);
    setTab('home');
    showToast('已重置存档，重新开启忍界征程！');
  };

  const navigateTo = (nextTab: NavTab, opts?: NavigateOptions) => {
    sound.playTap();
    if (opts?.treasureSubTab) setTreasureSubTab(opts.treasureSubTab);
    if (opts?.shopSubTab) setShopSubTab(opts.shopSubTab);
    if (typeof opts?.lineupSlot === 'number') setLineupSlot(opts.lineupSlot);
    setTab(nextTab);
  };

  const hasTreasureSynthReady = Object.values(state.treasureFragments).some((arr) =>
    arr.every((c) => c >= 1)
  );
  const hasNinjaFragReady = Object.entries(state.ninjaFragments).some(([tid, cnt]) => {
    const tpl = NINJA_MAP[tid];
    return Boolean(tpl && cnt >= tpl.fragmentsNeeded);
  });

  return (
    <div className="app-viewport">
      <div className="mobile-shell">
        {tab !== 'home' && <AmbientParticles />}
        <TopBar
          state={state}
          isHome={tab === 'home'}
          onToggleMute={handleToggleMute}
          onOpenFeed={() => navigateTo('war')}
        />

        {toast && <div className="toast-banner">{toast}</div>}

        <main className={tab === 'home' ? 'home-stage-main' : 'scroll-content'}>
          {tab === 'home' && (
            <HomeScreen
              state={state}
              setState={setState}
              onNavigate={navigateTo}
              onToast={showToast}
              onResetSave={handleResetSave}
            />
          )}
          {tab === 'lineup' && (
            <LineupScreen
              state={state}
              setState={setState}
              onToast={showToast}
              initialSlot={lineupSlot}
            />
          )}
          {tab === 'bag' && (
            <BagScreen
              state={state}
              setState={setState}
              onNavigate={(nextTab) => navigateTo(nextTab)}
              onToast={showToast}
            />
          )}
          {tab === 'campaign' && (
            <CampaignScreen state={state} setState={setState} onToast={showToast} />
          )}
          {tab === 'treasure' && (
            <TreasureScreen
              state={state}
              setState={setState}
              onToast={showToast}
              initialSubTab={treasureSubTab}
            />
          )}
          {tab === 'war' && (
            <NationalWarScreen state={state} setState={setState} onToast={showToast} />
          )}
          {tab === 'shop' && (
            <ShopScreen
              state={state}
              setState={setState}
              onToast={showToast}
              initialSubTab={shopSubTab}
            />
          )}
        </main>

        <BottomNav
          active={tab}
          onChange={(nextTab) => navigateTo(nextTab)}
          badges={{
            bag: hasNinjaFragReady,
            treasure: hasTreasureSynthReady,
            shop: state.recruitTokens > 0,
          }}
        />

        {adModal && (
          <RewardAdModal
            title={adModal.title}
            rewardText={adModal.rewardText}
            onClaim={() => {
              const fn = adModal.onComplete;
              setAdModal(null);
              fn();
            }}
            onCancel={() => setAdModal(null)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
