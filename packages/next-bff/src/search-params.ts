/** Next.js search params may repeat; use the first value at the server boundary. */
export function firstSearchParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
