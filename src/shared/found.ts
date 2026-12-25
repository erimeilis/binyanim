/** A value the code relies on being there; without it this stops with its name, instead of going on with nothing. */
export function found<T>(value: T | null | undefined, name: string): T {
  if (value === null || value === undefined) throw new Error(`missing: ${name}`);
  return value;
}
