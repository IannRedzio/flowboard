export default function HomePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.18),_transparent_32rem),linear-gradient(135deg,_#09090b_0%,_#111827_55%,_#0f172a_100%)] text-zinc-50">
      <section className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-6 py-20">
        <div className="max-w-2xl border-l border-emerald-300/40 pl-6">
          <p className="mb-5 text-sm font-medium uppercase tracking-[0.35em] text-emerald-300">
            FlowBoard
          </p>
          <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-7xl">
            La web está operativa.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-300">
            Foundation inicial de Next.js, App Router, TypeScript y Tailwind CSS
            lista para evolucionar.
          </p>
        </div>
      </section>
    </main>
  );
}
