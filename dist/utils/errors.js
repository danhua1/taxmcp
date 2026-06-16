export class TaxMcpError extends Error {
    constructor(message) {
        super(message);
        this.name = "TaxMcpError";
    }
}
export class UnsafeUrlError extends TaxMcpError {
    constructor(message) {
        super(message);
        this.name = "UnsafeUrlError";
    }
}
export function toErrorMessage(error) {
    return error instanceof Error ? error.message : String(error);
}
//# sourceMappingURL=errors.js.map