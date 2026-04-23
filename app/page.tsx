import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#0f0c29] via-[#302b63] to-[#24243e] text-white">
      <section className="mx-auto flex min-h-[calc(100vh-80px)] max-w-7xl items-center justify-center px-6 py-12">
        <div className="w-full max-w-3xl rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-10 text-center shadow-2xl md:p-14">
          {/* Badge */}
          <span className="inline-block rounded-full bg-pink-500/20 px-4 py-1 text-sm font-medium text-pink-300 backdrop-blur">
            ✦ Welcome to the Future ✦
          </span>

          {/* Title */}
          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-widest md:text-6xl">
            <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_25px_rgba(255,0,255,0.7)]">
              NICHO VAPOR
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            Digital aesthetic system untuk mengelola data dengan gaya retro
            futuristik, cepat, rapi, dan immersive.
          </p>

          {/* Buttons */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/login"
              className="rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:scale-105 hover:shadow-pink-500/50"
            >
              🚀 Login
            </Link>

            <Link
              href="/dashboard"
              className="rounded-xl border border-cyan-400/30 bg-white/10 px-6 py-3 text-sm font-semibold text-cyan-300 backdrop-blur transition hover:bg-cyan-400/10 hover:scale-105"
            >
              ✦ Dashboard
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
