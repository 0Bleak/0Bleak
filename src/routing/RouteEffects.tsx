import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { navItems } from './navItems';

/** Give each page its own tab title. (Scroll reset happens in RoutesComponent, after the exit animation.) */
const RouteEffects = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const item = navItems.find((n) => n.path === pathname);
    document.title = !item || item.path === '/' ? '0Bleak' : `${item.label} · 0Bleak`;
  }, [pathname]);

  return null;
};

export default RouteEffects;
