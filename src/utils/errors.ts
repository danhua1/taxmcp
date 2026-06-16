export class TaxMcpError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TaxMcpError";
  }
}

export class UnsafeUrlError extends TaxMcpError {
  constructor(message: string) {
    super(message);
    this.name = "UnsafeUrlError";
  }
}

export function toErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}
