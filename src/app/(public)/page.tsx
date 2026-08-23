import Link from "next/link";

import { Carousel } from "@/components/carousel";
import { MultiCarousel } from "@/components/multi-carousel";
import { Reveal } from "@/components/reveal";
import {
  CarIcon,
  CertificateIcon,
  ExchangeIcon,
  RecoveryIcon,
  ShieldCheckIcon,
  WrenchIcon,
} from "@/components/service-icons";
import { VehicleCard } from "@/components/vehicle-card";
import { createClient } from "@/lib/supabase/server";
import type { Review, VehicleWithImages } from "@/types/database";

const FEATURES = [
  {
    title: "Extensive Range",
    body: "A wide selection of cars and vans, hand-picked and prepared before they reach our forecourt.",
  },
  {
    title: "Best Prices",
    body: "We work hard to keep our prices competitive — quality motoring shouldn't mean overpaying.",
  },
  {
    title: "Widest Choice",
    body: "Whatever your budget or your need, from a first car to a work van, there's something here for you.",
  },
];

const SERVICES = [
  {
    title: "Used Vehicle Sales",
    body: "Quality used cars and vans, competitively priced.",
    Icon: CarIcon,
  },
  {
    title: "Servicing",
    body: "Keeping your vehicle running smoothly, all year round.",
    Icon: WrenchIcon,
  },
  {
    title: "Vehicles Wanted — Part Exchange",
    body: "Selling your car? We offer fair, honest part-exchange deals.",
    Icon: ExchangeIcon,
  },
  {
    title: "Recovery",
    body: "On-the-road support when you need it most.",
    Icon: RecoveryIcon,
  },
  {
    title: "MOT",
    body: "MOT testing to keep you legal and safe on the road.",
    Icon: ShieldCheckIcon,
  },
  {
    title: "Warranty",
    body: "Extra peace of mind, with warranty cover available on our vehicles.",
    Icon: CertificateIcon,
  },
];

export default async function Home() {
  const supabase = await createClient();

  const featuredQuery = await supabase
    .from("vehicles")
    .select("*, vehicle_images(*)")
    .eq("featured", true)
    .neq("status", "sold")
    .order("created_at", { ascending: false })
    .order("sort_order", { referencedTable: "vehicle_images", ascending: true })
    .limit(8);

  if (featuredQuery.error) {
    console.error("Failed to load featured vehicles for /:", featuredQuery.error);
  }

  // No vehicles curated yet — fall back to the latest stock rather than
  // showing an empty carousel.
  const carouselVehicles = (
    featuredQuery.data && featuredQuery.data.length > 0
      ? featuredQuery.data
      : (
          await supabase
            .from("vehicles")
            .select("*, vehicle_images(*)")
            .in("status", ["available", "reserved"])
            .order("created_at", { ascending: false })
            .order("sort_order", {
              referencedTable: "vehicle_images",
              ascending: true,
            })
            .limit(8)
        ).data ?? []
  ) as VehicleWithImages[];

  const { data: reviewsData, error: reviewsError } = await supabase
    .from("reviews")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (reviewsError) {
    console.error("Failed to load reviews for /:", reviewsError);
  }

  const reviews = (reviewsData ?? []) as Review[];

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <Reveal>
            <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Welcome to Triple C Car Sales, offering huge savings on used
              cars in Ipswich, Suffolk
            </h1>
            <p className="mt-6 max-w-xl text-lg text-navy-100">
              Quality used cars and vans, honestly priced. Browse our current
              stock or get in touch with the team.
            </p>
            <Link
              href="/cars"
              className="mt-8 inline-flex items-center justify-center rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-navy-950 transition-colors hover:bg-accent-light"
            >
              View current stock
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Featured vehicles carousel */}
      {carouselVehicles.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="text-center text-2xl font-semibold tracking-tight text-navy-950 sm:text-3xl">
              Featured Stock
            </h2>
          </Reveal>
          <div className="mt-10">
            <MultiCarousel
              ariaLabel="Featured vehicles"
              items={carouselVehicles.map((vehicle) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} />
              ))}
            />
          </div>
        </section>
      )}

      {/* About Us & Services */}
      <section id="services" className="bg-zinc-50">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="text-2xl font-semibold tracking-tight text-navy-950 sm:text-3xl">
              About Us
            </h2>
            <p className="mt-4 max-w-3xl text-zinc-600">
              We stock an extensive range of quality used cars and vans, all
              prepared to a high standard before they reach our forecourt.
              Based in Ipswich, Suffolk, we work hard to offer some of the
              best prices in the area — because buying your next car
              shouldn&apos;t mean overpaying. With the widest choice of
              makes, models and budgets, there&apos;s something here for
              every driver, whether you&apos;re after a reliable first car, a
              family estate, or a van for work.
            </p>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
            {FEATURES.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 0.1}>
                <div className="rounded-xl border border-zinc-200 bg-white p-6">
                  <h3 className="font-semibold text-navy-950">{feature.title}</h3>
                  <p className="mt-2 text-sm text-zinc-600">{feature.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <h3 className="mt-16 text-xl font-semibold tracking-tight text-navy-950">
              Our Services
            </h3>
          </Reveal>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service, index) => (
              <Reveal key={service.title} delay={Math.min(index * 0.08, 0.4)}>
                <div className="flex gap-4 rounded-xl bg-white p-6 shadow-sm">
                  <service.Icon className="h-8 w-8 flex-shrink-0 text-accent" />
                  <div>
                    <h4 className="font-semibold text-navy-950">
                      {service.title}
                    </h4>
                    <p className="mt-1 text-sm text-zinc-600">{service.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Customer reviews carousel */}
      {reviews.length > 0 && (
        <section className="mx-auto max-w-2xl px-4 py-20 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="text-center text-2xl font-semibold tracking-tight text-navy-950 sm:text-3xl">
              Customer Reviews
            </h2>
          </Reveal>
          <div className="mt-10">
            <Carousel
              ariaLabel="Customer reviews"
              items={reviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-xl border border-zinc-200 bg-white p-8 text-center"
                >
                  {review.rating && (
                    <div className="text-accent" aria-hidden>
                      {"★".repeat(review.rating)}
                      {"☆".repeat(5 - review.rating)}
                    </div>
                  )}
                  <p className="mt-3 text-zinc-700">&ldquo;{review.body}&rdquo;</p>
                  <p className="mt-4 text-sm font-medium text-navy-950">
                    {review.author_name}
                  </p>
                </div>
              ))}
            />
          </div>
        </section>
      )}

      {/* Closing CTA */}
      <section className="bg-navy-950">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="text-2xl font-semibold text-white sm:text-3xl">
              Ready to find your next car?
            </h2>
            <Link
              href="/cars"
              className="mt-6 inline-flex items-center justify-center rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-navy-950 transition-colors hover:bg-accent-light"
            >
              View current stock
            </Link>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
