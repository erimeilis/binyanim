/** A root is productive when it appears in most of the seven binyanim: at least 4 of 7. */
export const PRODUCTIVE_MIN = 4;

export const isProductive = (binyanCount: number): boolean => binyanCount >= PRODUCTIVE_MIN;
