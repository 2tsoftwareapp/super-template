/** Next dev compiles with eval; production CSP stays strict. */
export const allowUnsafeEval = process.env.NODE_ENV === "development";
