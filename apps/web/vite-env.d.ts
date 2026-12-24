/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly API_BASE_URL?: string;
  readonly SITE_URL?: string;
  readonly MEDIA_BASE_URL?: string;
  readonly APP_NAME?: string;
  readonly APP_VERSION?: string;
  readonly DEFAULT_PINCODE?: string;
  readonly PAYMENT_GATEWAY_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
