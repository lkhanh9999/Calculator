let audioCtx: AudioContext | null = null;

export function playTapFeedback(kind: 'digit' | 'operator' | 'equals' | 'clear' = 'digit') {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    const freqMap = {
      digit: 740,
      operator: 880,
      equals: 980,
      clear: 560,
    };

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqMap[kind], now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.022);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.026);
  } catch {
    // Ignore audio errors on restricted devices
  }
}
