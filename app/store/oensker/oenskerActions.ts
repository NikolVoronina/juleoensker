import { Toast } from '@statens-pensjonskasse/designsystem-intern';
import { WebRequest } from '@statens-pensjonskasse/webrequest';
import { APPLIKASJON_ID } from '#shared/applikasjon';
import { TOAST_OPTIONS } from '../../konstanter';
import type { NyttOenske, Oenske, OenskeEndringer } from '../../types';
import { harEndringer } from '../../utils/oenskeUtil';
import { createAppAsyncThunk, tilFeil } from '../actionUtil/actionUtil';
import { selectOensker, selectOenskerStatus } from './oenskerSelectors';

const OENSKER_API = '/api/oensker';

export const hentOenskerAction = createAppAsyncThunk(
  'oensker/hent',
  (_: undefined, { rejectWithValue }) => {
    return WebRequest.get<Oenske[]>({
      applicationId: APPLIKASJON_ID,
      url: OENSKER_API,
    })
      .then(({ body }) => {
        return body;
      })
      .catch((feil) => {
        return rejectWithValue(tilFeil(feil));
      });
  },
  {
    condition: (_, { getState }) => {
      return selectOenskerStatus(getState()) !== 'pending';
    },
  },
);

export const opprettOenskeAction = createAppAsyncThunk(
  'oensker/opprett',
  (nyttOenske: NyttOenske, { rejectWithValue }) => {
    return WebRequest.post<Oenske>({
      applicationId: APPLIKASJON_ID,
      url: OENSKER_API,
      obj: nyttOenske,
    })
      .then(() => {
        return WebRequest.get<Oenske[]>({
          applicationId: APPLIKASJON_ID,
          url: OENSKER_API,
        });
      })
      .then(({ body }) => {
        return body;
      })
      .catch((feil) => {
        Toast.feil('Noe gikk galt da ønsket skulle sendes til nissen.', TOAST_OPTIONS);
        return rejectWithValue(tilFeil(feil));
      });
  },
);

interface EndreOenskeActionProps {
  id: string;
  endringer: OenskeEndringer;
}

export const endreOenskeAction = createAppAsyncThunk(
  'oensker/endre',
  ({ id, endringer }: EndreOenskeActionProps, { getState, rejectWithValue }) => {
    const oensker = selectOensker(getState());
    const oenske = oensker.find((o) => o.id === id);

    if (!oenske) {
      return Promise.resolve(oensker);
    }

    return WebRequest.patch<Oenske>({
      applicationId: APPLIKASJON_ID,
      url: `${OENSKER_API}/${oenske.id}`,
      query: { sistEndretTidspunkt: oenske.sistEndretTidspunkt },
      obj: endringer,
    })
      .then(() => {
        return WebRequest.get<Oenske[]>({
          applicationId: APPLIKASJON_ID,
          url: OENSKER_API,
        });
      })
      .then(({ body }) => {
        return body;
      })
      .catch((feil) => {
        Toast.feil('Noe gikk galt ved endring av ønsket.', TOAST_OPTIONS);
        return rejectWithValue(tilFeil(feil));
      });
  },
  {
    condition: ({ id, endringer }, { getState }) => {
      const oenske = selectOensker(getState()).find((o) => o.id === id);
      return !!oenske && harEndringer(oenske, endringer);
    },
  },
);

export const slettOenskeAction = createAppAsyncThunk('oensker/slett', (id: string, { rejectWithValue }) => {
  return WebRequest.del<void>({
    applicationId: APPLIKASJON_ID,
    url: `${OENSKER_API}/${id}`,
  })
    .then(() => {
      return WebRequest.get<Oenske[]>({
        applicationId: APPLIKASJON_ID,
        url: OENSKER_API,
      });
    })
    .then(({ body }) => {
      return body;
    })
    .catch((feil) => {
      Toast.feil('Noe gikk galt ved sletting av ønsket.', TOAST_OPTIONS);
      return rejectWithValue(tilFeil(feil));
    });
});
