import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Navigation, Plane } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { getTier, type TierId } from "@/lib/tiers";
import { cn } from "@/lib/utils";

interface Ride {
  id: string;
  start_lat: number;
  start_lng: number;
  end_lat: number;
  end_lng: number;
  stops?: { lat: number; lng: number }[];
  distance_km: number;
  tier: TierId;
  fare: number;
  status: string;
  created_at: string;
}

const HistoryPage = () => {
  const { user } = useAuth();
  const [rides, setRides] = useState<Ride[] | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("rides")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          setRides([]);
          return;
        }
        setRides((data as Ride[]) ?? []);
      });
  }, [user]);

  return (
    <div className="min-h-screen bg-gradient-soft">
      <SiteHeader />

      <main className="container py-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Your flights</h1>
            <p className="mt-1 text-muted-foreground">All your past and upcoming FlyCab rides.</p>
          </div>
          <Button asChild className="bg-gradient-sky hover:opacity-90">
            <Link to="/book">Book new flight</Link>
          </Button>
        </div>

        {rides === null ? (
          <div className="grid place-items-center py-24">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : rides.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center shadow-card">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-accent">
              <Plane className="h-6 w-6 text-accent-foreground" />
            </div>
            <h2 className="text-lg font-semibold">No flights yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Book your first FlyCab to see it here.
            </p>
            <Button asChild className="mt-6 bg-gradient-sky hover:opacity-90">
              <Link to="/book">Book a flight</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {rides.map((r) => {
              const tier = getTier(r.tier);
              const date = new Date(r.created_at).toLocaleString(undefined, {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });
              return (
                <div
                  key={r.id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-card transition-smooth hover:shadow-elegant"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-muted-foreground">{date}</span>
                        <span className="text-muted-foreground">·</span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 font-medium capitalize",
                            r.status === "booked" && "bg-accent text-accent-foreground",
                            r.status === "completed" && "bg-success/10 text-success",
                            r.status === "cancelled" && "bg-destructive/10 text-destructive"
                          )}
                        >
                          {r.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 shrink-0 text-success" />
                        <span className="truncate text-muted-foreground">
                          {r.start_lat.toFixed(4)}, {r.start_lng.toFixed(4)}
                        </span>
                      </div>
                      {r.stops && r.stops.length > 0 && (
                        <div className="flex items-center gap-2 text-sm">
                          <div className="grid h-4 w-4 shrink-0 place-items-center">
                            <div className="h-1.5 w-1.5 rounded-full bg-orange-400" />
                          </div>
                          <span className="truncate text-muted-foreground text-xs">
                            {r.stops.length} stop{r.stops.length > 1 ? "s" : ""}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-sm">
                        <Navigation className="h-4 w-4 shrink-0 text-primary" />
                        <span className="truncate text-muted-foreground">
                          {r.end_lat.toFixed(4)}, {r.end_lng.toFixed(4)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-medium text-muted-foreground">
                        {tier.name} · {Number(r.distance_km).toFixed(2)} km
                      </div>
                      <div className="mt-1 text-2xl font-semibold tracking-tight">
                        ₹{r.fare}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default HistoryPage;
