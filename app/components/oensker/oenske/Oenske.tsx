import { useState } from 'react';
import { useAppDispatch } from '../../../store/configureStore';
import { endreOenskeAction, slettOenskeAction } from '../../../store/oensker/oenskerActions';
import type { NyttOenske, Oenske as OenskeType } from '../../../types';
import { harEndringer } from '../../../utils/oenskeUtil';
import Knapp from '../knapp/Knapp';
import OenskeSkjema from '../oenskeSkjema/OenskeSkjema';
import './oenske.css';
import OenskeGittAv from './OenskeGittAv';

interface OenskeProps {
  oenske: OenskeType;
}

const Oenske = ({ oenske }: OenskeProps) => {
  const dispatch = useAppDispatch();

  const [redigerer, setRedigerer] = useState(false);
  const [bekrefterSletting, setBekrefterSletting] = useState(false);

  const klassenavn = ['oenske', oenske.mottatt && 'oenske--mottatt', redigerer && 'oenske--redigerer']
    .filter(Boolean)
    .join(' ');

  const onLagreEndringer = (endringer: NyttOenske) => {
    if (!harEndringer(oenske, endringer)) {
      setRedigerer(false);
      return;
    }

    dispatch(endreOenskeAction({ id: oenske.id, endringer })).then((resultat) => {
      if (endreOenskeAction.fulfilled.match(resultat)) {
        setRedigerer(false);
      }
    });
  };

  if (redigerer) {
    return (
      <li className={klassenavn}>
        <span className="oenske__hull" aria-hidden="true" />
        <OenskeSkjema
          startverdier={{ tittel: oenske.tittel, beskrivelse: oenske.beskrivelse, lenke: oenske.lenke }}
          lagretekst="Lagre ønsket"
          onLagre={onLagreEndringer}
          onAvbryt={() => setRedigerer(false)}
        />
      </li>
    );
  }

  return (
    <li className={klassenavn}>
      <span className="oenske__hull" aria-hidden="true" />
      {oenske.mottatt && (
        <span className="oenske__stempel" aria-hidden="true">
          Oppfylt
        </span>
      )}
      <label className="oenske__mottatt">
        <input
          type="checkbox"
          className="oenske__avkrysning"
          checked={oenske.mottatt}
          onChange={(event) =>
            dispatch(endreOenskeAction({ id: oenske.id, endringer: { mottatt: event.target.checked } }))
          }
        />
        <span
          className={['oenske__mottatt-tekst', oenske.mottatt && 'oenske__mottatt-tekst--ja'].filter(Boolean).join(' ')}
        >
          {oenske.mottatt ? 'Mottatt!' : 'Har du fått den?'}
        </span>
      </label>
      <h2 className="oenske__tittel">{oenske.tittel}</h2>
      {oenske.beskrivelse && <p className="oenske__beskrivelse">{oenske.beskrivelse}</p>}
      {oenske.lenke && (
        <a className="oenske__lenke" href={oenske.lenke} target="_blank" rel="noreferrer">
          Se ønsket i butikken ↗
        </a>
      )}
      {oenske.mottatt && <OenskeGittAv oenske={oenske} />}
      <div className="oenske__handlinger">
        {bekrefterSletting ? (
          <>
            <span className="oenske__spoersmaal">Vil du slette ønsket?</span>
            <Knapp variant="fare" onClick={() => dispatch(slettOenskeAction(oenske.id))}>
              Ja, slett
            </Knapp>
            <Knapp variant="lenke" onClick={() => setBekrefterSletting(false)}>
              Nei
            </Knapp>
          </>
        ) : (
          <>
            <Knapp variant="lenke" onClick={() => setRedigerer(true)}>
              ✎ Rediger
            </Knapp>
            <Knapp variant="lenke" onClick={() => setBekrefterSletting(true)}>
              ✕ Slett
            </Knapp>
          </>
        )}
      </div>
    </li>
  );
};

export default Oenske;
