import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  accountId: '50cf5c2857279036993226e8074087fe',
  worker: {
    name: 'binyanim',
    entrypoint: 'src/worker/index.ts',
    compatibilityDate: '2026-12-15',
    domains: ['binyanimator.redshoes.pro'],
    assets: {
      notFoundHandling: 'single-page-application',
      // Every language of src/shared/lang.ts, written out: `cf dev` does not start when this file imports from src.
      runWorkerFirst: ['/api/*', '/r/*', '/uk', '/uk/*', '/ro', '/ro/*'],
    },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ name: 'binyanim', id: '20f1b702-45fe-4e6c-ae8a-9e7f40129b24' }),
    },
  },
});
