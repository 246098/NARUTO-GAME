import { useEffect, useRef, useState } from 'react';
import { GameState } from './data/types';
import { sound } from './engine/sound';
import { createInitialGameState, loadInitialState, persistState } from './engine/store';
import { applyRegen } from './engine/progression';
import { clearGameRaw, registerWebRewardAdHandler } from './platform/douyin';
import { AmbientParticles } from './components/AmbientParticles';
import { BottomNav, NavTab } from './components/BottomNav';
import { TopBar } from './components/TopBar';
import { RewardAdModal } from './components/RewardAdModal';
import { HomeScreen } from './screens/HomeScreen';
import { LineupScreen } from './screens/LineupScreen';
import { CampaignScreen } from './screens/CampaignScreen';
import { TreasureScreen } from './screens/TreasureScreen';
import { NationalWarScreen } from './screens/NationalWarScreen';
import { ShopScreen } from './screens/ShopScreen';

export function App() {
  const [state, setState] = useState<GameState>(() => loadInitialState());
  const [tab, setTab] = useState<NavTab>('home');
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

  const hasTreasureSynthReady = Object.values(state.treasureFragments).some((arr) =>
    arr.every((c) => c >= 1)
  );

  return (
    <div className="app-viewport">
      <div className="mobile-shell">
        <AmbientParticles />
        <TopBar state={state} onToggleMute={handleToggleMute} />

        {toast && <div className="toast-banner">{toast}</div>}

        <main className="scroll-content">
          {tab === 'home' && (
            <HomeScreen
              state={state}
              setState={setState}
              onNavigate={(nextTab) => {
                sound.playTap();
                setTab(nextTab);
              }}
              onToast={showToast}
              onResetSave={handleResetSave}
            />
          )}
          {tab === 'lineup' && (
            <LineupScreen state={state} setState={setState} onToast={showToast} />
          )}
          {tab === 'campaign' && (
            <CampaignScreen state={state} setState={setState} onToast={showToast} />
          )}
          {tab === 'treasure' && (
            <TreasureScreen state={state} setState={setState} onToast={showToast} />
          )}
          {tab === 'war' && (
            <NationalWarScreen state={state} setState={setState} onToast={showToast} />
          )}
          {tab === 'shop' && (
            <ShopScreen state={state} setState={setState} onToast={showToast} />
          )}
        </main>

        <BottomNav
          active={tab}
          onChange={(nextTab) => {
            sound.playTap();
            setTab(nextTab);
          }}
          badges={{
            treasure: hasTreasureSynthReady,
            war: !state.village,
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
