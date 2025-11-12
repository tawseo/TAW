export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-center font-mono text-sm">
        <h1 className="text-4xl font-bold text-center mb-4">
          Propeller CRM
        </h1>
        <p className="text-center text-muted-foreground mb-8">
          Phase 1: Foundation - Setup Complete
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <div className="border rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-2">Modern UI</h2>
            <p className="text-sm text-muted-foreground">
              Built with Next.js 14, React 18, and Tailwind CSS
            </p>
          </div>

          <div className="border rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-2">AI Integration</h2>
            <p className="text-sm text-muted-foreground">
              Multi-provider AI support for enhanced productivity
            </p>
          </div>

          <div className="border rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-2">Route Mapping</h2>
            <p className="text-sm text-muted-foreground">
              Advanced route optimization and GPS tracking
            </p>
          </div>
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground">
            Version 0.1.0 - Development Phase
          </p>
        </div>
      </div>
    </main>
  );
}
