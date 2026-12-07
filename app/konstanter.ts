import { Toast } from '@statens-pensjonskasse/designsystem-intern';
import { APPLIKASJON_ID } from '#shared/applikasjon';

export const TOAST_OPTIONS = {
  ...Toast.defaultOptions,
  containerId: APPLIKASJON_ID,
};
