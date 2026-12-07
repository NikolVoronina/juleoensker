import type { RootState } from '../configureStore';

export const selectOensker = (state: RootState) => state.oensker.oensker;

export const selectOenskerStatus = (state: RootState) => state.oensker.status;

export const selectOenskerFeil = (state: RootState) => state.oensker.error;
