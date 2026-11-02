'use client';

import { AnimatePresence } from 'motion/react';

import { usePathname } from '@/i18n/navigation';
import { isPanelPath } from '@/lib/panel-routes';
import { PublicBottomNav } from '@/components/mobile/public-bottom-nav';
import { PanelBottomNav } from '@/components/mobile/panel-bottom-nav';

/**
 * Survives public ↔ dashboard layout swaps so Motion can morph the bottom nav
 * when moving between landing and panel (e.g. profile).
 */
export function MobileBottomChrome() {
  const pathname = usePathname();
  const mode = isPanelPath(pathname) ? 'panel' : 'public';

  return (
    <AnimatePresence mode='wait' initial={false}>
      {mode === 'panel' ? (
        <PanelBottomNav key='panel-bnav' />
      ) : (
        <PublicBottomNav key='public-bnav' />
      )}
    </AnimatePresence>
  );
}
