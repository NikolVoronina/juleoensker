import { createSlice, isFulfilled, isPending, isRejected } from '@reduxjs/toolkit';
import type { ErrorDetail } from '#shared/errorDetail.types';
import type { Oenske } from '../../types';
import { endreOenskeAction, hentOenskerAction, opprettOenskeAction, slettOenskeAction } from './oenskerActions';

const ENDRINGSACTIONS = [opprettOenskeAction, endreOenskeAction, slettOenskeAction] as const;

interface OenskerState {
  oensker: Oenske[];
  status: 'idle' | 'pending' | 'success' | 'rejected';
  error?: ErrorDetail;
}

const initialState: OenskerState = {
  oensker: [],
  status: 'idle',
};

const oenskerSlice = createSlice({
  name: 'oensker',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(hentOenskerAction.rejected, (state, action) => {
      state.status = 'rejected';
      state.error = action.payload ?? { message: action.error.message ?? 'Ukjent feil' };
    });
    builder.addMatcher(isPending(hentOenskerAction, ...ENDRINGSACTIONS), (state) => {
      state.status = 'pending';
      state.error = undefined;
    });
    builder.addMatcher(isFulfilled(hentOenskerAction, ...ENDRINGSACTIONS), (state, action) => {
      state.status = 'success';
      state.oensker = action.payload;
    });
    builder.addMatcher(isRejected(...ENDRINGSACTIONS), (state) => {
      state.status = 'rejected';
    });
  },
});

export default oenskerSlice.reducer;
