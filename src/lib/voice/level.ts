import { onFrame } from "../motion/ticker";
import { isPhone } from "./listen";

/**
 * How loud the visitor speaks, from 0 to 1, so the light can follow the voice. The sound is only measured, never recorded.
 * Phones give the microphone to one listener at a time, and there the words matter more, so we do not measure.
 */
export async function followLevel(onLevel: (level: number) => void, signal: AbortSignal): Promise<void> {
  if (isPhone() || !navigator.mediaDevices?.getUserMedia) return;
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    return;
  }
  const context = new AudioContext();
  const end = () => {
    stream.getTracks().forEach((track) => track.stop());
    void context.close();
  };
  if (signal.aborted) return end();
  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  context.createMediaStreamSource(stream).connect(analyser);
  const samples = new Float32Array(analyser.fftSize);
  let level = 0;
  const stop = onFrame(() => {
    analyser.getFloatTimeDomainData(samples);
    const loud = Math.min(1, Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length) * 9);
    // Up quickly, down slowly, the way a lamp behaves.
    level += (loud - level) * (loud > level ? 0.5 : 0.12);
    onLevel(level);
  });
  signal.addEventListener("abort", () => {
    stop();
    end();
    onLevel(0);
  });
}
