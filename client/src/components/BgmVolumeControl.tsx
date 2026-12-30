import { useState } from 'react';
import { Music } from 'lucide-react';

interface BgmVolumeControlProps {
  volume: number; // 0..1
  onChange: (next: number) => void;
}

/**
 * Compact header BGM music volume slider + quick mute toggle.
 */
export function BgmVolumeControl({ volume, onChange }: BgmVolumeControlProps) {
  const [lastNonZero, setLastNonZero] = useState(volume > 0 ? volume : 0.35);
  const pct = Math.round(volume * 100);

  const toggleMute = () => {
    if (volume > 0) {
      setLastNonZero(volume);
      onChange(0);
    } else {
      onChange(lastNonZero || 0.35);
    }
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="flex items-center gap-1.5 rounded-lg border-2 border-black bg-zinc-800/95 px-2 py-1 shadow-[2px_2px_0_#000]"
      title={`Nhạc nền: ${pct}%`}
    >
      <button
        type="button"
        onClick={toggleMute}
        className={[
          'flex items-center justify-center transition cursor-pointer',
          volume > 0 ? 'text-amber-300 hover:text-amber-200' : 'text-zinc-500 hover:text-zinc-300',
        ].join(' ')}
        title={volume > 0 ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
      >
        <Music className="w-3.5 h-3.5" />
      </button>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={pct}
        onChange={(e) => {
          const val = Number(e.target.value) / 100;
          if (val > 0) setLastNonZero(val);
          onChange(val);
        }}
        aria-label="Âm lượng nhạc nền"
        className="w-14 sm:w-20 h-1.5 accent-amber-400 cursor-pointer"
      />
      <span className="hidden sm:inline font-pixel text-[10px] text-amber-200 w-7 text-right">
        {pct}%
      </span>
    </div>
  );
}
