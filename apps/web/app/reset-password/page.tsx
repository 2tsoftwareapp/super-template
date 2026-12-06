import { ResetPasswordScreen } from "@/components/auth/reset-password-screen";

interface Props {
  searchParams: Promise<{ token?: string }>;
}

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { token } = await searchParams;

  return <ResetPasswordScreen token={token ?? ""} />;
}
