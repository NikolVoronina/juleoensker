import type { Oenske, OenskeEndringer } from '../types';

export const harEndringer = (oenske: Oenske, endringer: OenskeEndringer): boolean =>
  Object.entries(endringer).some(([felt, verdi]) => oenske[felt as keyof OenskeEndringer] !== verdi);
