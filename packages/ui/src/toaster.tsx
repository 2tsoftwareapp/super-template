"use client";

import { Toaster as Sonner } from "sonner";

/** App-level toast host; mount once in the root layout. */
export function Toaster() {
  return <Sonner position="bottom-right" toastOptions={{ className: "text-sm" }} />;
}
