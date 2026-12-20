import { Box } from '@mui/material';
import { useEffect, useState } from 'react';

interface Props {
  phrases: string[];
  typeMs?: number;
  eraseMs?: number;
  holdMs?: number;
}

/** Types each phrase, holds it, erases it, moves on. A block caret blinks throughout. */
const Typewriter = ({ phrases, typeMs = 55, eraseMs = 28, holdMs = 2200 }: Props) => {
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const [erasing, setErasing] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setText(phrases[0]);
      return;
    }
    const full = phrases[i % phrases.length];
    let t: ReturnType<typeof setTimeout>;
    if (!erasing && text === full) t = setTimeout(() => setErasing(true), holdMs);
    else if (erasing && text === '') {
      setErasing(false);
      setI((n) => n + 1);
    } else {
      t = setTimeout(
        () => setText(erasing ? full.slice(0, text.length - 1) : full.slice(0, text.length + 1)),
        erasing ? eraseMs : typeMs + Math.random() * 40,
      );
    }
    return () => clearTimeout(t);
  }, [text, erasing, i, phrases, typeMs, eraseMs, holdMs]);

  return (
    <Box component="span" aria-label={phrases.join(', ')} sx={{ whiteSpace: 'nowrap' }}>
      <span aria-hidden>{text}</span>
      <Box
        component="span"
        aria-hidden
        sx={{
          display: 'inline-block',
          width: '0.55em',
          height: '1.1em',
          ml: '2px',
          verticalAlign: '-0.2em',
          bgcolor: '#8b7355',
          animation: 'caret 1s steps(1) infinite',
          '@keyframes caret': { '50%': { opacity: 0 } },
        }}
      />
    </Box>
  );
};

export default Typewriter;
