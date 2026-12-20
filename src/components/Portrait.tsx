import { Box, Typography } from '@mui/material';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';
import me from '../assets/me.jpg';

const BRONZE = '#8b7355';

// Film grain, generated instead of shipped as an image.
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/**
 * The portrait is printed into the page rather than placed on it: toned to the
 * site's bronze-on-black, masked so its edges dissolve into the background,
 * with grain and scanlines on top. Hovering "develops" it back to colour.
 */
const Portrait = () => {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 40, damping: 18 });
  const sy = useSpring(my, { stiffness: 40, damping: 18 });
  const x = useTransform(sx, (v) => v * -14);
  const y = useTransform(sy, (v) => v * -10);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [mx, my]);

  const fadeX = 'linear-gradient(90deg, transparent 0%, #000 38%, #000 82%, transparent 100%)';
  const fadeRadial = 'radial-gradient(ellipse 60% 54% at 50% 52%, #000 34%, rgba(0,0,0,0.55) 60%, transparent 100%)';

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, filter: 'blur(12px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)' }}
      transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
      sx={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        right: 0,
        width: { xs: '100%', md: '60%' },
        zIndex: 0,
        WebkitMaskImage: fadeX,
        maskImage: fadeX,
        '&:hover img': {
          filter: 'grayscale(0.1) contrast(1.05) brightness(0.9) saturate(1.1)',
        },
        '&:hover .tone': { opacity: 0.08 },
        '&:hover .caption': { color: '#b09a7a' },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          isolation: 'isolate',
          opacity: { xs: 0.3, md: 1 },
          WebkitMaskImage: fadeRadial,
          maskImage: fadeRadial,
        }}
      >
        {/* a warm bloom behind the figure */}
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 46% 55%, rgba(139,115,85,0.35), transparent 55%)',
            opacity: 'calc(0.7 + var(--beat, 0) * 0.9)',
          }}
        />
        <Box component={motion.div} style={{ x, y }} sx={{ position: 'absolute', inset: '-3%' }}>
          <Box
            component="img"
            src={me}
            alt="Portrait of Mohammed Tamimi"
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: { xs: '30% 50%', md: '44% 50%' },
              display: 'block',
              filter: 'grayscale(1) contrast(1.25) brightness(0.72)',
              transition: 'filter 1.8s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        </Box>
        {/* bronze toning */}
        <Box
          className="tone"
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            bgcolor: BRONZE,
            mixBlendMode: 'color',
            opacity: 0.55,
            transition: 'opacity 1.8s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
        {/* scanlines */}
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0 1px, transparent 1px 3px)',
            mixBlendMode: 'multiply',
          }}
        />
        {/* grain */}
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: '-50%',
            backgroundImage: GRAIN,
            opacity: 0.16,
            mixBlendMode: 'overlay',
            animation: 'grain 0.9s steps(6) infinite',
            '@keyframes grain': {
              '0%': { transform: 'translate(0, 0)' },
              '20%': { transform: 'translate(-3%, 2%)' },
              '40%': { transform: 'translate(2%, -3%)' },
              '60%': { transform: 'translate(-2%, -1%)' },
              '80%': { transform: 'translate(3%, 3%)' },
              '100%': { transform: 'translate(0, 0)' },
            },
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        />
      </Box>

      {/* caption */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          position: 'absolute',
          right: '22%',
          bottom: '12%',
          alignItems: 'center',
          gap: 1,
          '&::before': { content: '""', width: 28, height: '1px', bgcolor: BRONZE },
        }}
      >
        <Typography className="caption" sx={{ fontSize: '0.6rem', letterSpacing: '0.2em', color: '#777', transition: 'color 1.2s ease' }}>
          0BLEAK, AT DUSK
        </Typography>
      </Box>
    </Box>
  );
};

export default Portrait;
