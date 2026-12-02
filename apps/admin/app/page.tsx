import { Bell, FolderOpen, ListChecks, UserRound, Users } from "lucide-react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/page-header";
import { Card, CardDescription, CardHeader, CardTitle } from "@lean/ui";
import { ACCESS_COOKIE } from "@lean/next-bff";

const SECTIONS = [
  {
    href: "/users",
    icon: Users,
    title: "Users",
    description: "Create, block and delete accounts.",
  },
  {
    href: "/jobs",
    icon: ListChecks,
    title: "Jobs",
    description: "Inspect the Postgres queue and enqueue jobs.",
  },
  {
    href: "/files",
    icon: FolderOpen,
    title: "Files",
    description: "Browse, download and delete uploads.",
  },
  {
    href: "/notifications",
    icon: Bell,
    title: "Notifications",
    description: "Read your in-app inbox.",
  },
  { href: "/account", icon: UserRound, title: "Account", description: "Change your password." },
];

export default async function HomePage() {
  const accessToken = (await cookies()).get(ACCESS_COOKIE)?.value;

  if (!accessToken) {
    redirect("/login");
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <PageHeader title="Dashboard" description="Operations console for the lean template." />
      <div className="grid gap-4 sm:grid-cols-3">
        {SECTIONS.map((section) => (
          <Link key={section.href} href={section.href}>
            <Card className="h-full transition-colors hover:border-foreground/20 hover:bg-accent/50">
              <CardHeader>
                <div className="mb-2 flex size-9 items-center justify-center rounded-md border bg-background">
                  <section.icon className="size-4 text-foreground/80" />
                </div>
                <CardTitle>{section.title}</CardTitle>
                <CardDescription className="leading-relaxed">{section.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}
