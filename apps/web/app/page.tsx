import { ArrowRight, Blocks, Database, Globe, LayoutDashboard, Smartphone } from "lucide-react";
import Link from "next/link";

import { cookies } from "next/headers";

import { ACCESS_COOKIE, REFRESH_COOKIE } from "@lean/next-bff";
import { Badge } from "@lean/ui/primitives/badge";
import { Button } from "@lean/ui/primitives/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@lean/ui/primitives/card";

const adminUrl = process.env.ADMIN_URL ?? "http://localhost:3002";

const SURFACES = [
  {
    icon: Blocks,
    title: "API",
    description:
      "Sign-up, password reset, refresh rotation, users, files, jobs, mail, notifications.",
  },
  {
    icon: Database,
    title: "Worker",
    description: "Claims the jobs table with SKIP LOCKED, retries with backoff.",
  },
  {
    icon: Globe,
    title: "Web",
    description: "This site: sign-up, sign-in, password reset and an account page.",
  },
  {
    icon: LayoutDashboard,
    title: "Admin",
    description: "Users, files, jobs and notifications over a cookie BFF.",
  },
  {
    icon: Smartphone,
    title: "Mobile",
    description: "Flutter app: sign-in, notifications and file uploads.",
  },
];

function Hero({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="border-b bg-gradient-to-b from-muted/60 to-background">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-6 py-24 text-center sm:py-32">
        <Badge variant="secondary" className="px-3 py-1">
          NestJS · Next.js · Flutter · Postgres
        </Badge>
        <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          Lean full-stack template
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty">
          Four surfaces, one API: this landing page, an operations console, a Flutter app and the
          NestJS backend. Postgres for data and the job queue — no Redis, no plugin system.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href={signedIn ? "/files" : "/register"}>
              {signedIn ? "Open your files" : "Create an account"}
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href={`${adminUrl}/login`}>Admin console</a>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <a href="https://github.com/2tsoftwareapp/super-template/tree/main">Source</a>
          </Button>
        </div>
      </div>
    </section>
  );
}

function Surfaces() {
  return (
    <section className="mx-auto w-full max-w-5xl px-6 py-20">
      <div className="mb-10 space-y-2 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">What is inside</h2>
        <p className="text-muted-foreground">
          Five pieces that already talk to each other, small enough to read in an afternoon.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SURFACES.map((surface) => (
          <Card key={surface.title} className="transition-colors hover:border-foreground/20">
            <CardHeader>
              <div className="mb-2 flex size-9 items-center justify-center rounded-md border bg-muted">
                <surface.icon className="size-4 text-foreground/80" />
              </div>
              <CardTitle>{surface.title}</CardTitle>
              <CardDescription className="leading-relaxed">{surface.description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
        <Card className="border-dashed transition-colors hover:border-foreground/20">
          <CardHeader>
            <div className="mb-2 flex size-9 items-center justify-center rounded-md border border-dashed bg-muted">
              <ArrowRight className="size-4 text-foreground/80" />
            </div>
            <CardTitle>Your feature</CardTitle>
            <CardDescription className="leading-relaxed">
              One folder per backend module, one page per screen. Start with the docs.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </section>
  );
}

export default async function LandingPage() {
  const store = await cookies();
  const signedIn = store.has(ACCESS_COOKIE) || store.has(REFRESH_COOKIE);

  return (
    <main className="flex flex-1 flex-col">
      <Hero signedIn={signedIn} />
      <Surfaces />
    </main>
  );
}
