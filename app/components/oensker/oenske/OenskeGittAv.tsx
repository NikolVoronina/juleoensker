import { type FormEvent, useId, useState } from 'react';
import { useAppDispatch } from '../../../store/configureStore';
import { endreOenskeAction } from '../../../store/oensker/oenskerActions';
import type { Oenske } from '../../../types';
import Knapp from '../knapp/Knapp';

interface OenskeGittAvProps {
  oenske: Oenske;
}

const OenskeGittAv = ({ oenske }: OenskeGittAvProps) => {
  const dispatch = useAppDispatch();
  const gittAvId = useId();

  const [redigerer, setRedigerer] = useState(!oenske.gittAv);
  const [gittAv, setGittAv] = useState(oenske.gittAv);

  const onSubmitGittAv = (event: FormEvent<HTMLFormElement>) => {
    const nyGittAv = gittAv.trim();
    event.preventDefault();

    if (nyGittAv === oenske.gittAv) {
      setRedigerer(false);
      return;
    }

    dispatch(endreOenskeAction({ id: oenske.id, endringer: { gittAv: nyGittAv } })).then((resultat) => {
      if (endreOenskeAction.fulfilled.match(resultat)) {
        setRedigerer(false);
      }
    });
  };

  const onClickAvbryt = () => {
    setGittAv(oenske.gittAv);
    setRedigerer(false);
  };

  if (!redigerer && oenske.gittAv) {
    return (
      <p className="oenske__gitt-av">
        <span className="oenske__fra">Fra</span>
        <span className="oenske__giver">{oenske.gittAv}</span>
        <span className="oenske__hjerte" aria-hidden="true">
          ♥
        </span>
        <Knapp variant="lenke" onClick={() => setRedigerer(true)}>
          Endre
        </Knapp>
      </p>
    );
  }

  return (
    <form className="oenske__gitt-av-skjema" onSubmit={onSubmitGittAv}>
      <label className="oenske__gitt-av-etikett" htmlFor={gittAvId}>
        Hvem fikk du den av?
      </label>
      <div className="oenske__gitt-av-rad">
        <input
          id={gittAvId}
          className="oenske__gitt-av-inndata"
          value={gittAv}
          maxLength={100}
          placeholder="Mormor, nissen, en hemmelig beundrer …"
          onChange={(event) => setGittAv(event.target.value)}
        />
        <Knapp type="submit" variant="sekundaer">
          Lagre
        </Knapp>
        {oenske.gittAv && (
          <Knapp variant="lenke" onClick={onClickAvbryt}>
            Avbryt
          </Knapp>
        )}
      </div>
    </form>
  );
};

export default OenskeGittAv;
