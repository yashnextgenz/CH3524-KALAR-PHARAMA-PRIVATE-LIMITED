export const COMPANY = {
  name: "KALAR PHARMA PRIVATE LIMITED",
  shortName: "KALAR PHARMA",
  tagline: "Better Healthcare. Built on Trust.",
  description:
    "KALAR PHARMA PRIVATE LIMITED is a pharmaceutical company built on the belief that quality medicines should be accessible and affordable to everyone.",
  mission:
    "Bridging the gap between quality healthcare and affordability by delivering reliable pharmaceutical products that meet the evolving needs of patients and healthcare professionals.",
  missionShort: "Bridging the gap between quality healthcare and affordability.",
  vision:
    "Making dependable healthcare solutions more accessible through responsible business practices and a patient-centric approach.",
  visionShort: "Making dependable healthcare solutions more accessible.",
  initialMarket: "Tamil Nadu, India",
  futureExpansion: [
    {
      title: "Dermatology (Derma)",
      description:
        "Planned therapeutic expansion into specialized dermatological formulations aligned with evolving clinical needs.",
    },
    {
      title: "Pan-India Distribution",
      description:
        "Future strategic ambition to extend regional wholesale and stockist fulfilment capabilities across India.",
    },
  ],
  contact: {
    address:
      "No. 59/1, Flat No.1, Kurichi Colony, Gandhi Road, Hasthampatti, Salem, Tamil Nadu – 636007",
    city: "Salem, Tamil Nadu",
    email: "admin@kalarpharma.com",
    phone: "+91 79046 64645",
    phoneHref: "tel:+917904664645",
    landline: "0427-2411333",
    landlineHref: "tel:04272411333",
    whatsappHref:
      "https://wa.me/917904664645?text=Hello%20KALAR%20PHARMA%2C%20I%20would%20like%20to%20connect%20regarding%20business%20and%20distribution%20opportunities.",
    mapsHref:
      "https://www.google.com/maps/search/?api=1&query=Kurichi+Colony+Gandhi+Road+Hasthampatti+Salem+Tamil+Nadu+636007",
  },
} as const;

export const CORE_VALUES = [
  {
    code: "01",
    title: "Quality",
    description:
      "Upholding consistent standards across every pharmaceutical product and supply touchpoint.",
  },
  {
    code: "02",
    title: "Accessibility",
    description:
      "Ensuring dependable medicines reach healthcare providers and communities without unnecessary barriers.",
  },
  {
    code: "03",
    title: "Affordability",
    description:
      "Balancing clinical reliability with responsible pricing so essential care remains within reach.",
  },
  {
    code: "04",
    title: "Reliability",
    description:
      "Consistent fulfilment and disciplined supply operations for stockists, pharmacies, and hospitals.",
  },
  {
    code: "05",
    title: "Responsibility",
    description:
      "Conducting pharmaceutical marketing and distribution with ethical rigor and regulatory care.",
  },
  {
    code: "06",
    title: "Trust",
    description:
      "Building enduring partnerships with healthcare professionals and institutional buyers.",
  },
] as const;

export const BUSINESS_SEGMENTS = [
  {
    number: "01",
    title: "Pharmaceutical Marketing",
    summary:
      "Strategic pharmaceutical marketing and product portfolio development.",
    detail:
      "Structured brand positioning and ethical engagement with healthcare professionals, focused on essential therapeutic categories.",
    image: "/images/cap-marketing.jpg",
    imageAlt: "Minimalist pharmaceutical packaging and precision ampoules in natural daylight",
  },
  {
    number: "02",
    title: "Direct Stockist & CFA Fulfilment",
    summary:
      "Reliable fulfilment capabilities supporting pharmaceutical supply requirements.",
    detail:
      "Streamlined inventory coordination and carrying-and-forwarding alignment to support uninterrupted regional availability.",
    image: "/images/cap-fulfilment.jpg",
    imageAlt: "Architectural pharmaceutical fulfilment and temperature-controlled storage corridor",
  },
  {
    number: "03",
    title: "Regional Wholesale Distribution",
    summary:
      "Connecting pharmaceutical products with hospitals, clinics, pharmacies, and stockists.",
    detail:
      "Focused regional distribution across Tamil Nadu, built for responsive turnaround and dependable channel support.",
    image: "/images/cap-distribution.jpg",
    imageAlt: "Contemporary clinical pharmacy counter in warm natural light",
  },
  {
    number: "04",
    title: "Third-Party Formulations",
    summary:
      "Expanding pharmaceutical product capabilities through formulation partnerships.",
    detail:
      "Collaborative third-party formulation pathways designed to broaden access to dependable, quality-focused medicines.",
    image: "/images/cap-formulations.jpg",
    imageAlt: "Precision stainless steel pharmaceutical formulation equipment and glassware",
  },
] as const;

