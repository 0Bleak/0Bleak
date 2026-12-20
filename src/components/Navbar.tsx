import { AppBar, Toolbar, Box, IconButton } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import Logo from './Logo';
import { navItems } from '../routing/navItems';
import { useUi } from '../ui/uiStore';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/*
 * No hamburger: on phones the links sit in a second row under the logo, so
 * every page is one visible tap away.
 */
const Navbar = () => {
  const { pathname } = useLocation();
  const openPalette = () => useUi.getState().setPaletteOpen(true);

  const links = (compact: boolean) =>
    navItems.map((item) => {
      const active = pathname === item.path;
      return (
        <Box
          key={item.path}
          component={RouterLink}
          to={item.path}
          aria-current={active ? 'page' : undefined}
          sx={{
            position: 'relative',
            px: compact ? 0.5 : 1.5,
            py: compact ? 1 : 1.5,
            fontSize: compact ? '0.72rem' : '0.75rem',
            fontWeight: active ? 600 : 400,
            color: active ? '#e0e0e0' : '#5c5c5c',
            textDecoration: 'none',
            whiteSpace: 'nowrap',
            transition: 'color 0.2s ease',
            '&:hover': { color: '#e0e0e0' },
            '&:focus-visible': { outline: '1px solid #8b7355', outlineOffset: 2 },
            '&::after': {
              content: '""',
              position: 'absolute',
              left: '50%',
              bottom: compact ? 2 : 6,
              width: 4,
              height: 4,
              borderRadius: '50%',
              bgcolor: '#8b7355',
              transform: `translateX(-50%) scale(${active ? 1 : 0})`,
              transition: 'transform 0.25s ease',
            },
          }}
        >
          {item.label}
        </Box>
      );
    });

  return (
    <AppBar
      component="nav"
      aria-label="Main"
      position="sticky"
      elevation={0}
      sx={{
        background: 'rgba(10, 10, 10, 0.95)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid #1a1a1a',
      }}
    >
      <Toolbar sx={{ minHeight: '48px !important', px: { xs: 2, md: 4 } }}>
        <Box sx={{ flexGrow: 1 }}>
          <Box
            component={RouterLink}
            to="/"
            aria-label="0Bleak, home"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1.2,
              color: '#e0e0e0',
              textDecoration: 'none',
              fontWeight: 700,
              letterSpacing: '0.1em',
              fontSize: '0.85rem',
              '&:hover .ring': { transform: 'rotate(90deg)' },
              '&:focus-visible': { outline: '1px solid #8b7355', outlineOffset: 4 },
            }}
          >
            <Logo size={20} />
            0Bleak
          </Box>
        </Box>
        <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center' }}>
          {links(false)}
          <Box
            component="button"
            onClick={openPalette}
            aria-label="Open command palette"
            sx={{
              ml: 1.5,
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              px: 1,
              py: 0.4,
              border: '1px solid #222',
              borderRadius: '6px',
              background: '#0e0e0e',
              color: '#5c5c5c',
              fontFamily: 'inherit',
              fontSize: '0.65rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              '&:hover': { color: '#e0e0e0', borderColor: '#8b7355' },
              '&:focus-visible': { outline: '1px solid #8b7355', outlineOffset: 2 },
            }}
          >
            <SearchIcon sx={{ fontSize: '0.85rem' }} />
            {isMac ? '⌘K' : 'Ctrl K'}
          </Box>
        </Box>
        <IconButton
          onClick={openPalette}
          aria-label="Open command palette"
          sx={{ display: { xs: 'flex', sm: 'none' }, color: '#777', p: 0.5 }}
        >
          <SearchIcon fontSize="small" />
        </IconButton>
      </Toolbar>
      <Box
        sx={{
          display: { xs: 'flex', sm: 'none' },
          justifyContent: 'space-between',
          px: 1.5,
          borderTop: '1px solid #141414',
        }}
      >
        {links(true)}
      </Box>
    </AppBar>
  );
};

export default Navbar;
