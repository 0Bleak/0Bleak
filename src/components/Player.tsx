import { Box, IconButton, Slider, Tooltip, Typography } from '@mui/material';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { useEffect, useRef } from 'react';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import SkipNextIcon from '@mui/icons-material/SkipNext';
import SkipPreviousIcon from '@mui/icons-material/SkipPrevious';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import RepeatOneIcon from '@mui/icons-material/RepeatOne';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import NorthEastIcon from '@mui/icons-material/NorthEast';
import SpotifyIcon from './SpotifyIcon';
import { getAnalyser, usePlayer } from '../music/playerStore';
import { SPOTIFY_PROFILE, tracks } from '../music/tracks';

const BRONZE = '#8b7355';
const MONO = '"JetBrains Mono", monospace';

const formatTime = (s: number) => {
  if (!Number.isFinite(s)) return '0:00';
  return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
};

const sliderSx = (thumb: number) => ({
  color: '#555',
  height: 3,
  py: '10px !important',
  '& .MuiSlider-thumb': {
    width: thumb,
    height: thumb,
    bgcolor: '#e0e0e0',
    transition: 'transform 0.15s ease',
    '&::before': { boxShadow: 'none' },
    '&:hover, &.Mui-focusVisible': { boxShadow: `0 0 0 5px rgba(139,115,85,0.25)` },
    '&.Mui-active': { transform: 'translate(-50%, -50%) scale(1.3)' },
  },
  '& .MuiSlider-track': { background: `linear-gradient(90deg, ${BRONZE}, #c9b08a)`, border: 'none' },
  '& .MuiSlider-rail': { bgcolor: '#262626', opacity: 1 },
});

/* ------------------------------------------------------------------ vinyl */

const Vinyl = ({ size, cover, spinning }: { size: number; cover: string; spinning: boolean }) => (
  <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        borderRadius: '50%',
        background:
          'repeating-radial-gradient(circle at 50% 50%, #0c0c0c 0px, #0c0c0c 1.5px, #171717 2px, #0c0c0c 3px)',
        boxShadow: `0 ${size / 12}px ${size / 4}px rgba(0,0,0,0.7), inset 0 0 0 1px #202020`,
        animation: 'vinyl-spin 3.6s linear infinite',
        animationPlayState: spinning ? 'running' : 'paused',
        '@keyframes vinyl-spin': { to: { transform: 'rotate(360deg)' } },
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
      }}
    >
      <Box
        component="img"
        src={cover}
        alt=""
        sx={{
          position: 'absolute',
          inset: '31%',
          width: '38%',
          height: '38%',
          borderRadius: '50%',
          objectFit: 'cover',
          boxShadow: '0 0 0 2px #0c0c0c, 0 0 0 3px #222',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: Math.max(4, size * 0.035),
          height: Math.max(4, size * 0.035),
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          bgcolor: '#0a0a0a',
          boxShadow: `0 0 0 1px ${BRONZE}`,
        }}
      />
    </Box>
    {/* light reflection stays still while the record turns */}
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        borderRadius: '50%',
        pointerEvents: 'none',
        background:
          'conic-gradient(from 20deg, transparent 0 8%, rgba(255,255,255,0.07) 13%, transparent 20%, transparent 52%, rgba(255,255,255,0.05) 60%, transparent 68%)',
      }}
    />
  </Box>
);

/* The arm pivots at (62, 18) of its own box; 17deg puts the needle on the outer grooves. */
const Tonearm = ({ down }: { down: boolean }) => (
  <Box
    component="svg"
    viewBox="0 0 80 200"
    sx={{
      position: 'absolute',
      left: 200,
      top: 6,
      width: 80,
      height: 200,
      overflow: 'visible',
      transformOrigin: '62px 18px',
      transform: `rotate(${down ? 17 : 0}deg)`,
      transition: 'transform 0.9s cubic-bezier(0.34, 1.3, 0.64, 1)',
      filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.6))',
    }}
  >
    <rect x="56" y="-4" width="12" height="12" rx="2" fill="#2a2a2a" />
    <circle cx="62" cy="18" r="13" fill="#161616" stroke="#2e2e2e" />
    <circle cx="62" cy="18" r="5" fill={BRONZE} />
    <path d="M62 18 L52 140 L33 177" fill="none" stroke="#c8c8c8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M27 171 L40 184" stroke="#e6e6e6" strokeWidth="7" strokeLinecap="round" />
  </Box>
);

