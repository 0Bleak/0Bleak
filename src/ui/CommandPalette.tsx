import { Box, Dialog, InputBase } from '@mui/material';
import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NorthEastIcon from '@mui/icons-material/NorthEast';
import SubdirectoryArrowLeftIcon from '@mui/icons-material/SubdirectoryArrowLeft';
import TagIcon from '@mui/icons-material/Tag';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import SpotifyIcon from '../components/SpotifyIcon';
import { navItems } from '../routing/navItems';
import { usePlayer } from '../music/playerStore';
import { SPOTIFY_PROFILE, tracks } from '../music/tracks';
import { useUi } from './uiStore';

const BRONZE = '#8b7355';
const MONO = '"JetBrains Mono", monospace';
const EMAIL = 'mr.tamimi.mohammed@gmail.com';
const SECRET = 'bleak';

interface Command {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: ReactNode;
  keywords?: string;
  external?: boolean;
  run: () => void;
}

/** Subsequence match: "xpr" finds "experience". Lower score = better. */
const score = (text: string, query: string): number | null => {
  if (!query) return 0;
  const t = text.toLowerCase();
  const q = query.toLowerCase();
  const direct = t.indexOf(q);
  if (direct !== -1) return direct;
  let ti = 0;
  let gaps = 0;
  for (const ch of q) {
    const found = t.indexOf(ch, ti);
    if (found === -1) return null;
    gaps += found - ti;
    ti = found + 1;
  }
  return 100 + gaps;
};

const Kbd = ({ children }: { children: ReactNode }) => (
  <Box
    component="kbd"
    sx={{
      fontFamily: MONO,
      fontSize: '0.6rem',
      color: '#777',
      border: '1px solid #2a2a2a',
      borderBottomWidth: 2,
      borderRadius: '4px',
      px: 0.6,
      py: 0.1,
      lineHeight: 1.6,
      bgcolor: '#121212',
    }}
  >
    {children}
  </Box>
);

