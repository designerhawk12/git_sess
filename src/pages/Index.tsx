import { Link } from "react-router-dom";
import { Plane, Zap, Shield, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/SiteHeader";
import { TIERS } from "@/lib/tiers";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-hero">
      <SiteHeader />

      {/* Hero */}
      <section className="container relative pt-16 pb-24 text-center sm:pt-24 sm:pb-32">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur animate-fade-in">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Now flying in Bengaluru
        </div>

        <h1 className="mx-auto mt-6 max-w-3xl text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl animate-fade-in">
          Skip the traffic.
          <br />
          <span className="bg-gradient-sky bg-clip-text text-transparent">Take the sky.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground animate-fade-in">
          Autonomous flying taxis across Bengaluru. Tap two points on the map, pick a tier,
          and lift off in minutes.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-3 animate-fade-in">
          <Button asChild size="lg" className="bg-gradient-sky shadow-elegant hover:opacity-90">
            <Link to="/book">Book a flight</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to="/auth?mode=signup">Create account</Link>
          </Button>
        </div>

        {/* Floating plane illustration */}
        <div className="pointer-events-none mx-auto mt-16 flex justify-center">
          <div className="relative">
            <div className="absolute -inset-10 rounded-full bg-primary/10 blur-3xl" aria-hidden />
            <div className="relative grid h-32 w-32 place-items-center rounded-3xl bg-gradient-sky shadow-elegant animate-float">
              <Plane className="h-14 w-14 text-primary-foreground" strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container pb-24">
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            { icon: Zap, title: "5x faster", body: "Beat surface traffic with direct aerial routes." },
            { icon: Shield, title: "Autonomous & safe", body: "Triple-redundant systems, certified airspace." },
            { icon: Clock, title: "On-demand", body: "Book in seconds. Lift off in minutes." },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl border border-border bg-card p-6 shadow-card transition-smooth hover:shadow-elegant">
              <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-accent text-accent-foreground">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tiers */}
      <section className="container pb-32">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Three tiers. Transparent pricing.
          </h2>
          <p className="mt-3 text-muted-foreground">
            Pay only for the distance you fly. No surge, no surprises.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          {TIERS.map((t) => (
            <div key={t.id} className="rounded-2xl border border-border bg-card p-6 shadow-card transition-smooth hover:shadow-elegant">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">{t.name}</h3>
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: `hsl(var(--${t.colorVar}))` }}
                  aria-hidden
                />
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-3xl font-semibold tracking-tight">₹{t.ratePerKm}</span>
                <span className="text-sm text-muted-foreground">/km</span>
              </div>
              <div className="mt-1 text-xs text-muted-foreground">~{t.speedKmh} km/h cruise</div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button asChild size="lg" className="bg-gradient-sky hover:opacity-90">
            <Link to="/book">Book your first flight</Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border/60 py-8">
        <div className="container text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} FlyCab — Bengaluru
        </div>
      </footer>
    </div>
  );
};

export default Index;
