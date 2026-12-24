const RESIDUAL_ERROR = /Residual standard error:\s*(\S+) on (\d+) degrees of freedom/;

export interface ResidualError {
    value: number;
    df: number;
}

/** Reads the residual standard error line, or returns null if it's missing. */
export function parseResidualError(output: string): ResidualError | null {
    const match = output.match(RESIDUAL_ERROR);
    if (match === null) return null;
    return { value: Number(match[1]), df: Number(match[2]) };
}