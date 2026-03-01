import Link from "next/link";

export default function HomePage(): React.JSX.Element {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 text-center">
      <div className="max-w-3xl">
        <h1 className="text-5xl font-bold tracking-tight text-white mb-4">
          Component<span className="text-violet-500">Hub</span>
        </h1>
        <p className="text-xl text-gray-400 mb-8">
          shadcn meets TailwindUI, but $9/mo. The React component marketplace for indie hackers.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/signup"
            className="rounded-lg bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-700 transition-colors"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-gray-700 px-6 py-3 font-semibold text-gray-300 hover:bg-gray-800 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
