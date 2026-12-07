import { describe, expect, it } from 'vitest';
import type { Oenske } from '../../types';
import { lagFremdriftstekst, regnUtFremdrift, tellMottatte } from './oenskerUtil';

const oenske = (mottatt: boolean): Oenske => ({
  id: crypto.randomUUID(),
  tittel: 'Ullsokker',
  beskrivelse: '',
  lenke: '',
  mottatt,
  gittAv: '',
  opprettetTidspunkt: '2026-12-01T00:00:00.000Z',
  sistEndretTidspunkt: '2026-12-01T00:00:00.000Z',
});

describe('tellMottatte', () => {
  it('teller bare ønskene som er mottatt', () => {
    expect(tellMottatte([oenske(true), oenske(false), oenske(true)])).toBe(2);
  });
});

describe('regnUtFremdrift', () => {
  it('gir andelen mottatte ønsker i hele prosent, så stolpen fylles riktig', () => {
    expect(regnUtFremdrift([oenske(true), oenske(false), oenske(false)])).toBe(33);
    expect(regnUtFremdrift([oenske(true), oenske(true)])).toBe(100);
  });

  it('gir 0 for en tom liste i stedet for å dele på null', () => {
    expect(regnUtFremdrift([])).toBe(0);
  });
});

describe('lagFremdriftstekst', () => {
  it('oppmuntrer til å skrive det første ønsket når listen er tom', () => {
    expect(lagFremdriftstekst([])).toBe('Listen er tom, og nissen venter spent på brevet ditt.');
  });

  it('feirer når alle ønskene er oppfylt, med riktig entall og flertall', () => {
    expect(lagFremdriftstekst([oenske(true)])).toBe('Ønsket ditt har gått i oppfyllelse! God jul!');
    expect(lagFremdriftstekst([oenske(true), oenske(true)])).toBe('Alle 2 ønskene har gått i oppfyllelse! God jul!');
  });

  it('sier hvor mange som venter når ingen er mottatt ennå', () => {
    expect(lagFremdriftstekst([oenske(false)])).toBe('Ett ønske venter på julaften.');
    expect(lagFremdriftstekst([oenske(false), oenske(false)])).toBe('2 ønsker venter på julaften.');
  });

  it('viser hvor mange av ønskene som er oppfylt', () => {
    expect(lagFremdriftstekst([oenske(true), oenske(false), oenske(false)])).toBe(
      '1 av 3 ønsker har gått i oppfyllelse.',
    );
  });
});
