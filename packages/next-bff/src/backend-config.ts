/** Server-only API origin used by the BFF; browser code never reads it. */
export const apiInternalUrl = process.env.API_INTERNAL_URL ?? "http://localhost:3001";
