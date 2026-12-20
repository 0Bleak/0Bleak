import { Box } from '@mui/material';

interface LogoProps {
  size?: number;
  /** Slowly rotates the ring and makes the core breathe. */
  animated?: boolean;
  /** Draw the dark rounded tile behind the mark (as in the favicon). */
  tile?: boolean;
}

/**
 * 0Bleak mark: an open ring around a bronze core.
 * Same geometry as public/favicon.svg.
 */
const Logo = ({ size = 24, animated = false, tile = false }: LogoProps) => (
  <Box
    component="svg"
    viewBox="0 0 64 64"
    role="img"
    aria-label="0Bleak logo"
    sx={{
      width: size,
      height: size,
      display: 'block',
      flexShrink: 0,
      overflow: 'visible',
      '& .ring': {
        transformBox: 'view-box',
        transformOrigin: '32px 32px',
        transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
        ...(animated && { animation: 'on-spin 40s linear infinite' }),
      },
      '& .core': {
        transformBox: 'view-box',
        transformOrigin: '32px 32px',
        ...(animated
          ? { animation: 'on-breathe 4s ease-in-out infinite' }
          : { transform: 'scale(calc(1 + var(--beat, 0) * 0.45))' }),
      },
      '@keyframes on-spin': { to: { transform: 'rotate(360deg)' } },
      '@keyframes on-breathe': {
        '0%, 100%': { transform: 'scale(1)', opacity: 1 },
        '50%': { transform: 'scale(0.82)', opacity: 0.75 },
      },
      '@media (prefers-reduced-motion: reduce)': {
        '& .ring, & .core': { animation: 'none' },
      },
    }}
  >
    {tile && <rect width="64" height="64" rx="14" fill="#0a0a0a" />}
    <path
      className="ring"
      d="M47.04 26.53 A16 16 0 1 1 37.47 16.97"
      fill="none"
      stroke="#e0e0e0"
      strokeWidth={5}
      strokeLinecap="round"
    />
    <circle className="core" cx="32" cy="32" r="5" fill="#8b7355" />
  </Box>
);

export default Logo;
