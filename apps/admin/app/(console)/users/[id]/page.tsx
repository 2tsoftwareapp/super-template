import type { Metadata } from "next";
import { UserDetailScreen } from "@/components/users/user-detail-screen";

export const metadata: Metadata = { title: "User detail" };

interface Props {
  params: Promise<{ id: string }>;
}

export default async function UserDetailPage({ params }: Props) {
  const { id } = await params;

  return <UserDetailScreen id={id} />;
}
