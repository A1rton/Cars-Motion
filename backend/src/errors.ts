export class HttpError extends Error {
  constructor(public statusCode: number, message: string) { super(message); }
}

export function requireRevision(actual: number, expected: number) {
  if (actual !== expected) throw new HttpError(409, 'Otra persona modificó este registro. Actualizá la página antes de guardar.');
}
