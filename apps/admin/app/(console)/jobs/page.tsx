import type { Metadata } from "next";

import { firstSearchParam } from "@lean/next-bff/search-params";
import { JobsScreen } from "@/components/jobs/jobs-screen";

export const metadata: Metadata = { title: "Jobs" };

interface Props {
  searchParams: Promise<{ status?: string | string[] }>;
}

export default async function JobsPage({ searchParams }: Props) {
  const { status } = await searchParams;

  return <JobsScreen initialStatus={firstSearchParam(status) ?? ""} />;
}
