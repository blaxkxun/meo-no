import type { SfxEvent } from '@meo-no/shared';

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let muted = false;

const MUTE_KEY = 'meo_no_sfx_muted_v1';
try {
  muted = localStorage.getItem(MUTE_KEY) === '1';
} catch {
  // Ignore
}

export function isSfxMuted(): boolean {
  return muted;
}

export function setSfxMuted(next: boolean): void {
  muted = next;
  try {
    localStorage.setItem(MUTE_KEY, next ? '1' : '0');
  } catch {
    // Ignore
  }
}

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = ctx.sampleRate * 1.0;
  const buf = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buf;
  return buf;
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.1,
  delay = 0,
  endFreq?: number
): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(20, freq), now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.015, duration * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

function filteredNoise(
  duration: number,
  startFreq: number,
  endFreq: number,
  q = 2.5,
  volume = 0.15,
  delay = 0,
  filterType: BiquadFilterType = 'bandpass'
): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.Q.setValueAtTime(q, now);
  filter.frequency.setValueAtTime(Math.max(40, startFreq), now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.025, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + duration + 0.03);
}

/**
 * Distinct, bespoke synthesized Web Audio sound effects for every action in Mèo Nổ:
 * - card_draw: Tiếng sột soạt rút bài giấy
 * - see_future: Tiếng tiên tri huyền bí (oracle shimmer)
 * - attack: Tiếng đao kiếm va chạm sắc lẹm
 * - counter: Tiếng khiên kim loại đỡ đòn vang dội
 * - steal: Tiếng gian tà lén lút
 * - favor: Tiếng kêu meo đáng thương cầu xin
 * - skip: Tiếng gió vút "whosh"
 * - alter_future: Tiếng phép thuật thần bí (arcane spell harp)
 * - annoy: Tiếng yêu tinh cười khẹc + bám chặt vào lá bài
 * - nope: Tiếng từ chối đanh gọn
 */
