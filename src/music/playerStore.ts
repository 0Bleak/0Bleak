import { create } from 'zustand';
import { tracks } from './tracks';

/*
 * One audio element for the whole site, so music keeps playing while the
 * visitor moves between pages. The Web Audio graph is only built on the first
 * user-initiated play (browsers refuse to start audio before that).
 */

let audio: HTMLAudioElement | null = null;
let ctx: AudioContext | null = null;
let analyser: AnalyserNode | null = null;

export const getAnalyser = () => analyser;

const getAudio = (): HTMLAudioElement => {
  if (audio) return audio;
  const el = new Audio();
  el.preload = 'metadata';
  el.addEventListener('timeupdate', () => usePlayer.setState({ currentTime: el.currentTime }));
  el.addEventListener('loadedmetadata', () => usePlayer.setState({ duration: el.duration || 0 }));
  el.addEventListener('durationchange', () => usePlayer.setState({ duration: el.duration || 0 }));
  el.addEventListener('play', () => usePlayer.setState({ isPlaying: true }));
  el.addEventListener('pause', () => usePlayer.setState({ isPlaying: false }));
  el.addEventListener('ended', () => usePlayer.getState().onEnded());
  audio = el;
  return el;
};

const ensureGraph = () => {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume();
    return;
  }
  try {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const source = ctx.createMediaElementSource(getAudio());
    analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.8;
    // headroom: loud masters (Opeth) otherwise pin every bin at 255
    analyser.minDecibels = -90;
    analyser.maxDecibels = -12;
    source.connect(analyser);
    analyser.connect(ctx.destination);
  } catch {
    // The visualizer is decoration; playback works without it.
  }
};

const updateMediaSession = (index: number) => {
  if (!('mediaSession' in navigator)) return;
  const t = tracks[index];
  const origin = window.location.origin;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: t.title,
    artist: t.artist,
    album: t.album,
    artwork: [{ src: origin + t.coverImage, sizes: '512x512', type: 'image/jpeg' }],
  });
};

interface PlayerState {
  index: number;
  started: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeatOne: boolean;
  open: boolean;
  play: (index?: number) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (time: number) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  setOpen: (open: boolean) => void;
  onEnded: () => void;
}

export const usePlayer = create<PlayerState>((set, get) => ({
  index: 0,
  started: false,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.7,
  muted: false,
  shuffle: false,
  repeatOne: false,
  open: false,

  play: (index) => {
    const el = getAudio();
    const s = get();
    const target = index ?? s.index;
    ensureGraph();
    if (target !== s.index || !s.started) {
      el.src = tracks[target].audioFile;
      el.volume = s.muted ? 0 : s.volume;
      set({ index: target, started: true, currentTime: 0, duration: 0 });
      updateMediaSession(target);
    }
    void el.play().catch(() => set({ isPlaying: false }));
  },

  toggle: () => {
    const s = get();
    if (!s.started) return s.play();
    const el = getAudio();
    if (el.paused) {
      ensureGraph();
      void el.play().catch(() => {});
    } else {
      el.pause();
    }
  },

  next: () => {
    const { index, shuffle, play } = get();
    if (shuffle && tracks.length > 1) {
      let r = index;
      while (r === index) r = Math.floor(Math.random() * tracks.length);
      return play(r);
    }
    play((index + 1) % tracks.length);
  },

  prev: () => {
    const { index, play, started } = get();
    const el = getAudio();
    if (started && el.currentTime > 3) {
      el.currentTime = 0;
      return;
    }
    play((index - 1 + tracks.length) % tracks.length);
  },

  seek: (time) => {
    getAudio().currentTime = time;
    set({ currentTime: time });
  },

  setVolume: (v) => {
    getAudio().volume = v;
    set({ volume: v, muted: v === 0 });
  },

  toggleMute: () => {
    const { muted, volume } = get();
    const v = volume || 0.7;
    getAudio().volume = muted ? v : 0;
    set({ muted: !muted, volume: v });
  },

  toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),
  toggleRepeat: () => set((s) => ({ repeatOne: !s.repeatOne })),
  setOpen: (open) => set({ open }),

  onEnded: () => {
    const { repeatOne, next } = get();
    if (repeatOne) {
      const el = getAudio();
      el.currentTime = 0;
      void el.play().catch(() => {});
    } else {
      next();
    }
  },
}));

if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
  const ms = navigator.mediaSession;
  ms.setActionHandler('play', () => usePlayer.getState().toggle());
  ms.setActionHandler('pause', () => usePlayer.getState().toggle());
  ms.setActionHandler('previoustrack', () => usePlayer.getState().prev());
  ms.setActionHandler('nexttrack', () => usePlayer.getState().next());
}