/* ------------------------------------------------------------- visualizer */

const Visualizer = ({ playing }: { playing: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = canvas.getContext('2d');
    if (!g) return;
    let raf = 0;
    const bars = 36;
    const data = new Uint8Array(64);
    const levels = new Float32Array(bars);

    const draw = (t: number) => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);

      const analyser = getAnalyser();
      if (analyser && playingRef.current) analyser.getByteFrequencyData(data);

      const half = bars / 2;
      const slot = w / bars;
      const bw = Math.max(2, slot * 0.5);
      const grad = g.createLinearGradient(0, h, 0, 0);
      grad.addColorStop(0, 'rgba(139,115,85,0.9)');
      grad.addColorStop(1, 'rgba(224,224,224,0.85)');
      g.fillStyle = grad;

      for (let i = 0; i < half; i++) {
        let target: number;
        if (analyser && playingRef.current) {
          target = data[Math.min(data.length - 1, Math.floor(i * 1.6))] / 255;
        } else {
          target = 0.05 + 0.03 * Math.sin(t / 700 + i * 0.5);
        }
        levels[i] += (target - levels[i]) * 0.25;
        const bh = Math.max(2, levels[i] * h);
        const r = Math.min(bw / 2, 2);
        for (const x of [w / 2 + i * slot + (slot - bw) / 2, w / 2 - (i + 1) * slot + (slot - bw) / 2]) {
          g.beginPath();
          g.roundRect(x, (h - bh) / 2, bw, bh, r);
          g.fill();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <Box component="canvas" ref={canvasRef} aria-hidden sx={{ width: '100%', height: 44, display: 'block' }} />;
};

/* Tiny CSS equalizer for the dock and tracklist. */
const Eq = ({ active, size = 12 }: { active: boolean; size?: number }) => (
  <Box
    aria-hidden
    sx={{
      display: 'flex',
      alignItems: 'flex-end',
      gap: '2px',
      height: size,
      '& span': {
        width: 2,
        height: '100%',
        bgcolor: BRONZE,
        transformOrigin: 'bottom',
        animation: 'eq 0.9s ease-in-out infinite',
        animationPlayState: active ? 'running' : 'paused',
        transform: active ? undefined : 'scaleY(0.25)',
      },
      '& span:nth-of-type(2)': { animationDelay: '-0.3s', animationDuration: '0.7s' },
      '& span:nth-of-type(3)': { animationDelay: '-0.6s', animationDuration: '1.1s' },
      '@keyframes eq': {
        '0%, 100%': { transform: 'scaleY(0.25)' },
        '50%': { transform: 'scaleY(1)' },
      },
    }}
  >
    <span />
    <span />
    <span />
  </Box>
);

/* ----------------------------------------------------------------- player */

const Player = () => {
  const s = usePlayer();
  const track = tracks[s.index];
  const { open, setOpen } = s;
  const drag = useDragControls();
  const isPhone = () => window.matchMedia('(max-width: 599.95px)').matches;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  const shell = {
    position: 'fixed' as const,
    zIndex: 1300,
    bgcolor: 'rgba(13, 13, 13, 0.86)',
    backdropFilter: 'blur(22px) saturate(140%)',
    border: '1px solid #1f1f1f',
    boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(139,115,85,0.06)',
    fontFamily: MONO,
  };

  return (
    <>
    {/* phones: dim the page behind the sheet; tapping it closes the player */}
    <AnimatePresence>
      {open && (
        <Box
          key="backdrop"
          component={motion.div}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          aria-hidden
          sx={{
            display: { xs: 'block', sm: 'none' },
            position: 'fixed',
            inset: 0,
            zIndex: 1299,
            bgcolor: 'rgba(5,5,5,0.6)',
            backdropFilter: 'blur(3px)',
          }}
        />
      )}
    </AnimatePresence>
    <AnimatePresence initial={false} mode="wait">
      {!s.open ? (
        /* ---------------------------------------------------------- dock */
        <Box
          key="dock"
          component={motion.div}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          sx={{
            ...shell,
            bottom: { xs: 12, md: 20 },
            right: { xs: 12, md: 20 },
            left: { xs: 12, sm: 'auto' },
            width: { sm: 340 },
            borderRadius: '14px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 calc(var(--beat, 0) * 40px) rgba(139,115,85,calc(var(--beat, 0) * 0.5))',
            p: 1,
            pr: 0.5,
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            overflow: 'hidden',
          }}
        >
          {/* progress hairline */}
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              bottom: 0,
              height: 2,
              width: `${s.duration ? (s.currentTime / s.duration) * 100 : 0}%`,
              background: `linear-gradient(90deg, ${BRONZE}, #c9b08a)`,
              transition: 'width 0.25s linear',
            }}
          />
          <Box
            component="button"
            onClick={() => s.setOpen(true)}
            aria-label="Open music player"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              flex: 1,
              minWidth: 0,
              p: 0,
              border: 0,
              background: 'none',
              color: 'inherit',
              cursor: 'pointer',
              textAlign: 'left',
              fontFamily: 'inherit',
            }}
          >
            <Vinyl size={44} cover={track.coverImage} spinning={s.isPlaying} />
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                sx={{ fontFamily: MONO, fontSize: '0.6rem', letterSpacing: '0.15em', color: BRONZE, mb: 0.25, display: 'flex', alignItems: 'center', gap: 0.75 }}
              >
                {s.started ? (s.isPlaying ? 'NOW PLAYING' : 'PAUSED') : 'MY SOUNDTRACK'}
                {s.started && <Eq active={s.isPlaying} size={8} />}
              </Typography>
              <Typography noWrap sx={{ fontFamily: MONO, fontSize: '0.78rem', color: '#e0e0e0', fontWeight: 500 }}>
                {track.title}
              </Typography>
              <Typography noWrap sx={{ fontFamily: MONO, fontSize: '0.65rem', color: '#666' }}>
                {track.artist}
              </Typography>
            </Box>
          </Box>

          <IconButton
            onClick={s.toggle}
            aria-label={s.isPlaying ? 'Pause' : 'Play'}
            sx={{
              width: 38,
              height: 38,
              bgcolor: '#e0e0e0',
              color: '#0a0a0a',
              flexShrink: 0,
              '&:hover': { bgcolor: '#fff' },
              ...(!s.started && {
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  inset: -4,
                  borderRadius: '50%',
                  border: `1px solid ${BRONZE}`,
                  animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
                },
                '@keyframes ping': {
                  '0%': { transform: 'scale(1)', opacity: 0.9 },
                  '80%, 100%': { transform: 'scale(1.5)', opacity: 0 },
                },
              }),
            }}
          >
            {s.isPlaying ? <PauseIcon fontSize="small" /> : <PlayArrowIcon fontSize="small" />}
          </IconButton>
          <IconButton
            onClick={() => s.setOpen(true)}
            aria-label="Expand player"
            sx={{ color: '#666', p: 0.5, '&:hover': { color: '#e0e0e0' } }}
          >
            <KeyboardArrowUpIcon fontSize="small" />
          </IconButton>
        </Box>
      ) : (
        /* --------------------------------------------------------- panel */
        <Box
          key="panel"
          role="dialog"
          aria-label="Music player"
          component={motion.div}
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 80, scale: 0.97 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          // phones: swipe the sheet down to close it (started from the header only,
          // so scrolling the track list still scrolls)
          drag="y"
          dragListener={false}
          dragControls={drag}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.7 }}
          onDragEnd={(_: unknown, info: { offset: { y: number }; velocity: { y: number } }) => {
            if (info.offset.y > 90 || info.velocity.y > 500) setOpen(false);
          }}
          sx={{
            ...shell,
            bottom: { xs: 0, sm: 20 },
            right: { xs: 0, sm: 20 },
            left: { xs: 0, sm: 'auto' },
            width: { sm: 380 },
            maxHeight: { xs: '80vh', sm: 'calc(100vh - 88px)' },
            '@supports (height: 100dvh)': { maxHeight: { xs: '86dvh', sm: 'calc(100dvh - 88px)' } },
            borderRadius: { xs: '18px 18px 0 0', sm: '18px' },
            display: 'flex',
            flexDirection: 'column',
            // phones: the whole sheet scrolls under a sticky header; desktop: only the queue does
            overflowX: 'hidden',
            overflowY: { xs: 'auto', sm: 'hidden' },
            overscrollBehavior: 'contain',
            transformOrigin: 'bottom right',
          }}
        >
          {/* ambient: the cover art bleeding into the glass */}
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              overflow: 'hidden',
              '&::after': {
                content: '""',
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(13,13,13,0) 0%, rgba(13,13,13,0.85) 45%, #0d0d0d 70%)',
              },
            }}
          >
            <AnimatePresence>
              <Box
                key={track.coverImage}
                component={motion.img}
                src={track.coverImage}
                alt=""
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.45 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
                sx={{
                  position: 'absolute',
                  inset: '-20%',
                  width: '140%',
                  height: '70%',
                  objectFit: 'cover',
                  filter: 'blur(48px) saturate(1.3)',
                }}
              />
            </AnimatePresence>
          </Box>

          {/* header: also the drag handle on phones */}
          <Box
            onPointerDown={(e: React.PointerEvent) => {
              if (isPhone()) drag.start(e);
            }}
            sx={{
              position: { xs: 'sticky', sm: 'relative' },
              top: 0,
              zIndex: 2,
              display: 'flex',
              alignItems: 'center',
              px: 2,
              pt: { xs: 2.25, sm: 1.5 },
              pb: 0.5,
              bgcolor: { xs: 'rgba(13,13,13,0.75)', sm: 'transparent' },
              backdropFilter: { xs: 'blur(12px)', sm: 'none' },
              touchAction: { xs: 'none', sm: 'auto' },
              cursor: { xs: 'grab', sm: 'default' },
            }}
          >
            <Box
              aria-hidden
              sx={{
                display: { xs: 'block', sm: 'none' },
                position: 'absolute',
                top: 8,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 40,
                height: 4,
                borderRadius: 2,
                bgcolor: '#3a3a3a',
              }}
            />
            <Typography sx={{ fontFamily: MONO, fontSize: '0.6rem', letterSpacing: '0.2em', color: '#888', flex: 1 }}>
              {s.isPlaying ? 'NOW PLAYING' : 'MY SOUNDTRACK'}
              <Box component="span" sx={{ color: '#444' }}>
                {' '}· {String(s.index + 1).padStart(2, '0')}/{String(tracks.length).padStart(2, '0')}
              </Box>
            </Typography>
            <Tooltip title="My Spotify" placement="top">
              <IconButton
                component="a"
                href={SPOTIFY_PROFILE}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="My Spotify profile"
                sx={{ color: '#777', p: 0.75, '&:hover': { color: '#1DB954' } }}
              >
                <SpotifyIcon sx={{ fontSize: '1.05rem' }} />
              </IconButton>
            </Tooltip>
            <IconButton
              onClick={() => s.setOpen(false)}
              aria-label="Minimize player"
              sx={{
                color: { xs: '#ccc', sm: '#777' },
                p: { xs: 1, sm: 0.75 },
                bgcolor: { xs: 'rgba(255,255,255,0.06)', sm: 'transparent' },
                ml: { xs: 0.5, sm: 0 },
                '&:hover': { color: '#e0e0e0' },
              }}
            >
              <KeyboardArrowDownIcon fontSize="small" />
            </IconButton>
          </Box>

          <Box sx={{ position: 'relative', flexShrink: 0 }}>
            {/* turntable */}
            <Box sx={{ position: 'relative', width: 300, height: 226, mx: 'auto', mt: 0.5 }}>
              <Box sx={{ position: 'absolute', left: 20, top: 15 }}>
                <Vinyl size={200} cover={track.coverImage} spinning={s.isPlaying} />
              </Box>
              <Tonearm down={s.isPlaying} />
            </Box>

            <Box sx={{ px: 2.5 }}>
              <Visualizer playing={s.isPlaying} />

              {/* title */}
              <AnimatePresence mode="wait">
                <Box
                  key={s.index}
                  component={motion.div}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  sx={{ mt: 1.5, textAlign: 'center' }}
                >
                  <Typography noWrap sx={{ fontFamily: MONO, fontSize: '1.05rem', fontWeight: 600, color: '#f0f0f0', letterSpacing: '-0.01em' }}>
                    {track.title}
                  </Typography>
                  <Typography noWrap sx={{ fontFamily: MONO, fontSize: '0.7rem', color: '#777', mt: 0.25 }}>
                    {track.artist} <Box component="span" sx={{ color: '#3a3a3a' }}>/</Box> {track.album}{' '}
                    <Box component="span" sx={{ color: '#3a3a3a' }}>/</Box> {track.year}
                  </Typography>
                </Box>
              </AnimatePresence>

              {/* seek */}
              <Box sx={{ mt: 1.5 }}>
                <Slider
                  size="small"
                  aria-label="Seek"
                  value={Math.min(s.currentTime, s.duration || 0)}
                  max={s.duration || 1}
                  step={0.1}
                  disabled={!s.started}
                  onChange={(_, v) => s.seek(v as number)}
                  sx={sliderSx(11)}
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: -0.75 }}>
                  {[s.currentTime, s.duration].map((t, i) => (
                    <Typography key={i} sx={{ fontFamily: MONO, fontSize: '0.6rem', color: '#555' }}>
                      {formatTime(t)}
                    </Typography>
                  ))}
                </Box>
              </Box>

              {/* transport */}
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1, px: 1 }}>
                <IconButton
                  onClick={s.toggleShuffle}
                  aria-label="Shuffle"
                  aria-pressed={s.shuffle}
                  sx={{ color: s.shuffle ? BRONZE : '#555', '&:hover': { color: s.shuffle ? '#b09a7a' : '#aaa' } }}
                >
                  <ShuffleIcon sx={{ fontSize: '1.05rem' }} />
                </IconButton>
                <IconButton onClick={s.prev} aria-label="Previous" sx={{ color: '#bbb', '&:hover': { color: '#fff' } }}>
                  <SkipPreviousIcon />
                </IconButton>
                <IconButton
                  onClick={s.toggle}
                  aria-label={s.isPlaying ? 'Pause' : 'Play'}
                  sx={{
                    width: 58,
                    height: 58,
                    bgcolor: '#ececec',
                    color: '#0a0a0a',
                    boxShadow: s.isPlaying ? `0 0 0 6px rgba(139,115,85,0.18), 0 0 30px rgba(139,115,85,0.35)` : 'none',
                    transition: 'box-shadow 0.4s ease, transform 0.15s ease',
                    '&:hover': { bgcolor: '#fff' },
                    '&:active': { transform: 'scale(0.94)' },
                  }}
                >
                  {s.isPlaying ? <PauseIcon sx={{ fontSize: '1.7rem' }} /> : <PlayArrowIcon sx={{ fontSize: '1.7rem' }} />}
                </IconButton>
                <IconButton onClick={s.next} aria-label="Next" sx={{ color: '#bbb', '&:hover': { color: '#fff' } }}>
                  <SkipNextIcon />
                </IconButton>
                <IconButton
                  onClick={s.toggleRepeat}
                  aria-label="Repeat track"
                  aria-pressed={s.repeatOne}
                  sx={{ color: s.repeatOne ? BRONZE : '#555', '&:hover': { color: s.repeatOne ? '#b09a7a' : '#aaa' } }}
                >
                  <RepeatOneIcon sx={{ fontSize: '1.05rem' }} />
                </IconButton>
              </Box>

              {/* volume (phones use their hardware buttons) */}
              <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1, mt: 0.5, px: 1 }}>
                <IconButton onClick={s.toggleMute} aria-label={s.muted ? 'Unmute' : 'Mute'} sx={{ color: '#555', p: 0.5, '&:hover': { color: '#aaa' } }}>
                  {s.muted || s.volume === 0 ? <VolumeOffIcon sx={{ fontSize: '1rem' }} /> : <VolumeUpIcon sx={{ fontSize: '1rem' }} />}
                </IconButton>
                <Slider
                  size="small"
                  aria-label="Volume"
                  value={s.muted ? 0 : s.volume}
                  min={0}
                  max={1}
                  step={0.01}
                  onChange={(_, v) => s.setVolume(v as number)}
                  sx={sliderSx(9)}
                />
              </Box>
            </Box>

          </Box>

          {/* queue: the only part that scrolls */}
          <Box
            sx={{
              position: 'relative',
              overflowY: { xs: 'visible', sm: 'auto' },
              overscrollBehavior: 'contain',
              flex: { xs: 'none', sm: 1 },
              minHeight: 0,
            }}
          >
            <Box sx={{ mt: 1.5, borderTop: '1px solid #1a1a1a' }}>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.6rem', letterSpacing: '0.2em', color: '#555', px: 2.5, pt: 1.5, pb: 0.75 }}>
                UP NEXT
              </Typography>
              {tracks.map((t, i) => {
                const active = i === s.index && s.started;
                return (
                  <Box
                    key={t.audioFile}
                    component="button"
                    onClick={() => (i === s.index && s.started ? s.toggle() : s.play(i))}
                    sx={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      px: 2.5,
                      py: 0.9,
                      border: 0,
                      borderLeft: `2px solid ${active ? BRONZE : 'transparent'}`,
                      background: active ? 'rgba(139,115,85,0.07)' : 'none',
                      color: 'inherit',
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontFamily: MONO,
                      transition: 'background 0.15s ease',
                      '&:hover': { background: active ? 'rgba(139,115,85,0.1)' : 'rgba(255,255,255,0.03)' },
                      '&:hover .num': { opacity: 0 },
                      '&:hover .hover-play': { opacity: 1 },
                    }}
                  >
                    <Box sx={{ width: 18, position: 'relative', display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
                      {active ? (
                        <Eq active={s.isPlaying} />
                      ) : (
                        <>
                          <Box className="num" sx={{ fontSize: '0.65rem', color: '#444', transition: 'opacity 0.15s' }}>
                            {String(i + 1).padStart(2, '0')}
                          </Box>
                          <PlayArrowIcon className="hover-play" sx={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', fontSize: '0.95rem', color: '#ccc', opacity: 0, transition: 'opacity 0.15s' }} />
                        </>
                      )}
                    </Box>
                    <Box component="img" src={t.coverImage} alt="" sx={{ width: 34, height: 34, borderRadius: '3px', objectFit: 'cover', flexShrink: 0, bgcolor: '#1a1a1a' }} />
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography noWrap sx={{ fontFamily: MONO, fontSize: '0.75rem', color: active ? '#f0f0f0' : '#aaa', fontWeight: 500 }}>
                        {t.title}
                      </Typography>
                      <Typography noWrap sx={{ fontFamily: MONO, fontSize: '0.62rem', color: '#555' }}>
                        {t.artist} · {t.year}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>

            {/* spotify */}
            <Box sx={{ p: 2 }}>
              <Box
                component="a"
                href={SPOTIFY_PROFILE}
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  px: 1.75,
                  py: 1.25,
                  borderRadius: '10px',
                  border: '1px solid #222',
                  textDecoration: 'none',
                  color: '#aaa',
                  fontSize: '0.72rem',
                  transition: 'all 0.2s ease',
                  '& .sp': { color: '#1DB954' },
                  '& .arrow': { transition: 'transform 0.2s ease', ml: 'auto', fontSize: '0.9rem' },
                  '&:hover': { borderColor: 'rgba(29,185,84,0.4)', color: '#e0e0e0', bgcolor: 'rgba(29,185,84,0.05)' },
                  '&:hover .arrow': { transform: 'translate(2px, -2px)' },
                }}
              >
                <SpotifyIcon className="sp" sx={{ fontSize: '1.2rem' }} />
                <Box>
                  <Box sx={{ color: 'inherit' }}>The rest of my library</Box>
                  <Box sx={{ color: '#555', fontSize: '0.62rem' }}>follow me on Spotify</Box>
                </Box>
                <NorthEastIcon className="arrow" />
              </Box>
            </Box>
          </Box>
        </Box>
      )}
    </AnimatePresence>
    </>
  );
};

export default Player;
