import { ArrowUpRight, FolderOpen, Layers2, ListChecks, Users } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-primary p-12 text-primary-foreground lg:flex xl:p-16">
        <div className="flex items-center gap-3 text-lg font-semibold">
          <Layers2 className="size-7" />
          Super Template
        </div>
        <div className="max-w-md space-y-8">
          <h1 className="text-5xl font-semibold leading-tight tracking-tight">
            A clear view.
            <br />A better workflow.
          </h1>
          <p className="text-base leading-relaxed opacity-80">
            One place to manage your people, organize files and keep background work on track.
          </p>
          <div className="space-y-5 border-t border-current/20 pt-8">
            <div className="flex items-center gap-4">
              <Users className="size-5" />
              <span className="flex-1 text-sm">People & access</span>
              <ArrowUpRight className="size-4 opacity-60" />
            </div>
            <div className="flex items-center gap-4">
              <FolderOpen className="size-5" />
              <span className="flex-1 text-sm">Files & notifications</span>
              <ArrowUpRight className="size-4 opacity-60" />
            </div>
            <div className="flex items-center gap-4">
              <ListChecks className="size-5" />
              <span className="flex-1 text-sm">Background operations</span>
              <ArrowUpRight className="size-4 opacity-60" />
            </div>
          </div>
        </div>
        <p className="text-xs opacity-70">Your workspace. Thoughtfully connected.</p>
      </section>
      <section className="flex flex-col items-center justify-center gap-8 px-6 py-12">
        <div className="flex items-center gap-2 font-semibold lg:hidden">
          <Layers2 className="size-6 text-primary" />
          Super Template
        </div>
        <div className="w-full max-w-sm">{children}</div>
        <p className="max-w-sm text-center text-xs leading-relaxed text-muted-foreground">
          Administrator access only. Contact your workspace administrator if you need an account.
        </p>
      </section>
    </main>
  );
}
