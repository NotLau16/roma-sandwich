import Image from "next/image";
import Catalog from "@/components/Catalog";
import Catering from "@/components/Catering";
import Reveal from "@/components/Reveal";
import { business, hours, siteUrl, socialChannels, whyUs } from "@/data/romaData";
import { safeEmbedUrl, safeExternalUrl } from "@/lib/security";
import { wa } from "@/lib/whatsapp";

const safeMapsLink = safeExternalUrl(business.mapsLink);
const safeMapsProfile = safeExternalUrl(business.mapsProfile);
const safeGoogleReviewUrl = safeExternalUrl(business.googleReviewUrl);
const safeMapsEmbed = safeEmbedUrl(business.mapsEmbed);
const safeInstagramUrl = safeExternalUrl(business.instagram);

const reviewHighlights = [
  "Sándwiches de miga",
  "Tortuguitas y pebetes",
  "Atención y frescura",
];

const businessJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "FoodEstablishment",
  "@id": `${siteUrl}/#business`,
  name: business.name,
  alternateName: [
    "Roma Sandwich Córdoba",
    "Sandwichería Roma Sandwich",
    "Fábrica de Sándwiches Roma",
  ],
  description:
    "Sandwichería y fábrica artesanal de sándwiches de miga, sánguches tradicionales en tortuguita y pebete, línea gourmet en ciabatta y focaccia, picadas, tortas saladas y catering en Córdoba.",
  url: siteUrl,
  telephone: "+5493517526818",
  priceRange: "$$",
  servesCuisine: [
    "Sándwiches de miga",
    "Sánguches artesanales",
    "Sándwiches tradicionales",
    "Picadas",
    "Tortas saladas",
    "Catering",
  ],
  image: [
    `${siteUrl}/img/triples.jpg`,
    `${siteUrl}/img/picadas.jpg`,
    `${siteUrl}/img/tortas.jpg`,
    `${siteUrl}/img/logo.jpg`,
  ],
  logo: `${siteUrl}/img/logo.jpg`,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Montevideo 712",
    addressLocality: "Córdoba",
    addressRegion: "Córdoba",
    postalCode: "X5000AXJ",
    addressCountry: "AR",
  },
  areaServed: {
    "@type": "City",
    name: "Córdoba",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ],
      opens: "09:00",
      closes: "21:00",
    },
  ],
  sameAs: [safeInstagramUrl],
  hasMap: safeMapsProfile !== "#" ? safeMapsProfile : safeMapsLink,
}).replace(/</g, "\\u003c");

const wrap = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const cta =
  "inline-flex items-center rounded-full bg-forest px-6 py-3 font-medium text-cream transition hover:bg-forest-deep";

const photos = [
  {
    label: "Triples de miga",
    src: "/img/triples.jpg",
    alt: "Triples de miga artesanales en tabla de madera dentro del local",
  },
  {
    label: "Tablas y picadas",
    src: "/img/picadas.jpg",
    alt: "Tabla de picada artesanal con fiambres, quesos y aceitunas",
  },
  {
    label: "Tortas saladas",
    src: "/img/tortas.jpg",
    alt: "Torta salada artesanal decorada con jamón, queso y aceitunas",
  },
];

const cateringPillars = [
  {
    title: "Propuestas personalizadas",
    text: "Combiná sándwiches de miga, tradicionales, línea gourmet, tablas y tortas saladas según tu evento.",
  },
  {
    title: "Elaboración fresca en el día",
    text: "Preparamos cada pedido artesanalmente en nuestra fábrica para garantizar calidad y presentación.",
  },
  {
    title: "Coordinación anticipada (72 hs)",
    text: "Reservá con un mínimo de 3 días de anticipación para asegurar disponibilidad y puntualidad.",
  },
];

function StarIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.5l2.85 5.77 6.37.93-4.61 4.49 1.09 6.35L12 17.04l-5.7 3 1.09-6.35-4.61-4.49 6.37-.93L12 2.5z" />
    </svg>
  );
}

function MapPinIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.7.8-.8 1-.2.2-.3.2-.6.1a6.7 6.7 0 0 1-2-1.2 7.5 7.5 0 0 1-1.4-1.7c-.1-.3 0-.4.1-.5l.4-.5.3-.5c.1-.2 0-.3 0-.5l-.7-1.7c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7a11.3 11.3 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.5-.3Z" />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: businessJsonLd }}
      />
      <header className="sticky top-0 z-20 border-b border-olive/20 bg-cream/90 backdrop-blur">
        <nav className={`${wrap} flex items-center justify-between py-3`} aria-label="Principal">
          <a href="#" className="flex items-center gap-3 font-display text-2xl font-semibold text-forest">
            <Image
              src="/img/logo.jpg"
              alt="Logo Roma Sandwich"
              width={40}
              height={40}
              className="h-10 w-10 rounded-full object-cover shadow-sm ring-1 ring-forest/10"
              priority
            />
            <span>Roma Sandwich</span>
          </a>
          <div className="hidden gap-7 text-sm md:flex">
            <a href="#productos" className="hover:text-olive">Productos</a>
            <a href="#catering" className="hover:text-olive">Catering y Eventos</a>
            <a href="#ubicacion" className="hover:text-olive">Ubicación y Horarios</a>
            <a href="#resenas" className="hover:text-olive">Reseñas</a>
          </div>
          <a
            href="#redes"
            className="rounded-full bg-forest px-5 py-2 text-sm font-medium text-cream transition hover:bg-forest-deep"
          >
            Redes
          </a>
        </nav>
      </header>

      <main>
        <section className={`${wrap} grid items-center gap-10 py-14 md:grid-cols-2 md:py-20`}>
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-forest/15 bg-cream px-3 py-1 text-sm text-forest">
              <Image
                src="/img/logo.jpg"
                alt="Logo Roma Sandwich"
                width={20}
                height={20}
                className="h-5 w-5 rounded-full object-cover"
              />
              <span className="font-medium">Sandwichería y fábrica artesanal en Córdoba</span>
            </div>
            <h1 className="font-display text-3xl font-semibold leading-tight text-forest sm:text-5xl">
              Para los días largos, las ganas de algo rico y los brindis que vienen
            </h1>
            <p className="mt-5 max-w-prose text-lg leading-relaxed text-ink-soft">
              A veces es un antojo de mediodía, a veces una picada que salva la noche y otras una mesa llena para celebrar. En nuestra sandwichería y fábrica de Montevideo 712, Córdoba, elaboramos sándwiches de miga y sánguches artesanales con amor y calidez para acompañarte en cada etapa.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                className={cta}
                href={wa("Hola Roma Sandwich! Quiero hacer un pedido.")}
                target="_blank"
                rel="noopener noreferrer"
              >
                Hacer pedido por WhatsApp
              </a>
              <a
                className="inline-flex items-center rounded-full border border-forest px-6 py-3 font-medium text-forest hover:bg-forest hover:text-cream"
                href="#productos"
              >
                Ver catálogo
              </a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {photos.map((p, i) => (
              <figure
                key={p.label}
                className={`relative flex items-end overflow-hidden rounded-2xl bg-forest p-4 text-cream ${
                  i === 0 ? "col-span-2 aspect-[16/10]" : "aspect-square"
                }`}
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  quality={95}
                  priority={i === 0}
                  sizes={i === 0 ? "(max-width: 768px) 100vw, 560px" : "(max-width: 768px) 50vw, 275px"}
                  className="object-cover object-center"
                />
                <figcaption className="relative z-10 rounded-full bg-forest/85 px-3 py-1 text-sm backdrop-blur-sm">
                  {p.label}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="productos" className="scroll-mt-16 bg-cream-card py-16">
          <div className={wrap}>
            <div className="mb-8 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-semibold text-forest sm:text-4xl">
                  Nuestros productos
                </h2>
                <p className="mt-2 max-w-2xl text-ink-soft">
                  Sándwiches de miga, sánguches tradicionales y gourmet, combos, picadas, tortas saladas y agregados especiales. Tocá cada categoría, sumalos a tu carrito y pedí por WhatsApp.
                </p>
              </div>
              <Image
                src="/img/mascota-productos.png"
                alt="Mascota de Roma Sandwich guiñando y señalando el menú"
                width={798}
                height={894}
                quality={95}
                className="h-20 w-auto shrink-0 object-contain drop-shadow-sm sm:h-28"
              />
            </div>
            <Catalog />
          </div>
        </section>

        <section id="catering" className="relative scroll-mt-16 overflow-hidden bg-forest py-20 text-cream">
          <Image
            src="/img/mascota.png"
            alt=""
            aria-hidden="true"
            width={520}
            height={520}
            className="pointer-events-none absolute -bottom-16 -left-16 z-0 h-80 w-80 -rotate-6 select-none object-contain opacity-[0.07] lg:h-[28rem] lg:w-[28rem]"
          />
          <div className={`${wrap} relative z-10 grid items-start gap-12 lg:grid-cols-12`}>
            <div className="lg:col-span-5">
              <span className="inline-flex items-center rounded-full border border-cream/25 bg-cream/10 px-3.5 py-1 text-xs font-medium uppercase tracking-widest text-cream/90">
                Servicio exclusivo · Eventos y empresas
              </span>
              <h2 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-5xl">
                Catering artesanal para tus eventos
              </h2>
              <p className="mt-5 leading-relaxed text-cream/80">
                Eventos corporativos, celebraciones familiares y reuniones especiales. Diseñamos
                propuestas a medida con elaboración en el día, presentación cuidada y atención
                directa para que solo te ocupes de disfrutar.
              </p>

              <dl className="mt-8 space-y-5 border-t border-cream/15 pt-6">
                {cateringPillars.map((pillar) => (
                  <div key={pillar.title} className="border-l-2 border-olive-light pl-4">
                    <dt className="font-display text-lg font-medium text-cream">{pillar.title}</dt>
                    <dd className="mt-0.5 text-sm leading-relaxed text-cream/75">{pillar.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="lg:col-span-7">
              <Reveal>
                <Catering />
              </Reveal>
            </div>
          </div>
        </section>

        <section className={`${wrap} py-16`}>
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h2 className="font-display text-3xl font-semibold text-forest sm:text-4xl">
                ¿Por qué elegir Roma Sandwich?
              </h2>
              <div className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
                {whyUs.map((w) => (
                  <Reveal key={w.title} className="border-l-2 border-olive-light pl-5">
                    <h3 className="font-display text-xl text-forest">{w.title}</h3>
                    <p className="mt-1 text-ink-soft">{w.text}</p>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal className="flex justify-center lg:col-span-4">
              <Image
                src="/img/mascota-pensando.png"
                alt="Mascota de Roma Sandwich pensativa"
                width={734}
                height={977}
                quality={95}
                className="h-52 w-auto object-contain drop-shadow-md sm:h-64"
              />
            </Reveal>
          </div>
        </section>

        <section id="ubicacion" className="scroll-mt-16 bg-cream-card py-16">
          <div className={`${wrap} grid gap-10 md:grid-cols-2`}>
            <div>
              <h2 className="font-display text-3xl font-semibold text-forest sm:text-4xl">
                Ubicación y horarios
              </h2>
              <p className="mt-4 text-lg">{business.address}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  className={cta}
                  href={safeMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Cómo llegar
                </a>
                <a
                  className="inline-flex items-center gap-2 rounded-full border border-forest px-5 py-3 text-sm font-medium text-forest transition hover:bg-forest hover:text-cream"
                  href={safeMapsProfile}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPinIcon />
                  <span>Ver ficha en Google Maps</span>
                </a>
              </div>
              <dl className="mt-8 divide-y divide-olive/20">
                {hours.rows.map((r) => (
                  <div key={r.day} className="flex justify-between py-2.5">
                    <dt className="font-medium text-ink">{r.day}</dt>
                    <dd className={r.time === "Cerrado" ? "font-medium text-olive" : "text-ink-soft"}>
                      {r.time}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-ink-soft">{hours.note}</p>
              <p className="mt-2 text-sm text-ink-soft">{hours.delivery}</p>
            </div>
            {safeMapsEmbed && (
              <iframe
                title="Mapa de Roma Sandwich"
                src={safeMapsEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-80 w-full rounded-2xl border-0 md:h-full md:min-h-96"
              />
            )}
          </div>
        </section>

        <section id="resenas" className="scroll-mt-16 bg-cream py-16">
          <div className={wrap}>
            <Reveal>
              <div className="relative overflow-hidden rounded-3xl border border-forest/15 bg-forest p-8 text-cream shadow-xl sm:p-10 lg:p-12">
                <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-olive-light/15 blur-2xl" />
                <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <span className="inline-flex items-center gap-2 rounded-full border border-cream/25 bg-cream/10 px-3.5 py-1 text-xs font-medium uppercase tracking-widest text-cream/90">
                      <StarIcon className="h-3.5 w-3.5 text-amber-300" />
                      <span>Reseñas en Google Maps</span>
                    </span>
                    <h2 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                      ¿Ya probaste Roma Sandwich? Dejanos tu reseña
                    </h2>
                    <p className="mt-4 max-w-xl text-base leading-relaxed text-cream/85">
                      Tu opinión nos ayuda muchísimo a crecer en Córdoba y a que más personas descubran nuestra sandwichería artesanal en Montevideo 712. Si nos visitaste o hiciste tu pedido, contanos qué fue lo que más te gustó.
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {reviewHighlights.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-cream/20 bg-cream/10 px-3 py-1 text-xs font-medium text-cream/90"
                        >
                          {item}
                        </span>
                      ))}
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <a
                        href={safeGoogleReviewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2.5 rounded-full bg-cream px-6 py-3.5 text-sm font-semibold text-forest shadow-lg transition hover:bg-white"
                      >
                        <StarIcon className="h-4 w-4 text-amber-500" />
                        <span>Dejar reseña en Google</span>
                        <span aria-hidden="true">→</span>
                      </a>
                      <a
                        href={safeMapsProfile}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-cream/35 px-5 py-3.5 text-sm font-medium text-cream transition hover:bg-cream/10"
                      >
                        <MapPinIcon />
                        <span>Ver perfil en Maps</span>
                      </a>
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    <a
                      href={safeGoogleReviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block rounded-2xl border border-cream/25 bg-cream p-6 text-ink shadow-2xl transition hover:-translate-y-0.5 hover:bg-white sm:p-7"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <Image
                            src="/img/logo.jpg"
                            alt="Logo Roma Sandwich"
                            width={44}
                            height={44}
                            className="h-11 w-11 rounded-full object-cover ring-1 ring-forest/15"
                          />
                          <div>
                            <p className="font-display text-lg font-semibold leading-tight text-forest">
                              Roma Sandwich
                            </p>
                            <p className="text-xs text-ink-soft">Montevideo 712 · Córdoba</p>
                          </div>
                        </div>
                        <span className="rounded-full bg-forest/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-forest">
                          Google Maps
                        </span>
                      </div>

                      <div className="my-5 flex items-center justify-between gap-4 rounded-xl border border-forest/10 bg-cream-card px-4 py-3.5">
                        <div>
                          <div className="flex items-center gap-1 text-amber-500" aria-label="5 estrellas">
                            {[0, 1, 2, 3, 4].map((star) => (
                              <StarIcon
                                key={star}
                                className="h-5 w-5 transition-transform group-hover:scale-105"
                              />
                            ))}
                          </div>
                          <p className="mt-1.5 text-sm font-medium text-forest">
                            ¡Contanos qué te pareció!
                          </p>
                          <p className="text-xs text-ink-soft">
                            Sumá tu calificación en 1 minuto.
                          </p>
                        </div>
                        <Image
                          src="/img/mascota.png"
                          alt="Mascota de Roma Sandwich saludando"
                          width={838}
                          height={832}
                          quality={95}
                          className="h-20 w-auto shrink-0 object-contain drop-shadow-sm transition-transform group-hover:scale-105"
                        />
                      </div>

                      <div className="flex items-center justify-between text-sm font-semibold text-forest">
                        <span>Escribir mi reseña ahora</span>
                        <span
                          aria-hidden="true"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-forest text-cream transition-transform group-hover:translate-x-0.5"
                        >
                          →
                        </span>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="redes" className="scroll-mt-16 bg-cream-card py-16">
          <div className={wrap}>
            <div className="space-y-4">
              {socialChannels.map((channel) => {
                const safeChannelUrl = safeExternalUrl(channel.url);
                return (
                  <a
                    key={channel.id}
                    href={safeChannelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col justify-between gap-8 rounded-3xl border border-forest/15 bg-cream p-8 shadow-sm transition hover:-translate-y-0.5 hover:border-forest/35 hover:shadow-md md:flex-row md:items-center md:p-10"
                  >
                    <div className="flex items-start gap-5">
                      <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-forest text-cream shadow-sm transition group-hover:scale-105">
                        <InstagramIcon />
                      </span>
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-widest text-olive">
                          {channel.name} oficial
                        </span>
                        <h2 className="mt-1 font-display text-3xl font-semibold text-forest sm:text-4xl">
                          {channel.handle}
                        </h2>
                        <p className="mt-2 max-w-xl text-base leading-relaxed text-ink-soft">
                          {channel.description}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-forest px-7 py-3.5 text-sm font-semibold text-cream shadow-sm transition group-hover:bg-forest-deep md:self-center">
                      <span>Seguir en {channel.name}</span>
                      <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                        →
                      </span>
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-forest pb-24 pt-10 text-cream sm:pb-14">
        <div className={`${wrap} flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between`}>
          <div>
            <div className="flex items-center gap-3">
              <Image
                src="/img/logo.jpg"
                alt="Logo Roma Sandwich"
                width={48}
                height={48}
                className="h-12 w-12 rounded-full border border-cream/20 object-cover"
              />
              <p className="font-display text-2xl">Roma Sandwich</p>
            </div>
            <p className="mt-2 text-sm text-cream/80">Montevideo 712, Córdoba</p>
            <div className="mt-3 flex flex-wrap gap-5 text-sm underline underline-offset-4">
              <a href={safeInstagramUrl} target="_blank" rel="noopener noreferrer">
                Instagram {business.handle}
              </a>
              <a href={wa("Hola Roma Sandwich!")} target="_blank" rel="noopener noreferrer">
                WhatsApp {business.phoneDisplay}
              </a>
              <a href={safeGoogleReviewUrl} target="_blank" rel="noopener noreferrer">
                Reseñas en Google
              </a>
            </div>
          </div>
          <p className="text-xs text-cream/60">Desarrollado por STL — Soluciones Tecnológicas Lautaro</p>
        </div>
      </footer>

      <a
        href={wa("Hola Roma Sandwich! Quiero hacer una consulta.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir por WhatsApp"
        title="Escribir por WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/35 transition hover:scale-105 hover:bg-[#1EBE5D]"
      >
        <WhatsAppIcon />
      </a>
    </>
  );
}
