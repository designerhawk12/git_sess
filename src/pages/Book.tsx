import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Navigation, RotateCcw, Check } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { MapPicker, type LatLng } from "@/components/MapPicker";
import { Button } from "@/components/ui/button";
import { TIERS, calcFare, estimatedMinutes, type TierId } from "@/lib/tiers";
import { haversineKm, calculateTotalDistance } from "@/lib/distance";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const BookPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [start, setStart] = useState<LatLng | null>(null);
  const [end, setEnd] = useState<LatLng | null>(null);
  const [stops, setStops] = useState<LatLng[]>([]);
  const [selectedTier, setSelectedTier] = useState<TierId>("premium");
  const [booking, setBooking] = useState(false);

  const distance = useMemo(() => {
    if (!start || !end) return 0;
    return calculateTotalDistance([start, ...stops, end]);
  }, [start, end, stops]);

  const handleReset = () => {
    setStart(null);
    setEnd(null);
    setStops([]);
  };

  const handleBook = async () => {
    if (!user) {
      toast.error("Please sign in first");
      navigate("/auth");
      return;
    }
    if (!start || !end || distance <= 0) {
      toast.error("Pick start and destination on the map");
      return;
    }

    const tier = TIERS.find((t) => t.id === selectedTier)!;
    const fare = calcFare(distance, tier);

    setBooking(true);
    const { error } = await supabase.from("rides").insert({
      user_id: user.id,
      start_lat: start.lat,
      start_lng: start.lng,
      end_lat: end.lat,
      end_lng: end.lng,
      stops: JSON.parse(JSON.stringify(stops)),
      distance_km: Number(distance.toFixed(2)),
      tier: tier.id,
      fare,
      status: "booked",
    });
    setBooking(false);

    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Flight booked — ₹${fare}. Lifting off soon!`);
    navigate("/history");
  };

  return (
    <div className="min-h-screen bg-gradient-soft">
      <SiteHeader />

      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight">Book a flight</h1>
          <p className="mt-1 text-muted-foreground">
            Tap your pickup point, then your destination on the map.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          {/* Map */}
          <div>
            <MapPicker
              start={start}
              end={end}
              stops={stops}
              onChange={(next) => {
                setStart(next.start);
                setEnd(next.end);
                setStops(next.stops);
              }}
            />
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            {/* Points */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 text-success" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-muted-foreground">Pickup</div>
                    <div className="truncate text-sm">
                      {start ? `${start.lat.toFixed(4)}, ${start.lng.toFixed(4)}` : "Tap map to set"}
                    </div>
                  </div>
                </div>
                {stops.map((stop, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="mt-0.5 grid h-5 w-5 place-items-center">
                      <div className="h-2 w-2 rounded-full bg-orange-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-muted-foreground">Stop {i + 1}</div>
                      <div className="truncate text-sm">
                        {stop.lat.toFixed(4)}, {stop.lng.toFixed(4)}
                      </div>
                    </div>
                  </div>
                ))}
                <div className="flex items-start gap-3">
                  <Navigation className="mt-0.5 h-5 w-5 text-primary" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-muted-foreground">Destination</div>
                    <div className="truncate text-sm">
                      {end ? `${end.lat.toFixed(4)}, ${end.lng.toFixed(4)}` : "Tap map to set"}
                    </div>
                  </div>
                </div>
              </div>

              {(start || end) && (
                <Button onClick={handleReset} variant="ghost" size="sm" className="mt-4 w-full">
                  <RotateCcw className="h-4 w-4" /> Reset
                </Button>
              )}

              {distance > 0 && (
                <div className="mt-4 rounded-xl bg-accent px-4 py-3">
                  <div className="text-xs font-medium text-accent-foreground/80">Distance</div>
                  <div className="text-2xl font-semibold tracking-tight text-accent-foreground">
                    {distance.toFixed(2)} km
                  </div>
                </div>
              )}
            </div>

            {/* Tiers */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <h3 className="text-sm font-semibold">Choose your tier</h3>
              <div className="mt-3 space-y-2">
                {TIERS.map((t) => {
                  const fare = distance > 0 ? calcFare(distance, t) : 0;
                  const mins = distance > 0 ? estimatedMinutes(distance, t) : 0;
                  const active = selectedTier === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTier(t.id)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl border p-3 text-left transition-smooth",
                        active
                          ? "border-primary bg-accent shadow-soft"
                          : "border-border hover:border-primary/40 hover:bg-muted"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "grid h-9 w-9 place-items-center rounded-lg",
                            active ? "bg-gradient-sky text-primary-foreground" : "bg-muted"
                          )}
                        >
                          {active ? <Check className="h-4 w-4" /> : (
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ background: `hsl(var(--${t.colorVar}))` }}
                            />
                          )}
                        </span>
                        <div>
                          <div className="text-sm font-semibold">{t.name}</div>
                          <div className="text-xs text-muted-foreground">
                            ₹{t.ratePerKm}/km{distance > 0 && ` · ~${mins} min`}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-base font-semibold">
                          {distance > 0 ? `₹${fare}` : "—"}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <Button
              onClick={handleBook}
              disabled={booking || distance <= 0}
              size="lg"
              className="w-full bg-gradient-sky shadow-elegant hover:opacity-90"
            >
              {booking
                ? "Booking…"
                : distance > 0
                ? `Book for ₹${calcFare(distance, TIERS.find((t) => t.id === selectedTier)!)}`
                : "Pick two points to continue"}
            </Button>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default BookPage;
