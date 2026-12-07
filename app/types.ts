export interface Oenske {
  id: string;
  tittel: string;
  beskrivelse: string;
  lenke: string;
  mottatt: boolean;
  gittAv: string;
  opprettetTidspunkt: string;
  sistEndretTidspunkt: string;
}

export interface NyttOenske {
  tittel: string;
  beskrivelse: string;
  lenke: string;
}

export type OenskeEndringer = Partial<Pick<Oenske, 'tittel' | 'beskrivelse' | 'lenke' | 'mottatt' | 'gittAv'>>;
