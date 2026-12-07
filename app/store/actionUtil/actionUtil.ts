import { createAsyncThunk } from '@reduxjs/toolkit';
import type { ErrorDetail } from '#shared/errorDetail.types';
import type { AppDispatch, RootState } from '../configureStore';

export const createAppAsyncThunk = createAsyncThunk.withTypes<{
  state: RootState;
  dispatch: AppDispatch;
  rejectValue: ErrorDetail;
}>();

export const tilFeil = (feil: unknown): ErrorDetail => {
  if (feil instanceof Response) {
    return { status: feil.status, message: feil.statusText || `HTTP ${feil.status}` };
  }

  if (typeof feil === 'object' && feil !== null && 'status' in feil && typeof feil.status === 'number') {
    const { status, statusText, body } = feil as { status: number; statusText?: string; body?: Partial<ErrorDetail> };
    return { status, message: body?.message || statusText || `HTTP ${status}`, errors: body?.errors };
  }

  return { message: feil instanceof Error ? feil.message : String(feil) };
};
