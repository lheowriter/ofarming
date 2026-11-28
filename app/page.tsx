import Link from "next/link";

const services = [
  {
    icon: "🤝",
    title: "Buyer & Supplier Matching",
    description:
      "Connecting prospective buyers with suitable suppliers based on product requirements, volume and commercial terms.",
  },
  {
    icon: "🛡️",
    title: "Due Diligence",
    description:
      "Supporting structured screening and review of prospective trading counterparties.",
  },
  {
    icon: "📋",
    title: "Documentation Review",
    description:
      "Facilitating preliminary review of commercial documentation and transaction requirements.",
  },
  {
    icon: "🌐",
    title: "International Trade",
    description:
      "Facilitating professional connections across international petroleum trading markets.",
  },
];

const steps = [
  {
    number: "01",
    title: "Submit Your Requirements",
    description:
      "Complete our buyer or supplier intake form with your company details and commercial requirements.",
  },
  {
    number: "02",
    title: "Screening & Review",
    description:
      "Your submission is reviewed to assess potential compatibility and identify next steps.",
  },
  {
    number: "03",
    title: "Facilitate Connections",
    description:
      "Where suitable opportunities exist, OFarming facilitates professional introductions.",
  },
];

export default function Page() {
  return (
    <main className="min-h-screen bg-white text-slate-900">

      {/* NAVIGATION */}
      <header className="border-b border-green-900 bg-[#063b23] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">

          <Link
            href="/"
            className="text-3xl font-bold tracking-tight"
          >
            OFarming
            <span className="text-lime-400">.</span>
          </Link>

          <nav className="flex flex-wrap items-center gap-5 text-sm font-medium">
            <a href="#about" className="hover:text-lime-400">
              About
            </a>

            <a href="#services" className="hover:text-lime-400">
              Services
            </a>

            <a href="#process" className="hover:text-lime-400">
              Our Process
            </a>

            <Link
              href="/intake"
              className="rounded-lg bg-lime-400 px-5 py-3 font-bold text-green-950 hover:bg-lime-300"
            >
              Get Started
            </Link>
          </nav>

        </div>
      </header>

      {/* HERO */}
      <section className="bg-gradient-to-br from-[#052b1c] via-[#06452b] to-[#12643d] text-white">

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-16 lg:grid-cols-2 lg:py-24">

          <div>
            <div className="mb-6 inline-block rounded-full border border-lime-400/40 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-lime-300">
              International Petroleum Trade
            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-6xl">
              EN590 Buyer &amp;
              <br />
              <span className="text-lime-400">
                Supplier Verification
              </span>
            </h1>

            <p className="mt-6 text-xl font-semibold text-green-200">
              Connect. Verify. Facilitate.
            </p>

            <p className="mt-5 max-w-xl text-lg leading-relaxed text-green-50/80">
              Connecting international diesel buyers,
              suppliers, refineries and mandates through
              structured intake, due diligence and
              professional trade facilitation.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/intake"
                className="rounded-xl bg-lime-400 px-7 py-4 text-center font-bold text-green-950 shadow-lg transition hover:bg-lime-300"
              >
                I Am a Buyer →
              </Link>

              <Link
                href="/intake"
                className="rounded-xl border border-lime-400 px-7 py-4 text-center font-bold text-white transition hover:bg-white/10"
              >
                I Am a Supplier →
              </Link>
            </div>

            <p className="mt-4 text-xs text-green-200">
              Select Buyer or Seller in our intake portal.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-green-400/30 bg-green-950 shadow-2xl">
            <img
              src="/opengraph-image.png"
              alt="OFarming EN590 international diesel trade"
              width="1200"
              height="630"
              className="h-auto w-full"
            />
          </div>

        </div>
      </section>

      {/* INDUSTRY FOCUS */}
      <section className="border-b border-green-100 bg-[#f0f8f2]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-9 text-center md:grid-cols-4">

          <div>
            <div className="text-2xl font-bold text-green-800">
              EN590
            </div>
            <div className="mt-1 text-sm text-slate-600">
              Diesel 10 PPM
            </div>
          </div>

          <div>
            <div className="text-2xl font-bold text-green-800">
              CIF / FOB
            </div>
            <div className="mt-1 text-sm text-slate-600">
              Commercial Terms
            </div>
          </div>

          <div>
            <div className="text-2xl font-bold text-green-800">
              Global
            </div>
            <div className="mt-1 text-sm text-slate-600">
              Trade Focus
            </div>
          </div>

          <div>
            <div className="text-2xl font-bold text-green-800">
              B2B
            </div>
            <div className="mt-1 text-sm text-slate-600">
              Business Connections
            </div>
          </div>

        </div>
      </section>

      {/* ABOUT */}
      <section
        id="about"
        className="mx-auto max-w-5xl px-6 py-20 text-center"
      >
        <p className="text-sm font-bold uppercase tracking-widest text-green-700">
          About OFarming
        </p>

        <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-5xl">
          Building Professional
          <span className="text-green-700">
            {" "}Trade Connections
          </span>
        </h2>

        <p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-slate-600">
          OFarming is a business connection and trade
          facilitation platform focused on the international
          EN590 diesel market. Our objective is to help
          prospective buyers and suppliers establish
          professional relationships through structured
          intake, screening and commercial review.
        </p>

        <p className="mx-auto mt-4 max-w-3xl leading-relaxed text-slate-600">
          We welcome direct buyers, petroleum distributors,
          suppliers, refinery representatives and authorized
          mandates seeking transparent business opportunities.
        </p>
      </section>

      {/* SERVICES */}
      <section
        id="services"
        className="bg-slate-50 px-6 py-20"
      >
        <div className="mx-auto max-w-7xl">

          <div className="mb-12 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-green-700">
              What We Do
            </p>

            <h2 className="mt-3 text-4xl font-bold">
              Our Core Services
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {services.map((service) => (
              <article
                key={service.title}
                className="rounded-2xl border border-green-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-xl bg-green-50 text-3xl">
                  {service.icon}
                </div>

                <h3 className="text-xl font-bold text-green-950">
                  {service.title}
                </h3>

                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  {service.description}
                </p>
              </article>
            ))}

          </div>
        </div>
      </section>

      {/* BUYERS AND SUPPLIERS */}
      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-20 md:grid-cols-2">

        <article className="rounded-3xl bg-[#063b23] p-8 text-white md:p-10">
          <p className="text-sm font-bold uppercase tracking-widest text-lime-400">
            For Buyers
          </p>

          <h2 className="mt-4 text-3xl font-bold">
            Looking to Purchase EN590?
          </h2>

          <p className="mt-5 leading-relaxed text-green-100">
            Submit your required product specifications,
            target volume, destination and preferred
            transaction terms.
          </p>

          <ul className="mt-6 space-y-3 text-green-50">
            <li>✓ Product and volume requirements</li>
            <li>✓ Destination and delivery terms</li>
            <li>✓ Company and contact information</li>
            <li>✓ Commercial requirements</li>
          </ul>

          <Link
            href="/intake"
            className="mt-8 inline-block rounded-xl bg-lime-400 px-6 py-4 font-bold text-green-950 hover:bg-lime-300"
          >
            Submit Buyer Requirements →
          </Link>
        </article>

        <article className="rounded-3xl border border-green-200 bg-[#f0f8f2] p-8 md:p-10">

          <p className="text-sm font-bold uppercase tracking-widest text-green-700">
            For Suppliers
          </p>

          <h2 className="mt-4 text-3xl font-bold text-green-950">
            Have EN590 Available?
          </h2>

          <p className="mt-5 leading-relaxed text-slate-600">
            Submit your supply offer, available volume,
            product origin and commercial terms for
            preliminary review.
          </p>

          <ul className="mt-6 space-y-3 text-green-950">
            <li>✓ Suppliers and refinery representatives</li>
            <li>✓ Authorized mandates</li>
            <li>✓ Available product and volume</li>
            <li>✓ Delivery and transaction terms</li>
          </ul>

          <Link
            href="/intake"
            className="mt-8 inline-block rounded-xl bg-green-800 px-6 py-4 font-bold text-white hover:bg-green-700"
          >
            Submit Supply Offer →
          </Link>

        </article>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="process"
        className="bg-[#f0f8f2] px-6 py-20"
      >
        <div className="mx-auto max-w-7xl">

          <div className="mb-12 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-green-700">
              Our Process
            </p>

            <h2 className="mt-3 text-4xl font-bold">
              How OFarming Works
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">

            {steps.map((step) => (
              <article
                key={step.number}
                className="rounded-2xl border border-green-100 bg-white p-8 shadow-sm"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-green-800 text-xl font-bold text-white">
                  {step.number}
                </div>

                <h3 className="text-xl font-bold text-green-950">
                  {step.title}
                </h3>

                <p className="mt-4 leading-relaxed text-slate-600">
                  {step.description}
                </p>
              </article>
            ))}

          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="bg-gradient-to-r from-[#063b23] to-green-800 px-6 py-20 text-center text-white">

        <h2 className="text-3xl font-bold md:text-5xl">
          Let's Connect.
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-lg text-green-100">
          Whether you are seeking EN590 diesel or
          representing an available supply, begin by
          submitting your commercial requirements.
        </p>

        <Link
          href="/intake"
          className="mt-8 inline-block rounded-xl bg-lime-400 px-9 py-4 text-lg font-bold text-green-950 hover:bg-lime-300"
        >
          Access OFarming Intake →
        </Link>

      </section>

      {/* FOOTER */}
      <footer className="bg-[#032619] px-6 py-12 text-green-100">

        <div className="mx-auto max-w-7xl">

          <div className="flex flex-wrap justify-between gap-8">

            <div>
              <div className="text-3xl font-bold text-white">
                OFarming
                <span className="text-lime-400">.</span>
              </div>

              <p className="mt-3 text-sm text-green-200">
                EN590 Buyer &amp; Supplier Verification
              </p>

              <p className="mt-2 text-sm text-lime-300">
                Connect. Verify. Facilitate.
              </p>
            </div>

            <div className="flex flex-wrap items-start gap-6 text-sm">
              <a href="#about">About</a>
              <a href="#services">Services</a>
              <a href="#process">Our Process</a>
              <Link href="/intake">Intake Portal</Link>
            </div>

          </div>

          <div className="mt-10 border-t border-white/10 pt-6">

            <p className="max-w-4xl text-xs leading-relaxed text-green-200/70">
              OFarming provides business connection and trade
              facilitation services. Submission of information
              does not constitute a purchase agreement, guarantee
              of supply, independent certification or assurance
              of transaction completion. All parties are
              responsible for conducting appropriate independent
              due diligence and obtaining professional advice.
            </p>

            <p className="mt-5 text-xs text-green-200/70">
              © {new Date().getFullYear()} OFarming.
              All rights reserved.
            </p>

          </div>

        </div>

      </footer>

    </main>
  );
}
