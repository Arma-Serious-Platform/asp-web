import { useSyncExternalStore } from 'react';

/** Телефон, зокрема повернутий набік: списки й меню відкриваються знизу екрана. */
const SHEET_QUERY = '(max-width: 639px), (max-height: 479px)';

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(SHEET_QUERY);
  query.addEventListener('change', onChange);

  return () => query.removeEventListener('change', onChange);
};

export const useIsSheet = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(SHEET_QUERY).matches,
    () => false,
  );
