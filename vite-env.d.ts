/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SHOW_BUSINESS_SNAPSHOT?: string;
  readonly VITE_FREE_CHECK_APP_ORIGIN?: string;
  readonly VITE_API_BASE_URL: string;
  readonly VITE_LEADGEN_TRACKING_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
