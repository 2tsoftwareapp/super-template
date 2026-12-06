import { JobsScreen } from "@/components/jobs/jobs-screen";

interface Props {
  searchParams: Promise<{ status?: string }>;
}

export default async function JobsPage({ searchParams }: Props) {
  const { status } = await searchParams;

  return <JobsScreen initialStatus={status ?? ""} />;
}