const CommandPalette = () => {
  const open = useUi((s) => s.paletteOpen);
  const setOpen = useUi((s) => s.setPaletteOpen);
  const showToast = useUi((s) => s.showToast);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement | null>(null);

  const playSecret = () => {
    const p = usePlayer.getState();
    p.play(0);
    p.setOpen(true);
    showToast('you found it. welcome to the bleak.');
  };

  /* ⌘K / Ctrl+K / "/" to open; typing the secret anywhere plays it. */
  useEffect(() => {
    let buffer = '';
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = !!target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!useUi.getState().paletteOpen);
        return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '/') {
        e.preventDefault();
        setOpen(true);
        return;
      }
      if (e.key.length === 1) {
        buffer = (buffer + e.key.toLowerCase()).slice(-SECRET.length);
        if (buffer === SECRET) {
          buffer = '';
          playSecret();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setOpen]);

  const commands = useMemo<Command[]>(() => {
    const p = () => usePlayer.getState();
    const ext = (url: string) => () => window.open(url, '_blank', 'noopener,noreferrer');
    return [
      ...navItems.map((n) => ({
        id: `go-${n.path}`,
        group: 'Go to',
        label: n.label,
        hint: n.path,
        icon: <TagIcon />,
        run: () => navigate(n.path),
      })),
      {
        id: 'toggle',
        group: 'Music',
        label: 'Play / pause',
        icon: <GraphicEqIcon />,
        keywords: 'music play pause resume stop',
        run: () => p().toggle(),
      },
      {
        id: 'next',
        group: 'Music',
        label: 'Next track',
        icon: <GraphicEqIcon />,
        keywords: 'music skip',
        run: () => p().next(),
      },
      {
        id: 'player',
        group: 'Music',
        label: 'Open the player',
        icon: <GraphicEqIcon />,
        keywords: 'music turntable vinyl',
        run: () => p().setOpen(true),
      },
      ...tracks.map((t, i) => ({
        id: `track-${i}`,
        group: 'Music',
        label: `Play “${t.title}”`,
        hint: t.artist,
        icon: <Box component="img" src={t.coverImage} alt="" sx={{ width: 16, height: 16, borderRadius: '2px', objectFit: 'cover' }} />,
        keywords: `music ${t.artist} ${t.album}`,
        run: () => p().play(i),
      })),
      {
        id: 'email',
        group: 'Contact',
        label: 'Copy my email',
        hint: EMAIL,
        icon: <ContentCopyIcon />,
        keywords: 'mail contact',
        run: () => {
          void navigator.clipboard?.writeText(EMAIL).then(
            () => showToast('email copied to clipboard'),
            () => showToast(EMAIL),
          );
        },
      },
      { id: 'gh', group: 'Contact', label: 'GitHub', hint: '0Bleak', icon: <GitHubIcon />, external: true, keywords: 'code source repo', run: ext('https://github.com/0Bleak') },
      { id: 'li', group: 'Contact', label: 'LinkedIn', icon: <LinkedInIcon />, external: true, run: ext('https://www.linkedin.com/in/tamimi-mohammed-b73b22255/') },
      { id: 'sp', group: 'Contact', label: 'Spotify', icon: <SpotifyIcon />, external: true, keywords: 'music library', run: ext(SPOTIFY_PROFILE) },
      { id: 'paper', group: 'Research', label: 'Read the PVTR paper', hint: 'MSWiM 2026', icon: <ArticleOutlinedIcon />, external: true, keywords: 'o-ran 5g publication hal', run: ext('https://hal.science/IFSTTAR/hal-05781128v1') },
      { id: 'demo', group: 'Research', label: 'Watch the testbed demo', icon: <ArticleOutlinedIcon />, external: true, keywords: 'video youtube o-ran 5g', run: ext('https://www.youtube.com/watch?v=J1dG50p6PDU') },
    ];
  }, [navigate, showToast]);

  const results = useMemo(() => {
    const q = query.trim();
    if (q.toLowerCase() === SECRET) {
      return [{ id: 'secret', group: '???', label: 'Enter the bleak', icon: <GraphicEqIcon />, run: playSecret } as Command];
    }
    return commands
      .map((c) => ({ c, s: score(`${c.label} ${c.hint ?? ''} ${c.keywords ?? ''} ${c.group}`, q) }))
      .filter((r): r is { c: Command; s: number } => r.s !== null)
      .sort((a, b) => (q ? a.s - b.s : 0))
      .map((r) => r.c);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [commands, query]);

  useEffect(() => setActive(0), [query, open]);
  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const runCommand = (c: Command | undefined) => {
    if (!c) return;
    setOpen(false);
    c.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(results.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(results[active]);
    }
  };

  let lastGroup = '';

  return (
    <Dialog
      open={open}
      onClose={() => setOpen(false)}
      aria-label="Command palette"
      fullWidth
      maxWidth={false}
      sx={{ '& .MuiDialog-container': { alignItems: 'flex-start' } }}
      slotProps={{ backdrop: { sx: { bgcolor: 'rgba(5,5,5,0.6)', backdropFilter: 'blur(4px)' } } }}
      PaperProps={{
        sx: {
          mt: { xs: 9, sm: '14vh' },
          mx: 2,
          width: '100%',
          maxWidth: 580,
          bgcolor: 'rgba(14,14,14,0.94)',
          backdropFilter: 'blur(24px)',
          border: '1px solid #242424',
          borderRadius: '14px',
          boxShadow: '0 30px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(139,115,85,0.08)',
          overflow: 'hidden',
          fontFamily: MONO,
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 2, py: 1.5, borderBottom: '1px solid #1e1e1e' }}>
        <Box sx={{ color: BRONZE, fontSize: '0.9rem', fontWeight: 700 }}>❯</Box>
        <InputBase
          autoFocus
          fullWidth
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="where to?"
          inputProps={{ 'aria-label': 'Search commands', spellCheck: false, autoComplete: 'off' }}
          sx={{ fontFamily: MONO, fontSize: '0.85rem', color: '#e0e0e0', '& input::placeholder': { color: '#4a4a4a', opacity: 1 } }}
        />
        <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
          <Kbd>esc</Kbd>
        </Box>
      </Box>

      <Box ref={listRef} role="listbox" sx={{ maxHeight: { xs: '55vh', sm: 380 }, overflowY: 'auto', py: 0.75 }}>
        {results.length === 0 && (
          <Box sx={{ px: 2.5, py: 3, color: '#555', fontSize: '0.75rem' }}>
            nothing found for “{query}”. <Box component="span" sx={{ color: '#3a3a3a' }}>maybe try something bleak.</Box>
          </Box>
        )}
        {results.map((c, i) => {
          const header = c.group !== lastGroup ? c.group : null;
          lastGroup = c.group;
          const selected = i === active;
          return (
            <Box key={c.id}>
              {header && (
                <Box sx={{ px: 2.5, pt: i === 0 ? 0.75 : 1.5, pb: 0.5, fontSize: '0.58rem', letterSpacing: '0.2em', color: '#4a4a4a' }}>
                  {header.toUpperCase()}
                </Box>
              )}
              <Box
                role="option"
                aria-selected={selected}
                data-index={i}
                onMouseMove={() => setActive(i)}
                onClick={() => runCommand(c)}
                sx={{
                  mx: 1,
                  px: 1.5,
                  py: 0.9,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '0.78rem',
                  color: selected ? '#f0f0f0' : '#8a8a8a',
                  bgcolor: selected ? 'rgba(139,115,85,0.12)' : 'transparent',
                  boxShadow: selected ? `inset 2px 0 0 ${BRONZE}` : 'none',
                  '& .MuiSvgIcon-root': { fontSize: '0.95rem', color: selected ? BRONZE : '#4a4a4a' },
                }}
              >
                <Box sx={{ width: 16, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>{c.icon}</Box>
                <Box sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {c.label}
                  {c.hint && (
                    <Box component="span" sx={{ color: '#4a4a4a', ml: 1.25, fontSize: '0.68rem' }}>
                      {c.hint}
                    </Box>
                  )}
                </Box>
                {selected &&
                  (c.external ? (
                    <NorthEastIcon sx={{ fontSize: '0.85rem !important', color: '#666 !important' }} />
                  ) : (
                    <SubdirectoryArrowLeftIcon sx={{ fontSize: '0.85rem !important', color: '#666 !important' }} />
                  ))}
              </Box>
            </Box>
          );
        })}
      </Box>

      <Box
        sx={{
          display: { xs: 'none', sm: 'flex' },
          alignItems: 'center',
          gap: 2,
          px: 2,
          py: 1,
          borderTop: '1px solid #1a1a1a',
          fontSize: '0.6rem',
          color: '#4a4a4a',
          '& > span': { display: 'flex', alignItems: 'center', gap: 0.75 },
        }}
      >
        <span>
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd> navigate
        </span>
        <span>
          <Kbd>↵</Kbd> open
        </span>
        <Box component="span" sx={{ ml: 'auto', color: '#333' }}>
          psst. there's a secret word.
        </Box>
      </Box>
    </Dialog>
  );
};

export default CommandPalette;
