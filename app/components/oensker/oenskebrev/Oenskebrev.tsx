import { useId, useState } from 'react';
import { useAppDispatch } from '../../../store/configureStore';
import { opprettOenskeAction } from '../../../store/oensker/oenskerActions';
import type { NyttOenske } from '../../../types';
import OenskeSkjema from '../oenskeSkjema/OenskeSkjema';
import './oenskebrev.css';

const TOMT_OENSKE: NyttOenske = { tittel: '', beskrivelse: '', lenke: '' };

const Oenskebrev = () => {
  const dispatch = useAppDispatch();
  const tittelId = useId();

  const [skriver, setSkriver] = useState(false);

  const onLagre = (nyttOenske: NyttOenske) => {
    dispatch(opprettOenskeAction(nyttOenske)).then((resultat) => {
      if (opprettOenskeAction.fulfilled.match(resultat)) {
        setSkriver(false);
      }
    });
  };

  if (!skriver) {
    return (
      <button type="button" className="oenskebrev oenskebrev--lukket" onClick={() => setSkriver(true)}>
        <span className="oenskebrev__konvolutt" aria-hidden="true">
          ✉
        </span>
        Skriv et nytt ønske til nissen
      </button>
    );
  }

  return (
    <section className="oenskebrev" aria-labelledby={tittelId}>
      <span className="oenskebrev__segl" aria-hidden="true">
        ❦
      </span>
      <h2 id={tittelId} className="oenskebrev__tittel">
        Kjære nissen, i år ønsker jeg meg …
      </h2>
      <OenskeSkjema
        startverdier={TOMT_OENSKE}
        lagretekst="Send til Nordpolen ✦"
        onLagre={onLagre}
        onAvbryt={() => setSkriver(false)}
      />
    </section>
  );
};

export default Oenskebrev;
