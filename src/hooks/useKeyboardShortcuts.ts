import { useEffect } from 'react';
import { usePresentationStore } from '../stores/presentationStore';

export function useKeyboardShortcuts(): void {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const store = usePresentationStore.getState();

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
          e.preventDefault();
          store.nextSlide();
          break;

        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault();
          store.prevSlide();
          break;

        case 'F5':
          e.preventDefault();
          store.setBlackout(!store.isBlackout);
          break;

        case 'Escape':
          e.preventDefault();
          store.clearOutput();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
