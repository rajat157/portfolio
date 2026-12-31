// The dark home's sound: a low room tone that leans in as the visitor moves and presses. Off until the header's
// Sound switch is on (lib/sound.ts owns the switch and the AudioContext).
import type { Input } from "./stage";

export type Drone = { move(input: Input): void; press(down: boolean): void; stop(): void };

export function createDrone(ac: AudioContext, hz: number): Drone {
  const gain = (v: number, ...to: AudioNode[]) => {
    const g = ac.createGain();
    g.gain.value = v;
    to.forEach((n) => g.connect(n));
    return g;
  };
  const filter = (type: BiquadFilterType, freq: number, q: number, to: AudioNode[]) => {
    const f = ac.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    to.forEach((n) => f.connect(n));
    return f;
  };
  const noise = (channels: number, seconds: number, shape: (k: number) => number) => {
    const len = Math.floor(ac.sampleRate * seconds);
    const buf = ac.createBuffer(channels, len, ac.sampleRate);
    for (let c = 0; c < channels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * shape(i / len);
    }
    return buf;
  };

  const squash = ac.createDynamicsCompressor();
  squash.connect(ac.destination);
  const out = gain(0, squash);
  out.gain.setTargetAtTime(0.55, ac.currentTime, 0.6);
  const room = ac.createConvolver();
  room.buffer = noise(2, 5, (k) => (1 - k) ** 3.2);
  room.connect(gain(0.55, out));
  const low = filter("lowpass", 160, 3, [out, room]);
  const voices: [OscillatorType, number, number][] = [["sawtooth", 1, 0.16], ["sawtooth", 1.006, 0.16], ["sine", 0.5, 0.5], ["triangle", 1.498, 0.07], ["sine", 2.13, 0.03]];
  const sources: AudioScheduledSourceNode[] = voices.map(([type, ratio, level]) => {
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.value = hz * ratio;
    o.connect(gain(level, low));
    return o;
  });
  const breath = gain(0.02, out, room);
  const band = filter("bandpass", 300, 0.8, [breath]);
  const air = ac.createBufferSource();
  air.buffer = noise(1, 3, () => 1);
  air.loop = true;
  air.connect(band);
  sources.push(air);
  sources.forEach((s) => s.start());

  return {
    move(I) {
      const t = ac.currentTime, speed = Math.min(1, Math.hypot(I.vx, I.vy) * 0.3);
      low.frequency.setTargetAtTime(130 + I.hold * 900 + speed * 160, t, 0.12);
      breath.gain.setTargetAtTime(0.018 + I.hold * 0.12 + speed * 0.03, t, 0.15);
      band.frequency.setTargetAtTime(260 + I.hold * 1100, t, 0.2);
    },
    press(down) {
      const t = ac.currentTime, o = ac.createOscillator(), g = gain(0, out, room);
      o.frequency.setValueAtTime(down ? 74 : 120, t);
      o.frequency.exponentialRampToValueAtTime(27, t + (down ? 0.7 : 1.6));
      g.gain.setValueAtTime(down ? 0.5 : 0.95, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (down ? 1.1 : 2.4));
      o.connect(g);
      o.start();
      o.stop(t + 2.5);
    },
    stop() {
      const t = ac.currentTime;
      out.gain.setTargetAtTime(0, t, 0.25);
      sources.forEach((s) => s.stop(t + 1.5));
      setTimeout(() => squash.disconnect(), 2000);
    },
  };
}
