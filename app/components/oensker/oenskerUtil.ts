import type { Oenske } from '../../types';

export const tellMottatte = (oensker: Oenske[]): number => oensker.filter((oenske) => oenske.mottatt).length;

export const regnUtFremdrift = (oensker: Oenske[]): number =>
  oensker.length === 0 ? 0 : Math.round((tellMottatte(oensker) / oensker.length) * 100);

export const lagFremdriftstekst = (oensker: Oenske[]): string => {
  const antallMottatt = tellMottatte(oensker);

  if (oensker.length === 0) {
    return 'Listen er tom, og nissen venter spent på brevet ditt.';
  }

  if (antallMottatt === oensker.length) {
    return oensker.length === 1
      ? 'Ønsket ditt har gått i oppfyllelse! God jul!'
      : `Alle ${oensker.length} ønskene har gått i oppfyllelse! God jul!`;
  }

  if (antallMottatt === 0) {
    return oensker.length === 1 ? 'Ett ønske venter på julaften.' : `${oensker.length} ønsker venter på julaften.`;
  }

  return `${antallMottatt} av ${oensker.length} ønsker har gått i oppfyllelse.`;
};
