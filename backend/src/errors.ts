export class HttpError extends Error {
  constructor(public statusCode: number, message: string, public code?: string) { super(message); }
}

export function requireRevision(actual: number, expected: number) {
  if (actual !== expected) throw new HttpError(409, 'Otra persona modificó este registro. Revisá la versión vigente.', 'REVISION_CONFLICT');
}