export const THERAPEUTIC_CATEGORIES = [
  {
    id: "anti-infectives",
    code: "01",
    title: "Anti-infectives",
    subtitle: "Essential Infection Management",
    description:
      "Core pharmaceutical solutions addressing bacterial and infectious care requirements across hospital and clinical settings.",
    image: "/images/thera-anti-infectives.jpg",
  },
  {
    id: "anticoagulants",
    code: "02",
    title: "Anticoagulants",
    subtitle: "Vascular & Critical Care Support",
    description:
      "Focused portfolio segment supporting healthcare professionals in critical and institutional care environments.",
    image: "/images/thera-anticoagulants.jpg",
  },
  {
    id: "plasma-anti-plasma",
    code: "03",
    title: "Plasma & Anti-Plasma",
    subtitle: "Specialized Clinical Ranges",
    description:
      "Dedicated plasma and anti-plasma product ranges curated for hospital and specialized clinical requirements.",
    image: "/images/thera-plasma.jpg",
  },
  {
    id: "third-party-formulations",
    code: "04",
    title: "Third-Party Formulations",
    subtitle: "Collaborative Portfolio Expansion",
    description:
      "Scalable third-party pharmaceutical formulations supporting consistent supply and broader healthcare accessibility.",
    image: "/images/thera-formulations.jpg",
  },
] as const;

export const BRAND_PORTFOLIO = [
  {
    name: "MEROMAKE",
    slug: "meromake",
    index: "01 / 05",
    tone: "#192B45",
    image: "/images/brand-meromake.jpg",
    note: "Product specifications, therapeutic classification, and pack presentation details will be updated here upon asset release.",
  },
  {
    name: "PAIRSET",
    slug: "pairset",
    index: "02 / 05",
    tone: "#181A1C",
    image: "/images/brand-pairset.jpg",
    note: "Product specifications, therapeutic classification, and pack presentation details will be updated here upon asset release.",
  },
  {
    name: "ENEXOPAIR",
    slug: "enexopair",
    index: "03 / 05",
    tone: "#3158A5",
    image: "/images/brand-enexopair.jpg",
    note: "Product specifications, therapeutic classification, and pack presentation details will be updated here upon asset release.",
  },
  {
    name: "CEFOPAIR",
    slug: "cefopair",
    index: "04 / 05",
    tone: "#192B45",
    image: "/images/brand-cefopair.jpg",
    note: "Product specifications, therapeutic classification, and pack presentation details will be updated here upon asset release.",
  },
  {
    name: "PIPTASK",
    slug: "piptask",
    index: "05 / 05",
    tone: "#181A1C",
    image: "/images/brand-piptask.jpg",
    note: "Product specifications, therapeutic classification, and pack presentation details will be updated here upon asset release.",
  },
] as const;

export const TARGET_CUSTOMERS = [
  {
    title: "Corporate Hospitals",
    description:
      "Supporting institutional procurement with reliable fulfilment and consistent product availability.",
  },
  {
    title: "Clinics",
    description:
      "Enabling outpatient and specialty clinics with dependable pharmaceutical access.",
  },
  {
    title: "Chain Pharmacies",
    description:
      "Partnering with organized retail pharmacy networks for steady regional supply.",
  },
  {
    title: "Pharmaceutical Stockists",
    description:
      "Empowering authorized stockists and CFA partners with structured wholesale support.",
  },
  {
    title: "Healthcare Professionals",
    description:
      "Serving physicians and clinical teams through responsible pharmaceutical marketing.",
  },
] as const;

export const NAV_LINKS = [
  { label: "About", href: "/about" },
  { label: "Business", href: "/our-business" },
  { label: "Brands", href: "/products" },
  { label: "Distribution", href: "/distribution" },
  { label: "Contact", href: "/contact" },
] as const;
