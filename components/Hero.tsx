import { MapPin } from "lucide-react";
import { MagneticLink } from "@/components/motion/MagneticLink";
import { CLEANING_QUOTE_WHATSAPP_URL, LAUNDRY_OPTIONS, formatNaira } from "@/lib/booking-catalog";

const fromPrice = formatNaira(Math.min(...LAUNDRY_OPTIONS.map((plan) => plan.price)));

export default function Hero() {
  return (
    <section
      id="home"
      className="grid bg-czysty-grey pt-[72px] lg:min-h-[min(820px,100svh)] lg:grid-cols-2"
    >
      {/* Text lines up with the 7xl container; the video runs to the edge of the screen. */}
      <div className="flex w-full flex-col justify-center px-6 py-12 lg:ml-auto lg:max-w-[640px] lg:px-10 lg:py-16">
        <h1
          className="display-heading hero-a text-[clamp(2rem,10vw,4.5rem)] lg:text-[clamp(2.75rem,4.5vw,4.1rem)]"
          style={{ lineHeight: 0.98 }}
        >
          We do your laundry <span className="text-czysty-light">every month.</span>
        </h1>
        <p className="font-body text-czysty-cream/90 text-[17px] leading-relaxed mt-6 mb-8 max-w-[440px] hero-b">
          Plans from <strong className="text-white">{fromPrice} a month</strong>. Drop off your
          clothes and get them back clean and folded in 6 to 7 days.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 hero-c">
          <MagneticLink
            href="/booking/laundry"
            className="czysty-btn czysty-btn-light rounded-full whitespace-nowrap text-center"
          >
            Start a laundry plan
          </MagneticLink>
          <a
            href={CLEANING_QUOTE_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="czysty-btn czysty-btn-outline rounded-full whitespace-nowrap text-center"
          >
            Get a cleaning quote
          </a>
        </div>
        <p className="font-body text-czysty-cream/90 text-[15px] flex items-center gap-2 mt-8 hero-d">
          <MapPin size={18} className="text-czysty-light shrink-0" aria-hidden="true" />
          D-Line, Eliozu and Ozuoba, Port Harcourt
        </p>
      </div>

      <div className="relative h-[420px] sm:h-[560px] lg:h-auto overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          poster="/images/hero-poster.webp"
          aria-label="Czysty staff ironing, washing sneakers and cleaning a home"
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/images/hero-video.mp4" type="video/mp4" />
        </video>
      </div>
    </section>
  );
}
