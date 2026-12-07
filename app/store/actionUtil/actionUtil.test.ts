import { describe, expect, it } from 'vitest';
import { tilFeil } from './actionUtil';

describe('tilFeil', () => {
  it('gjør om alle avvisninger fra WebRequest til et vanlig objekt, siden Response og Error ikke kan lagres i state', () => {
    const feil = [
      tilFeil(new Response(null, { status: 401, statusText: 'Unauthorized' })),
      tilFeil({ status: 500, statusText: 'Internal Server Error' }),
      tilFeil(new Error('Failed to fetch')),
    ];

    for (const enFeil of feil) {
      expect(Object.getPrototypeOf(enFeil)).toBe(Object.prototype);
      expect(structuredClone(enFeil)).toEqual(enFeil);
    }
  });

  it('bruker status og statusText fra Response-objektet, som WebRequest avviser med ved 401', () => {
    expect(tilFeil(new Response(null, { status: 401, statusText: 'Unauthorized' }))).toEqual({
      status: 401,
      message: 'Unauthorized',
    });
  });

  it('lager en melding av statuskoden når Response mangler statusText', () => {
    expect(tilFeil(new Response(null, { status: 401 }))).toEqual({ status: 401, message: 'HTTP 401' });
  });

  it('henter feilmeldingen fra tjenesten i body ved HTTP-feil, der WebRequest avviser med et vanlig objekt', () => {
    const avvisning = {
      status: 400,
      statusText: 'Bad Request',
      body: { message: 'Ugyldig tekstmal', errors: [{ message: 'Mangler #T' }] },
    };

    expect(tilFeil(avvisning)).toEqual({
      status: 400,
      message: 'Ugyldig tekstmal',
      errors: [{ message: 'Mangler #T' }],
    });
  });

  it('faller tilbake til statusText og deretter statuskoden når body ikke har noen melding', () => {
    expect(tilFeil({ status: 503, statusText: 'Service Unavailable' }).message).toBe('Service Unavailable');
    expect(tilFeil({ status: 503 }).message).toBe('HTTP 503');
  });

  it('bruker meldingen fra Error, som WebRequest avviser med ved nettverksfeil, tidsavbrudd og svar som ikke er JSON', () => {
    expect(tilFeil(new Error('Failed to fetch'))).toEqual({ message: 'Failed to fetch' });
  });

  it('gjør om ukjente avvisninger til tekst', () => {
    expect(tilFeil('noe gikk galt')).toEqual({ message: 'noe gikk galt' });
  });
});
