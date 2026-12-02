import Image from "next/image";
import Link from "next/link";
import styles from "./corporate.module.css";

const process = [
  {
    title: "Define the requirement",
    description: "Start with product grade, volume, delivery location, timing and commercial terms.",
  },
  {
    title: "Review the counterparty",
    description: "Review company identity, representative authority and the commercial information needed for an introduction.",
  },
  {
    title: "Facilitate the introduction",
    description: "Where requirements align, introduce the parties and help them agree on the next commercial steps.",
  },
];

export default function Page() {
  return (
    <div className={styles.site}>
      <a className={styles.skip} href="#main-content">Skip to content</a>
      <header className={styles.header}>
        <div className={styles.navbar}>
          <Link href="/" className={styles.brand}>
            <Image
              src="/lheo-logo.webp"
              alt=""
              width={72}
              height={72}
              className={styles.logo}
              unoptimized
            />
            <span>LHEO <small>GLOBAL ENERGY</small></span>
          </Link>
          <nav aria-label="Main navigation">
            <a href="#services">Divisions</a>
            <a href="#process">Our process</a>
            <a href="#about">Mission</a>
          </nav>
          <Link className={styles.navButton} href="/intake?role=buyer">Start an inquiry</Link>
        </div>
      </header>

      <main id="main-content">
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.wrap}>
            <p className={styles.eyebrow}>Independent petroleum brokerage</p>
            <h1 id="hero-title">Fuel sourcing starts with the right commercial partner.</h1>
            <p className={styles.tagline}>Driven by integrity. Powered by intelligence. United by purpose.</p>
            <p className={styles.intro}>
              LHEO Global Energy connects petroleum buyers and suppliers through structured intake,
              commercial screening and introductions.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primary} href="/intake?role=buyer">I’m a buyer</Link>
              <Link className={styles.secondary} href="/intake?role=supplier">I’m a supplier</Link>
            </div>
          </div>
        </section>

        <section className={styles.section} id="services" aria-labelledby="divisions-title">
          <div className={styles.wrap}>
            <p className={styles.eyebrow}>Divisions</p>
            <h2 id="divisions-title">International trade and domestic fuel</h2>
            <div className={styles.divisions}>
              <article className={styles.division}>
                <p className={styles.eyebrow}>International</p>
                <h3>Petroleum brokerage</h3>
                <p>
                  Introductions for buyers, suppliers, refineries and authorized mandates,
                  with an initial focus on EN590 10 ppm diesel. Share your grade, volume,
                  destination port and delivery terms.
                </p>
                <Link className={styles.textLink} href="/intake?role=buyer">Submit an international inquiry</Link>
              </article>
              <article className={styles.division}>
                <p className={styles.eyebrow}>United States</p>
                <h3>Domestic wholesale fuel</h3>
                <p>
                  Wholesale diesel and gasoline inquiries, with an initial focus on Amarillo
                  and the Texas Panhandle. Include your fuel grade, location, estimated volume
                  and how often you need supply.
                </p>
                <a className={styles.textLink} href="mailto:lheoglobalenergy@gmail.com?subject=Domestic%20wholesale%20fuel%20inquiry">
                  Contact the domestic desk
                </a>
              </article>
            </div>
          </div>
        </section>

        <section className={styles.process} id="process" aria-labelledby="process-title">
          <div className={styles.wrap}>
            <p className={styles.eyebrow}>Our process</p>
            <h2 id="process-title">From inquiry to introduction</h2>
            <ol className={styles.steps}>
              {process.map(({ title, description }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.mission} id="about" aria-labelledby="mission-title">
          <div className={styles.wrap}>
            <div className={styles.missionGrid}>
              <div>
                <p className={styles.eyebrow}>Our mission</p>
                <h2 id="mission-title">Let’s Help Each Other</h2>
                <p className={styles.belief}>
                  We believe success becomes more meaningful when it creates opportunities for others.
                </p>
              </div>
              <div className={styles.missionCopy}>
                <p>
                  Rooted in the philosophy of Let&apos;s Help Each Other, LHEO Global Energy
                  exists to create commercial opportunities through integrity, education,
                  innovation and professional petroleum brokerage.
                </p>
                <p>
                  Our mission is to connect qualified buyers and suppliers, develop
                  knowledgeable commercial professionals, and leverage intelligent
                  technology to deliver efficient and transparent sourcing solutions.
                </p>
                <p>
                  Beyond commercial success, we aspire to create sustainable economic
                  opportunities for individuals and families, empowering them with the
                  knowledge, resources and professional infrastructure necessary to build
                  lasting prosperity.
                </p>
                <h3>Our greater purpose</h3>
                <p>
                  We intend for LHEO Global Energy to support the long-term vision of the
                  LHEO Family Wealth Network and Air Springs Legacy Project, whose roots
                  date to 1985–1987.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.wrap}>
          <div className={styles.footerRow}>
            <div>
              <strong>LHEO Global Energy</strong>
              <p>Amarillo, Texas</p>
            </div>
            <nav aria-label="Footer navigation">
              <a href="mailto:lheoglobalenergy@gmail.com">Contact</a>
              <Link href="/admin" prefetch={false}>Broker sign-in</Link>
              <a href="https://commons.wikimedia.org/wiki/File:Crude_Oil_Tanker_in_Port_Arthur,_Texas.jpg">
                Photo by Quintin Soloviev
              </a>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
