import { describe, expect, it } from 'vitest';
import { erGyldigLenke, finnSkjemafeil, trimVerdier } from './oenskeSkjemaUtil';

describe('erGyldigLenke', () => {
  it('godtar en tom lenke, siden lenken er valgfri', () => {
    expect(erGyldigLenke('')).toBe(true);
  });

  it('godtar bare http og https, de samme lenkene som backend godtar', () => {
    expect(erGyldigLenke('https://www.nissen.no')).toBe(true);
    expect(erGyldigLenke('http://www.nissen.no')).toBe(true);
    expect(erGyldigLenke('www.nissen.no')).toBe(false);
    expect(erGyldigLenke('javascript:alert(1)')).toBe(false);
  });
});

describe('finnSkjemafeil', () => {
  it('gir ingen feil for et utfylt ønske', () => {
    expect(finnSkjemafeil({ tittel: 'Ullsokker', beskrivelse: '', lenke: 'https://sokker.no' })).toEqual({});
  });

  it('krever tittel, også når brukeren bare har skrevet mellomrom', () => {
    expect(finnSkjemafeil({ tittel: '   ', beskrivelse: '', lenke: '' })).toHaveProperty('tittel');
  });

  it('viser feil på lenken før skjemaet sendes, så brukeren slipper å vente på svar fra serveren', () => {
    expect(finnSkjemafeil({ tittel: 'Bok', beskrivelse: '', lenke: 'bok.no' })).toHaveProperty('lenke');
  });
});

describe('trimVerdier', () => {
  it('fjerner mellomrom rundt alle feltene, så de ser like ut i listen som når de ble skrevet', () => {
    expect(trimVerdier({ tittel: ' Bok ', beskrivelse: ' Spennende\n', lenke: ' https://bok.no ' })).toEqual({
      tittel: 'Bok',
      beskrivelse: 'Spennende',
      lenke: 'https://bok.no',
    });
  });
});
