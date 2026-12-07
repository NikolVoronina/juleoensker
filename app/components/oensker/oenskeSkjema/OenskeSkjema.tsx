import { type FormEvent, useId, useState } from 'react';
import type { NyttOenske } from '../../../types';
import Knapp from '../knapp/Knapp';
import './oenske-skjema.css';
import { finnSkjemafeil, trimVerdier } from './oenskeSkjemaUtil';

interface OenskeSkjemaProps {
  startverdier: NyttOenske;
  lagretekst: string;
  onLagre: (verdier: NyttOenske) => void;
  onAvbryt: () => void;
}

const OenskeSkjema = ({ startverdier, lagretekst, onLagre, onAvbryt }: OenskeSkjemaProps) => {
  const tittelId = useId();
  const beskrivelseId = useId();
  const lenkeId = useId();

  const [verdier, setVerdier] = useState(startverdier);
  const [visFeil, setVisFeil] = useState(false);

  const feil = visFeil ? finnSkjemafeil(verdier) : {};

  const onSubmitSkjema = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (Object.keys(finnSkjemafeil(verdier)).length > 0) {
      setVisFeil(true);
      return;
    }

    onLagre(trimVerdier(verdier));
  };

  return (
    <form className="oenske-skjema" onSubmit={onSubmitSkjema} noValidate>
      <div className="oenske-skjema__felt">
        <label className="oenske-skjema__etikett" htmlFor={tittelId}>
          Hva ønsker du deg?
        </label>
        <input
          id={tittelId}
          className={['oenske-skjema__inndata', feil.tittel && 'oenske-skjema__inndata--feil']
            .filter(Boolean)
            .join(' ')}
          value={verdier.tittel}
          maxLength={120}
          placeholder="F.eks. en kopp varm kakao med marshmallows"
          aria-invalid={!!feil.tittel}
          aria-describedby={feil.tittel ? `${tittelId}-feil` : undefined}
          onChange={(event) => setVerdier({ ...verdier, tittel: event.target.value })}
        />
        {feil.tittel && (
          <p id={`${tittelId}-feil`} className="oenske-skjema__feil">
            {feil.tittel}
          </p>
        )}
      </div>
      <div className="oenske-skjema__felt">
        <label className="oenske-skjema__etikett" htmlFor={beskrivelseId}>
          Fortell nissen litt mer <span className="oenske-skjema__valgfritt">(valgfritt)</span>
        </label>
        <textarea
          id={beskrivelseId}
          className="oenske-skjema__inndata oenske-skjema__inndata--tekstomraade"
          value={verdier.beskrivelse}
          maxLength={1000}
          rows={3}
          placeholder="Farge, størrelse, eller hvorfor akkurat dette betyr så mye …"
          onChange={(event) => setVerdier({ ...verdier, beskrivelse: event.target.value })}
        />
      </div>
      <div className="oenske-skjema__felt">
        <label className="oenske-skjema__etikett" htmlFor={lenkeId}>
          Lenke til butikken <span className="oenske-skjema__valgfritt">(valgfritt)</span>
        </label>
        <input
          id={lenkeId}
          type="url"
          className={['oenske-skjema__inndata', feil.lenke && 'oenske-skjema__inndata--feil'].filter(Boolean).join(' ')}
          value={verdier.lenke}
          maxLength={2000}
          placeholder="https://"
          aria-invalid={!!feil.lenke}
          aria-describedby={feil.lenke ? `${lenkeId}-feil` : undefined}
          onChange={(event) => setVerdier({ ...verdier, lenke: event.target.value })}
        />
        {feil.lenke && (
          <p id={`${lenkeId}-feil`} className="oenske-skjema__feil">
            {feil.lenke}
          </p>
        )}
      </div>
      <div className="oenske-skjema__knapper">
        <Knapp type="submit">{lagretekst}</Knapp>
        <Knapp variant="lenke" onClick={onAvbryt}>
          Avbryt
        </Knapp>
      </div>
    </form>
  );
};

export default OenskeSkjema;
