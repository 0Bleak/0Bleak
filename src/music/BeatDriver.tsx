import { useEffect } from 'react';
import { getAnalyser, usePlayer } from './playerStore';

/*
 * Publishes the music's low-end energy as the CSS variable --beat (0 to 1) on
 * <html>, so any element can pulse with the track. Runs only while music plays.
 */
const BeatDriver = () => {
  const isPlaying = usePlayer((s) => s.isPlaying);

  useEffect(() => {
    if (!isPlaying) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    const data = new Uint8Array(64);
    let level = 0;
    let raf = 0;
    let avg = 0; // the bass's recent average; a beat is a jump above it
    let frames = 0;

    const tick = () => {
      const a = getAnalyser();
      let target = 0;
      if (a && usePlayer.getState().isPlaying) {
        a.getByteFrequencyData(data);
        const bass = (data[0] + data[1] + data[2] + data[3]) / 4;
        // let the average settle for the first half second (also after a track change)
        avg = frames < 30 ? bass : avg + (bass - avg) * 0.05;
        if (bass > 8) frames++;
        const onset = Math.max(0, (bass - avg) / 16);
        target = Math.min(1, 0.2 * (bass / 255) + 0.8 * onset);
      }
      // fast attack, slow release: reads as a pulse, not a flicker
      level += (target - level) * (target > level ? 0.45 : 0.07);
      root.style.setProperty('--beat', level.toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      root.style.setProperty('--beat', '0');
    };
  }, [isPlaying]);

  return null;
};

export default BeatDriver;
