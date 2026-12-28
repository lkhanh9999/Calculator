let audioCtx: AudioContext | null = null;
let listenersBound = false;

type TapKind = 'digit' | 'operator' | 'equals' | 'clear';

function getAudioContext(): AudioContext | null {
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioCtx || audioCtx.state === 'closed') {
    audioCtx = new AudioContextClass();
  }
  return audioCtx;
}

function bindUnlockListeners() {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;

  const ensureRunning = () => {
    try {
      const ctx = audioCtx;
      if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') {
        void ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore unlock errors
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      ensureRunning();
    }
  });
  window.addEventListener('focus', ensureRunning);
  window.addEventListener('pageshow', ensureRunning);
}

function scheduleClick(ctx: AudioContext, kind: TapKind) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  const freqMap: Record<TapKind, number> = {
    digit: 760,
    operator: 900,
    equals: 1020,
    clear: 560,
  };

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freqMap[kind], now);
  osc.frequency.exponentialRampToValueAtTime(240, now + 0.022);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.07, now + 0.0015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
  };
  osc.start(now);
  osc.stop(now + 0.028);
}

export function playTapFeedback(kind: TapKind = 'digit') {
  try {
    bindUnlockListeners();
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'running') {
      scheduleClick(ctx, kind);
      return;
    }

    // Handles both 'suspended' and iOS Safari 'interrupted' states
    void ctx
      .resume()
      .then(() => {
        if (ctx.state === 'running') {
          scheduleClick(ctx, kind);
        }
      })
      .catch(() => {
        // Ignore resume errors on restricted browsers
      });
  } catch {
    // Ignore audio errors on restricted devices
  }
}
