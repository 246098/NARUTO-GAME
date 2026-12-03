import React, { useEffect, useState } from 'react';
import { Tv, CheckCircle2 } from 'lucide-react';

interface RewardAdModalProps {
  title: string;
  rewardText: string;
  onClaim: () => void;
  onCancel: () => void;
}

export const RewardAdModal: React.FC<RewardAdModalProps> = ({
  title,
  rewardText,
  onClaim,
  onCancel,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(3);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  return (
    <div className="modal-backdrop">
      <div className="modal-sheet" style={{ maxWidth: 340, textAlign: 'center' }}>
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: '50%',
            background: 'rgba(245, 158, 11, 0.16)',
            border: '1px solid #f59e0b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 10px',
            color: '#fbbf24',
          }}
        >
          {secondsLeft > 0 ? <Tv size={26} /> : <CheckCircle2 size={28} color="#10b981" />}
        </div>
        <div style={{ fontSize: 15, fontWeight: 800, color: '#fef3c7', marginBottom: 4 }}>
          {title}
        </div>
        <div style={{ fontSize: 12, color: '#cbd5e1', marginBottom: 12 }}>
          抖音小游戏激励视频模拟通道 · 奖励：<strong style={{ color: '#fbbf24' }}>{rewardText}</strong>
        </div>

        <div
          style={{
            background: 'rgba(0,0,0,0.4)',
            borderRadius: 10,
            padding: '12px 10px',
            marginBottom: 14,
            border: '1px dashed rgba(245, 158, 11, 0.3)',
            fontSize: 12,
            color: '#94a3b8',
          }}
        >
          {secondsLeft > 0
            ? `忍界秘传广告播放中…… (${secondsLeft}s)`
            : '观看完成！可立即领取激励奖励'}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-ghost" style={{ flex: 1 }} onClick={onCancel}>
            放弃奖励
          </button>
          <button
            className="btn-gold"
            style={{ flex: 1.4 }}
            disabled={secondsLeft > 0}
            onClick={onClaim}
          >
            {secondsLeft > 0 ? `等待 (${secondsLeft}s)` : '领取奖励'}
          </button>
        </div>
      </div>
    </div>
  );
};
