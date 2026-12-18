import type { RootView } from '../shared/types';

declare global {
  interface Window {
    __ROOT__?: RootView;
  }
}

export {};
