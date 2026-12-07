import { type CSSProperties, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/configureStore';
import { hentOenskerAction } from '../../store/oensker/oenskerActions';
import { selectOensker, selectOenskerFeil, selectOenskerStatus } from '../../store/oensker/oenskerSelectors';
import Oenske from './oenske/Oenske';
import Oenskebrev from './oenskebrev/Oenskebrev';
import './oensker.css';
import { lagFremdriftstekst, regnUtFremdrift } from './oenskerUtil';

const Oensker = () => {
  const dispatch = useAppDispatch();

  const oensker = useAppSelector(selectOensker);
  const status = useAppSelector(selectOenskerStatus);
  const feil = useAppSelector(selectOenskerFeil);

  const fremdrift = regnUtFremdrift(oensker);

  useEffect(() => {
    dispatch(hentOenskerAction());
  }, [dispatch]);

  if (feil) {
    return (
      <div className="oensker">
        <section className="oensker__feil" role="alert">
          <h1 className="oensker__feil-tittel">Å nei! Reinsdyrene fant ikke frem.</h1>
          <p>Vi fikk ikke hentet ønskelisten din ({feil.message}). Last siden på nytt for å prøve igjen.</p>
        </section>
      </div>
    );
  }

  if (status === 'idle') {
    return (
      <div className="oensker">
        <p className="oensker__venter" role="status">
          Nissen leter frem ønskelisten din …
        </p>
      </div>
    );
  }

  return (
    <div className="oensker">
      <section className="oensker__intro">
        <p className="oensker__hilsen">Kjære julenisse,</p>
        <h1 className="oensker__tittel">Dette ønsker jeg meg i år</h1>
        <div className="oensker__fremdrift">
          <div
            className="oensker__stokk"
            role="progressbar"
            aria-label="Ønsker som har gått i oppfyllelse"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={fremdrift}
          >
            <div className="oensker__stokk-fyll" style={{ '--oensker-fremdrift': `${fremdrift}%` } as CSSProperties} />
          </div>
          <p className="oensker__fremdriftstekst" aria-live="polite">
            {lagFremdriftstekst(oensker)}
          </p>
        </div>
      </section>
      <div className="oensker__innhold">
        <Oenskebrev />
        {oensker.length > 0 && (
          <ul className="oensker__liste">
            {oensker.map((oenske) => (
              <Oenske key={oenske.id} oenske={oenske} />
            ))}
          </ul>
        )}
        {oensker.length === 0 && status !== 'pending' && (
          <p className="oensker__tom">
            <span className="oensker__tom-ikon" aria-hidden="true">
              🎄
            </span>
            Ingen ønsker ennå. Skriv det første, så kan nissen begynne å planlegge!
          </p>
        )}
        {status === 'pending' && (
          <div className="oensker__overlegg" role="status">
            <span className="oensker__snoekrystall" aria-hidden="true">
              ❄
            </span>
            <span className="oensker__overlegg-tekst">Nissen noterer …</span>
          </div>
        )}
      </div>
      <p className="oensker__signatur">Med juleglede og pepperkakesmuler</p>
    </div>
  );
};

export default Oensker;
