type Sound = 'click' | 'type' | 'correct' | 'wrong';
let context: AudioContext | null = null;

export function playSound(sound: Sound) {
  if (typeof window === 'undefined') return;
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') void context.resume();
    const notes = sound === 'correct' ? [523, 659, 784] : sound === 'wrong' ? [330, 247] : sound === 'type' ? [740] : [440];
    const duration = sound === 'correct' ? .13 : sound === 'wrong' ? .19 : sound === 'type' ? .035 : .055;
    const volume = sound === 'type' ? .018 : sound === 'click' ? .035 : .09;
    const start = context.currentTime;
    notes.forEach((frequency, index) => {
      const oscillator = context!.createOscillator();
      const gain = context!.createGain();
      const at = start + index * (sound === 'correct' ? .11 : .15);
      oscillator.type = sound === 'wrong' ? 'triangle' : 'sine';
      oscillator.frequency.setValueAtTime(frequency, at);
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(volume, at + .012);
      gain.gain.exponentialRampToValueAtTime(.001, at + duration);
      oscillator.connect(gain).connect(context!.destination);
      oscillator.start(at);
      oscillator.stop(at + duration + .01);
    });
  } catch { /* Audio can be unavailable or blocked by the browser. */ }
}
