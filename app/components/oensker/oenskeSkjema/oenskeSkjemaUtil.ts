import type { NyttOenske } from '../../../types';

export const erGyldigLenke = (lenke: string): boolean => {
  if (lenke === '') {
    return true;
  }

  try {
    const { protocol } = new URL(lenke);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
};

export const finnSkjemafeil = (verdier: NyttOenske): Partial<Record<keyof NyttOenske, string>> => {
  const feil: Partial<Record<keyof NyttOenske, string>> = {};

  if (verdier.tittel.trim() === '') {
    feil.tittel = 'Nissen trenger å vite hva du ønsker deg.';
  }

  if (!erGyldigLenke(verdier.lenke.trim())) {
    feil.lenke = 'Lenken må begynne med http:// eller https://.';
  }

  return feil;
};

export const trimVerdier = (verdier: NyttOenske): NyttOenske => ({
  tittel: verdier.tittel.trim(),
  beskrivelse: verdier.beskrivelse.trim(),
  lenke: verdier.lenke.trim(),
});
