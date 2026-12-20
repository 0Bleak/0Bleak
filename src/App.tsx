import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import { BrowserRouter as Router } from 'react-router-dom';
import { darkTheme } from './styles/theme';
import Navbar from './components/Navbar';
import Logo from './components/Logo';
import RoutesComponent from './routing/RoutesComponent';
import Player from './components/Player';
import RouteEffects from './routing/RouteEffects';
import BeatDriver from './music/BeatDriver';
import CommandPalette from './ui/CommandPalette';
import Toast from './ui/Toast';

function App() {
  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Router basename={import.meta.env.BASE_URL}>
        <RouteEffects />
        <BeatDriver />
        {/* bronze light from above that swells with the music's low end */}
        <Box
          aria-hidden
          sx={{
            position: 'fixed',
            left: 0,
            right: 0,
            top: 0,
            height: '70vh',
            zIndex: -1,
            pointerEvents: 'none',
            background: 'radial-gradient(ellipse 70% 60% at 50% -10%, rgba(139,115,85,0.22), transparent 70%)',
            opacity: 'var(--beat, 0)',
            transformOrigin: 'top',
            transform: 'scaleY(calc(0.85 + var(--beat, 0) * 0.3))',
            willChange: 'opacity, transform',
          }}
        />
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar />
          <Box component="main" sx={{ flexGrow: 1 }}>
            <RoutesComponent />
          </Box>
          <Box
            component="footer"
            sx={{
              pt: 3,
              pb: { xs: 12, sm: 3 },
              textAlign: 'center',
              borderTop: '1px solid #1a1a1a',
              color: '#444',
              fontSize: '0.7rem',
              fontFamily: '"JetBrains Mono", monospace',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
            }}
          >
            <Box sx={{ opacity: 0.5 }}>
              <Logo size={12} />
            </Box>
            mohammed tamimi / 2026
          </Box>
          <Player />
          <CommandPalette />
          <Toast />
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;