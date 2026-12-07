import { describe, expect, it } from 'vitest';
import type { Oenske } from '../types';
import { harEndringer } from './oenskeUtil';

const OENSKE: Oenske = {
  id: '1',
  tittel: 'Ullsokker',
  beskrivelse: 'Røde',
  lenke: '',
  mottatt: false,
  gittAv: '',
  opprettetTidspunkt: '2026-12-01T00:00:00.000Z',
  sistEndretTidspunkt: '2026-12-01T00:00:00.000Z',
};

describe('harEndringer', () => {
  it('ser endringer i ett eller flere felter', () => {
    expect(harEndringer(OENSKE, { mottatt: true })).toBe(true);
    expect(harEndringer(OENSKE, { tittel: 'Ullsokker', beskrivelse: 'Grønne' })).toBe(true);
  });

  it('ser at et skjema som lagres uten endringer ikke trenger noe kall til serveren', () => {
    expect(harEndringer(OENSKE, { tittel: 'Ullsokker', beskrivelse: 'Røde', lenke: '' })).toBe(false);
    expect(harEndringer(OENSKE, {})).toBe(false);
  });
});
