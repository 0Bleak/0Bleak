import { Box } from '@mui/material';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { useUi } from './uiStore';

const Toast = () => {
  const toast = useUi((s) => s.toast);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => useUi.setState({ toast: null }), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <AnimatePresence>
      {toast && (
        <Box
          key={toast.id}
          role="status"
          component={motion.div}
          initial={{ opacity: 0, y: -12, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: -12, x: '-50%' }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          sx={{
            position: 'fixed',
            top: { xs: 100, sm: 64 },
            left: '50%',
            zIndex: 1500,
            px: 2,
            py: 1,
            borderRadius: '8px',
            bgcolor: 'rgba(17,17,17,0.92)',
            backdropFilter: 'blur(12px)',
            border: '1px solid #2a2a2a',
            borderLeft: '2px solid #8b7355',
            color: '#d0d0d0',
            fontSize: '0.72rem',
            fontFamily: '"JetBrains Mono", monospace',
            whiteSpace: 'nowrap',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          }}
        >
          {toast.text}
        </Box>
      )}
    </AnimatePresence>
  );
};

export default Toast;
