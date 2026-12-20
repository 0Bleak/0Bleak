import { Box, Container, Typography, Button } from '@mui/material';
import { motion } from 'framer-motion';
import { Link as RouterLink } from 'react-router-dom';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Portrait from '../components/Portrait';
import Typewriter from '../components/Typewriter';

const PHRASES = [
  'systems engineer',
  'networks · backends · low-level',
  '5g / o-ran on real radios',
  'probably listening to opeth',
];

const Home = () => {
  return (
    <Box
      sx={{
        minHeight: { xs: 'calc(100svh - 86px)', sm: 'calc(100vh - 48px)' },
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Portrait />
      <Container
        maxWidth="md"
        sx={{
          position: 'relative',
          zIndex: 1,
          pointerEvents: 'none',
          '& a, & button': { pointerEvents: 'auto' },
          '& p, & span': { textShadow: '0 1px 12px rgba(10,10,10,0.9)' },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 6,
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Typography
              variant="overline"
              sx={{
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                color: { xs: '#888', md: '#777' },
                minHeight: '2.66em',
                '&::before': {
                  content: '""',
                  width: 24,
                  height: '1px',
                  bgcolor: '#8b7355',
                },
              }}
            >
              <span>
                0bleak · <Typewriter phrases={PHRASES} />
              </span>
            </Typography>
            <Typography variant="h1" sx={{ mb: 2, textShadow: '0 2px 30px rgba(10,10,10,0.8)' }}>
              Mohammed Tamimi
            </Typography>
            <Typography
              variant="body1"
              sx={{ mb: 5, maxWidth: 520, color: '#666', lineHeight: 1.8 }}
            >
              I love systems engineering, low-level programming, security, and machine learning.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                size="small"
                endIcon={<ArrowForwardIcon sx={{ fontSize: '0.9rem !important' }} />}
                component={RouterLink}
                to="/projects"
                sx={{
                  bgcolor: '#e0e0e0',
                  color: '#0a0a0a',
                  '&:hover': { bgcolor: '#fff' },
                  '& .MuiButton-endIcon': { transition: 'transform 0.2s ease' },
                  '&:hover .MuiButton-endIcon': { transform: 'translateX(3px)' },
                }}
              >
                projects
              </Button>
              <Button
                variant="outlined"
                size="small"
                component={RouterLink}
                to="/contact"
                sx={{
                  borderColor: '#333',
                  color: '#888',
                  bgcolor: 'rgba(10,10,10,0.6)',
                  '&:hover': { borderColor: '#8b7355', color: '#ccc', bgcolor: 'transparent' },
                }}
              >
                contact
              </Button>
            </Box>
          </motion.div>

        </Box>
      </Container>
    </Box>
  );
};

export default Home;