export function playSfx(event: SfxEvent, intensity = 1): void {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;

  switch (event) {
    // 1. Rút bài — Tiếng sột soạt trượt lá bài
    case 'card_draw':
      filteredNoise(0.11, 1300, 3200, 1.8, 0.22, 0, 'bandpass');
      filteredNoise(0.07, 2600, 1500, 2.2, 0.12, 0.06, 'highpass');
      break;

    // 2. Nhìn tương lai — Tiếng tiên tri huyền ảo (Oracle mystical chime)
    case 'see_future':
    case 'future': {
      const oracleNotes = [587.33, 739.99, 880, 1174.66]; // D5 - F#5 - A5 - D6
      oracleNotes.forEach((n, idx) => {
        tone(n, 0.48, 'sine', 0.09, idx * 0.085);
        tone(n * 1.006, 0.44, 'triangle', 0.045, idx * 0.085 + 0.015);
      });
      break;
    }

    // 3. Tấn công — Tiếng đao kiếm tuốt vỏ & chém liên hoàn theo số cộng dồn!
    case 'attack': {
      const hits = Math.max(1, Math.min(8, Math.round(intensity)));
      for (let i = 0; i < hits; i++) {
        const d = i * 0.095;
        const pitchScale = 1 + i * 0.075;
        const volBoost = Math.min(1.25, 1 + (hits - 1) * 0.05);
        filteredNoise(0.14, 2100 * pitchScale, 6500, 4.2, 0.22 * volBoost, d, 'bandpass');
        tone(1920 * pitchScale, 0.2, 'sawtooth', 0.065 * volBoost, d + 0.015, 1320 * pitchScale);
        tone(2720 * pitchScale, 0.23, 'triangle', 0.08 * volBoost, d + 0.025, 2080 * pitchScale);
        tone(3460 * pitchScale, 0.18, 'sine', 0.065 * volBoost, d + 0.03, 2820 * pitchScale);
      }
      if (hits >= 3) {
        // Extra heavy power impact thud on high stacked combo attacks!
        tone(110, 0.28, 'triangle', 0.22, (hits - 1) * 0.095, 48);
      }
      break;
    }

    // 4. Phản đòn — Tiếng khiên sắt đỡ đòn vang dội + chuỗi phản kiếm theo mức cộng dồn!
    case 'counter': {
      const hits = Math.max(1, Math.min(8, Math.round(intensity)));
      // Heavy shield block impact first
      tone(155, 0.26, 'triangle', 0.22, 0, 72);
      tone(580, 0.44, 'square', 0.09, 0.01, 560);
      tone(874, 0.4, 'triangle', 0.1, 0.015, 855);
      tone(1320, 0.34, 'sine', 0.08, 0.02, 1280);
      filteredNoise(0.08, 1200, 400, 2.0, 0.15, 0, 'bandpass');

      // Additional cascading metallic counter-rings when reflecting stacked attacks!
      for (let i = 1; i < hits; i++) {
        const d = i * 0.095 + 0.05;
        const p = 1 + i * 0.08;
        tone(620 * p, 0.22, 'triangle', 0.085, d, 840 * p);
        tone(1420 * p, 0.18, 'sine', 0.065, d + 0.015, 1180 * p);
        filteredNoise(0.1, 2400 * p, 5600, 3.8, 0.15, d, 'bandpass');
      }
      break;
    }

    // 5. Trộm cắp — Tiếng gian tà lén lút rón rén + cười khẩy
    case 'steal': {
      const sneak = [659.25, 622.25, 587.33, 554.37]; // E5 - D#5 - D5 - C#5 chromatic creep
      sneak.forEach((f, idx) => {
        tone(f, 0.075, 'triangle', 0.09, idx * 0.072, f * 0.96);
      });
      tone(783.99, 0.09, 'sawtooth', 0.07, 0.31, 987.77);
      tone(1046.5, 0.11, 'square', 0.06, 0.39, 932.33);
      break;
    }

    // 6. Xin xỏ — Tiếng kêu meo đáng thương cầu xin
    case 'favor': {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(720, now);
      osc.frequency.linearRampToValueAtTime(920, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(510, now + 0.48);

      lfo.frequency.setValueAtTime(7.5, now);
      lfoGain.gain.setValueAtTime(18, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.52);
      lfo.stop(now + 0.52);
      break;
    }

    // 7. Skip — Tiếng gió vút "whosh"
    case 'skip':
      filteredNoise(0.26, 280, 2600, 1.5, 0.25, 0, 'bandpass');
      filteredNoise(0.2, 2400, 320, 1.8, 0.18, 0.09, 'bandpass');
      break;

    // 8. Thao túng tương lai — Tiếng phép thuật huyền thoại (Arcane spellcast harp)
    case 'alter_future': {
      const magicScale = [523.25, 587.33, 659.25, 739.99, 783.99, 987.77, 1046.5, 1318.51];
      magicScale.forEach((f, idx) => {
        tone(f, 0.52, 'sine', 0.085, idx * 0.052);
        tone(f * 2, 0.34, 'triangle', 0.038, idx * 0.052 + 0.02);
      });
      filteredNoise(0.32, 3200, 7200, 5.0, 0.08, 0.12, 'bandpass');
      break;
    }

    // 8b. Nhân Bản — Tiếng gương pha lê tách đôi ngân vang (Crystalline mirror-clone shimmer)
    case 'copies': {
      const mirrorChord = [659.25, 987.77, 1318.51, 1567.98]; // E5 - B5 - E6 - G6
      mirrorChord.forEach((f, idx) => {
        // Primary crystalline bell
        tone(f, 0.44, 'sine', 0.085, idx * 0.055);
        // Twin mirrored echo voice (slightly detuned & delayed)
        tone(f * 1.005, 0.42, 'triangle', 0.055, idx * 0.055 + 0.075);
      });
      filteredNoise(0.24, 4200, 8200, 6.0, 0.07, 0.06, 'bandpass');
      break;
    }

    // 8c. Trả Giá — Tiếng kèn & cán cân định mệnh hoàng kim hoành tráng (Imperial Fate Bargain)
    case 'bargain': {
      // Deep resonant imperial brass fifth foundation (D3 + A3)
      tone(146.83, 0.68, 'sawtooth', 0.11, 0, 145.5);
      tone(220.0, 0.64, 'triangle', 0.13, 0.02, 219);
      // Heavy golden scale strike impact
      tone(440, 0.24, 'square', 0.07, 0.01, 435);
      // Ascending liquid-gold harmonic cascade (D5 - F#5 - A5 - C#6 - D6 - F#6)
      const goldCascade = [587.33, 739.99, 880, 1108.73, 1174.66, 1479.98];
      goldCascade.forEach((f, idx) => {
        tone(f, 0.56, 'sine', 0.085, 0.06 + idx * 0.058);
        tone(f * 1.5, 0.34, 'triangle', 0.038, 0.08 + idx * 0.058);
      });
      filteredNoise(0.36, 2600, 7600, 4.5, 0.09, 0.08, 'bandpass');
      break;
    }

    // 8d. Siêu Mèo Thường — Dàn đồng ca nhiều tiếng mèo kêu vang vọng (Echoing Multi-Cat Chorus + Royal Shimmer)
    case 'super_cat': {
      // Subtle warm royal shimmer underneath
      const shimmer = [523.25, 659.25, 783.99, 1046.5];
      shimmer.forEach((f, idx) => {
        tone(f, 0.55, 'triangle', 0.055, idx * 0.065);
      });

      // Build a real Web Audio echoing hall bus (dual feedback delay taps with warm high-cut damping)
      const chorusBus = ctx.createGain();
      chorusBus.gain.setValueAtTime(0.95, ctx.currentTime);
      chorusBus.connect(ctx.destination);

      const echo1 = ctx.createDelay(1.0);
      echo1.delayTime.setValueAtTime(0.21, ctx.currentTime);
      const echo2 = ctx.createDelay(1.0);
      echo2.delayTime.setValueAtTime(0.36, ctx.currentTime);

      const echoFilter = ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.setValueAtTime(2400, ctx.currentTime);

      const fb1 = ctx.createGain();
      fb1.gain.setValueAtTime(0.46, ctx.currentTime);
      const fb2 = ctx.createGain();
      fb2.gain.setValueAtTime(0.34, ctx.currentTime);

      const wetGain = ctx.createGain();
      wetGain.gain.setValueAtTime(0.62, ctx.currentTime);

      chorusBus.connect(echo1);
      chorusBus.connect(echo2);
      echo1.connect(echoFilter);
      echo2.connect(echoFilter);
      echoFilter.connect(wetGain);
      wetGain.connect(ctx.destination);
      // Feedback loops for lush echoing hall decay
      echoFilter.connect(fb1);
      fb1.connect(echo1);
      echoFilter.connect(fb2);
      fb2.connect(echo2);

      // Helper to synthesize an expressive formant-shaped feline "Meee-ooow!"
      const scheduleCatVoice = (
        offsetSec: number,
        baseHz: number,
        peakHz: number,
        endHz: number,
        dur: number,
        vol: number,
        vibratoHz: number
      ) => {
        const t0 = ctx.currentTime + offsetSec;
        const mainOsc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const overGain = ctx.createGain();
        const vib = ctx.createOscillator();
        const vibDepth = ctx.createGain();
        const formant = ctx.createBiquadFilter();
        const env = ctx.createGain();

        mainOsc.type = 'sawtooth';
        overtone.type = 'triangle';

        mainOsc.frequency.setValueAtTime(baseHz, t0);
        mainOsc.frequency.exponentialRampToValueAtTime(peakHz, t0 + dur * 0.3);
        mainOsc.frequency.linearRampToValueAtTime(peakHz * 0.96, t0 + dur * 0.52);
        mainOsc.frequency.exponentialRampToValueAtTime(endHz, t0 + dur);

        overtone.frequency.setValueAtTime(baseHz * 2, t0);
        overtone.frequency.exponentialRampToValueAtTime(peakHz * 2, t0 + dur * 0.3);
        overtone.frequency.exponentialRampToValueAtTime(endHz * 2, t0 + dur);
        overGain.gain.setValueAtTime(0.28, t0);

        vib.frequency.setValueAtTime(vibratoHz, t0);
        vibDepth.gain.setValueAtTime(baseHz * 0.032, t0);
        vib.connect(vibDepth);
        vibDepth.connect(mainOsc.frequency);

        // Sweeping feline vowel formant ("m" -> "ee" -> "aa" -> "ow")
        formant.type = 'bandpass';
        formant.Q.setValueAtTime(3.4, t0);
        formant.frequency.setValueAtTime(baseHz * 1.7, t0);
        formant.frequency.exponentialRampToValueAtTime(peakHz * 2.15, t0 + dur * 0.32);
        formant.frequency.exponentialRampToValueAtTime(endHz * 1.55, t0 + dur);

        env.gain.setValueAtTime(0.0008, t0);
        env.gain.linearRampToValueAtTime(vol, t0 + dur * 0.16);
        env.gain.setValueAtTime(vol * 0.9, t0 + dur * 0.52);
        env.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

        mainOsc.connect(formant);
        overtone.connect(overGain);
        overGain.connect(formant);
        formant.connect(env);
        env.connect(chorusBus);

        mainOsc.start(t0);
        overtone.start(t0);
        vib.start(t0);
        mainOsc.stop(t0 + dur + 0.04);
        overtone.stop(t0 + dur + 0.04);
        vib.stop(t0 + dur + 0.04);
      };

      // 5 distinct staggered cat voices echoing together in a grand royal cat chorus!
      // 1. Lead Emperor Cat (bold proud mid-high meow)
      scheduleCatVoice(0.02, 540, 980, 590, 0.52, 0.19, 8.2);
      // 2. High Kitten soprano ("Mew!")
      scheduleCatVoice(0.11, 780, 1340, 860, 0.36, 0.13, 10.5);
      // 3. Chubby Bass Cat (deep resonant "Mrooow")
      scheduleCatVoice(0.17, 340, 610, 360, 0.58, 0.16, 6.4);
      // 4. Playful Harmony Cat #4
      scheduleCatVoice(0.28, 630, 1140, 680, 0.44, 0.14, 9.0);
      // 5. Answering Distant Soprano Cat #5
      scheduleCatVoice(0.41, 720, 1260, 740, 0.42, 0.12, 9.6);

      // Cleanly fade & release cyclic echo bus after hall decay (~2.6s) to prevent audio-graph buildup
      const releaseAt = ctx.currentTime + 2.55;
      wetGain.gain.setValueAtTime(0.62, releaseAt - 0.35);
      wetGain.gain.exponentialRampToValueAtTime(0.0005, releaseAt);
      fb1.gain.setValueAtTime(0.46, releaseAt - 0.25);
      fb1.gain.linearRampToValueAtTime(0, releaseAt);
      fb2.gain.setValueAtTime(0.34, releaseAt - 0.25);
      fb2.gain.linearRampToValueAtTime(0, releaseAt);
      window.setTimeout(() => {
        try {
          chorusBus.disconnect();
          echo1.disconnect();
          echo2.disconnect();
          echoFilter.disconnect();
          fb1.disconnect();
          fb2.disconnect();
          wetGain.disconnect();
        } catch {
          // Already released
        }
      }, 2750);
      break;
    }

    // 9. Quấy rối — Tiếng yêu tinh cười khúc khích + bám chặt khóa bài
    case 'annoy':
    case 'lock': {
      // Mischievous goblin cackle stutters
      const cackle = [
        [640, 890, 0],
        [720, 560, 0.075],
        [760, 1020, 0.15],
        [680, 480, 0.22],
      ];
      for (const [f1, f2, d] of cackle) {
        tone(f1, 0.068, 'sawtooth', 0.085, d, f2);
      }
      // Heavy goblin latch / shackle snap onto the card
      tone(340, 0.09, 'square', 0.11, 0.3, 140);
      filteredNoise(0.06, 2600, 900, 3.5, 0.16, 0.3, 'bandpass');
      break;
    }

    // 10. Nope — Âm thanh từ chối đanh gọn (Access Denied / Buzzer)
    case 'nope':
      tone(310, 0.12, 'sawtooth', 0.14, 0, 220);
      tone(295, 0.12, 'square', 0.08, 0, 210);
      tone(195, 0.24, 'sawtooth', 0.15, 0.13, 125);
      tone(185, 0.24, 'square', 0.09, 0.13, 118);
      break;

    case 'card_play':
      filteredNoise(0.07, 1600, 800, 1.5, 0.14, 0, 'bandpass');
      tone(310, 0.065, 'triangle', 0.09, 0, 480);
      break;

    case 'shuffle': {
      // Authentic 3-phase casino riffle-and-bridge card shuffle!
      // Phase 1: Crisp thumb riffle cascade (14 rapid ascending paper snaps)
      for (let i = 0; i < 14; i++) {
        const d = i * 0.029;
        const freq = 1350 + i * 210;
        filteredNoise(0.032, freq, freq * 1.45, 2.4, 0.17, d, 'bandpass');
        tone(220 + i * 26, 0.022, 'triangle', 0.035, d, 140);
      }
      // Phase 2: Silky bridge waterfall cascade (12 descending interleaved flutters)
      for (let i = 0; i < 12; i++) {
        const d = 0.44 + i * 0.032;
        const freq = 3600 - i * 165;
        filteredNoise(0.036, freq, freq * 0.72, 2.1, 0.15, d, 'bandpass');
      }
      // Phase 3: Crisp deck square-up wooden table thump & paper snap
      tone(148, 0.11, 'triangle', 0.16, 0.87, 64);
      filteredNoise(0.06, 1800, 620, 1.6, 0.19, 0.87, 'bandpass');
      break;
    }

    case 'explode': {
      // EPIC multi-stage Exploding Kitten detonation + harmonious iconic Cat "MEEE-OWWW!"
      // 1. Sharp ignition crack & spark snap
      filteredNoise(0.08, 4200, 1200, 1.4, 0.34, 0, 'highpass');
      tone(520, 0.09, 'sawtooth', 0.2, 0, 95);

      // 2. Massive sub-bass shockwave + booming explosion roar
      tone(125, 1.15, 'sine', 0.34, 0.02, 22);
      tone(98, 1.0, 'sawtooth', 0.21, 0.03, 24);
      filteredNoise(1.5, 2200, 68, 0.85, 0.36, 0.02, 'lowpass');

      // 3. Secondary shockwave rumble & fiery debris crackles
      tone(74, 0.85, 'triangle', 0.24, 0.24, 20);
      filteredNoise(0.55, 1400, 180, 1.1, 0.22, 0.22, 'bandpass');
      filteredNoise(0.32, 2800, 420, 1.8, 0.15, 0.45, 'bandpass');
      filteredNoise(0.28, 1900, 300, 2.0, 0.12, 0.72, 'bandpass');
      filteredNoise(0.38, 1200, 150, 1.2, 0.09, 0.98, 'lowpass');

      // 4. Expressive formant-filtered Cat "MEEE-OOOWWW!" blending seamlessly with the blast!
      const meowStart = ctx.currentTime + 0.06;
      const vocalMain = ctx.createOscillator();
      const vocalHarm = ctx.createOscillator();
      const vibLfo = ctx.createOscillator();
      const vibGain = ctx.createGain();
      const formant = ctx.createBiquadFilter();
      const meowGain = ctx.createGain();
      const harmGain = ctx.createGain();

      // Natural feline vocal wave: rich sawtooth + warm triangle harmonic
      vocalMain.type = 'sawtooth';
      vocalHarm.type = 'triangle';

      // Pitch contour: "M" (560Hz) -> alarmed rise "EE" (1140Hz) -> peak (1240Hz) -> falling wail "OOWW" (430Hz)
      vocalMain.frequency.setValueAtTime(560, meowStart);
      vocalMain.frequency.exponentialRampToValueAtTime(1140, meowStart + 0.14);
      vocalMain.frequency.linearRampToValueAtTime(1240, meowStart + 0.28);
      vocalMain.frequency.exponentialRampToValueAtTime(640, meowStart + 0.62);
      vocalMain.frequency.exponentialRampToValueAtTime(420, meowStart + 0.94);

      vocalHarm.frequency.setValueAtTime(1120, meowStart);
      vocalHarm.frequency.exponentialRampToValueAtTime(2280, meowStart + 0.14);
      vocalHarm.frequency.linearRampToValueAtTime(2480, meowStart + 0.28);
      vocalHarm.frequency.exponentialRampToValueAtTime(840, meowStart + 0.94);

      // Lively cat throat vibrato (9.5Hz)
      vibLfo.frequency.setValueAtTime(9.5, meowStart);
      vibGain.gain.setValueAtTime(28, meowStart);
      vibLfo.connect(vibGain);
      vibGain.connect(vocalMain.frequency);

      // Vowel formant filter sweeping "M -> EE -> AA -> OO"
      formant.type = 'bandpass';
      formant.Q.setValueAtTime(3.6, meowStart);
      formant.frequency.setValueAtTime(920, meowStart);
      formant.frequency.exponentialRampToValueAtTime(2150, meowStart + 0.18);
      formant.frequency.exponentialRampToValueAtTime(1450, meowStart + 0.45);
      formant.frequency.exponentialRampToValueAtTime(680, meowStart + 0.94);

      // Smooth envelope riding warmly over the explosion boom
      meowGain.gain.setValueAtTime(0.0008, meowStart);
      meowGain.gain.linearRampToValueAtTime(0.24, meowStart + 0.09);
      meowGain.gain.setValueAtTime(0.22, meowStart + 0.34);
      meowGain.gain.exponentialRampToValueAtTime(0.0008, meowStart + 0.98);

      harmGain.gain.setValueAtTime(0.32, meowStart);

      vocalMain.connect(formant);
      vocalHarm.connect(harmGain);
      harmGain.connect(formant);
      formant.connect(meowGain);
      meowGain.connect(ctx.destination);

      vocalMain.start(meowStart);
      vocalHarm.start(meowStart);
      vibLfo.start(meowStart);
      vocalMain.stop(meowStart + 1.02);
      vocalHarm.stop(meowStart + 1.02);
      vibLfo.stop(meowStart + 1.02);
      break;
    }

    case 'defuse':
      tone(440, 0.1, 'triangle', 0.11, 0);
      tone(554.37, 0.1, 'triangle', 0.11, 0.09);
      tone(659.25, 0.12, 'triangle', 0.12, 0.18);
      tone(880, 0.26, 'sine', 0.13, 0.27);
      break;

    case 'turn':
      tone(587.33, 0.08, 'sine', 0.07, 0);
      tone(783.99, 0.11, 'sine', 0.07, 0.08);
      break;

    case 'win':
      tone(523.25, 0.12, 'triangle', 0.12, 0);
      tone(659.25, 0.12, 'triangle', 0.12, 0.11);
      tone(783.99, 0.12, 'triangle', 0.12, 0.22);
      tone(1046.5, 0.4, 'triangle', 0.14, 0.33);
      break;

    case 'error':
      tone(185, 0.1, 'sawtooth', 0.13, 0, 150);
      tone(135, 0.17, 'square', 0.13, 0.11, 100);
      break;

    case 'timeout':
      tone(880, 0.09, 'square', 0.1, 0);
      tone(660, 0.09, 'square', 0.1, 0.11);
      tone(440, 0.18, 'sawtooth', 0.12, 0.22, 220);
      break;

    case 'bomb_drawn':
      tone(780, 0.08, 'sawtooth', 0.14, 0, 520);
      tone(520, 0.09, 'square', 0.13, 0.09, 880);
      break;

    case 'emoji':
      // Cute bubble pop chime
      tone(540, 0.075, 'sine', 0.085, 0, 920);
      break;

    case 'chat':
      // Crisp, subtle retro arcade chat message blip
      tone(740, 0.045, 'square', 0.032, 0);
      tone(988, 0.06, 'triangle', 0.048, 0.042);
      break;
  }
}

/**
 * Crisp rhythmic bomb countdown tick-tock sound played while BOMB_DEFUSE is counting down.
 */
export function playBombTick(isTock: boolean, urgent = false): void {
  if (muted) return;
  const freq = urgent ? (isTock ? 1120 : 1420) : isTock ? 760 : 980;
  tone(freq, 0.055, 'square', urgent ? 0.11 : 0.085, 0, freq * 0.72);
}
