import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

const STORAGE_KEY = 'olist-visdat-theme';

function applyThemeToDom(nextTheme) {
  const root = document.documentElement;
  if (nextTheme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  window.localStorage.setItem(STORAGE_KEY, nextTheme);
}

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return 'light';
  });

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  const toggleTheme = useCallback(
    (event) => {
      const nextTheme = theme === 'dark' ? 'light' : 'dark';
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (
        typeof document === 'undefined' ||
        typeof document.startViewTransition !== 'function' ||
        prefersReducedMotion
      ) {
        applyThemeToDom(nextTheme);
        setTheme(nextTheme);
        return;
      }

      const rect = event?.currentTarget?.getBoundingClientRect?.();
      const x = rect ? rect.left + rect.width / 2 : event?.clientX ?? window.innerWidth - 36;
      const y = rect ? rect.top + rect.height / 2 : event?.clientY ?? 32;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const root = document.documentElement;
      root.setAttribute('data-theme-transitioning', 'true');

      const transition = document.startViewTransition(() => {
        flushSync(() => {
          applyThemeToDom(nextTheme);
          setTheme(nextTheme);
        });
      });

      transition.ready
        .then(() => {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 540,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {
          // Graceful fallback if view transition is interrupted
        });

      transition.finished.finally(() => {
        root.removeAttribute('data-theme-transitioning');
      });
    },
    [theme]
  );

  return { theme, isDark: theme === 'dark', toggleTheme };
}
