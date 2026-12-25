import type { RootView } from '@/src/shared/types';

declare global {
  interface Window {
    __ROOT__?: RootView;
  }
}

export {};
