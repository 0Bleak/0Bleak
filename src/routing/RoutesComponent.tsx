import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ReactNode, useEffect } from 'react';
import Home from '../main_components/Home';
import About from '../main_components/About';
import Projects from '../main_components/Projects';
import Experience from '../main_components/Experience';
import Contact from '../main_components/Contact';
import { usePlayer } from '../music/playerStore';

/** Old /music links open the player instead. */
const MusicRedirect = () => {
  const setOpen = usePlayer((s) => s.setOpen);
  useEffect(() => setOpen(true), [setOpen]);
  return <Navigate to="/" replace />;
};

/* Each page dissolves out and develops in, like the portrait. */
const Page = ({ children }: { children: ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
    animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
    exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

const RoutesComponent = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false} onExitComplete={() => window.scrollTo(0, 0)}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Page><Home /></Page>} />
        <Route path="/about" element={<Page><About /></Page>} />
        <Route path="/experience" element={<Page><Experience /></Page>} />
        <Route path="/projects" element={<Page><Projects /></Page>} />
        <Route path="/music" element={<MusicRedirect />} />
        <Route path="/contact" element={<Page><Contact /></Page>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
};

export default RoutesComponent;
