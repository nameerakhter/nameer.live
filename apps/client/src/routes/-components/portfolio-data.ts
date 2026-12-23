export type WorkLink = {
  label: string
  href: string
}

export type CaseImage = {
  path: string
  label: string
  width: number
  height: number
}

export type Spreads = {
  wide: readonly number[]
  tall: readonly number[]
}

export type CaseStudy = {
  id: string
  year: string
  title: string
  poster: readonly string[]
  role: string
  period: string
  scope: string
  tags: readonly string[]
  links: readonly WorkLink[]
  images: readonly CaseImage[]
  spreads: Spreads
}

export type ExperienceItem = {
  year: string
  title: string
  place: string
}

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    id: 'apuni-sarkar',
    year: '2024',
    title: 'Apuni Sarkar',
    poster: ['APUNI', 'SARKAR'],
    role: 'Software Engineer',
    period: '2024 → Present',
    scope:
      'NestJS backends for citizen-facing e-District services — 1Cr+ users, 1,000+ public services, and CBDC subsidy payment rails across Uttarakhand.',
    tags: [
      'NestJS',
      'Redis',
      'MongoDB',
      'React',
      'TanStack Query',
      'Docker',
      'CI/CD',
      'Nginx',
    ],
    links: [{ label: 'e-Services', href: 'https://eservices.uk.gov.in/' }],
    images: [
      {
        path: '/work/apuni-sarkar/01-public-portal.webp',
        label: 'Citizen e-Services portal',
        width: 1906,
        height: 875,
      },
      {
        path: '/work/apuni-sarkar/02-departments-grid.webp',
        label: 'All departments services grid',
        width: 1625,
        height: 841,
      },
      {
        path: '/work/apuni-sarkar/03-applications-dashboard.webp',
        label: 'Actionable applications dashboard',
        width: 1907,
        height: 875,
      },
      {
        path: '/work/apuni-sarkar/04-stats-geographic.webp',
        label: 'Geographic distribution stats',
        width: 1061,
        height: 480,
      },
      {
        path: '/work/apuni-sarkar/05-feedback-insights.webp',
        label: 'Citizen feedback insights',
        width: 876,
        height: 410,
      },
      {
        path: '/work/apuni-sarkar/06-best-worst-services.webp',
        label: 'Best and worst services',
        width: 696,
        height: 291,
      },
    ],
    spreads: { wide: [1, 1, 1, 1, 1, 1], tall: [2, 2, 2] },
  },
  {
    id: 'chat-forge',
    year: '2025',
    title: 'Chat Forge',
    poster: ['CHAT', 'FORGE'],
    role: 'Software Engineer',
    period: '2025 → Present',
    scope:
      'Platform for building support agents trained on a site — crawl a URL, index pages, and keep replies grounded in those sources.',
    tags: ['RAG', 'Agents', 'LLM'],
    links: [{ label: 'Chat Forge', href: 'https://chatforge.prodioslabs.in/' }],
    images: [
      {
        path: '/work/chat-forge/01-landing-hero.webp',
        label: 'Landing hero',
        width: 2200,
        height: 1012,
      },
      {
        path: '/work/chat-forge/02-landing-features.webp',
        label: 'Landing features',
        width: 2200,
        height: 1265,
      },
      {
        path: '/work/chat-forge/03-agents-dashboard.webp',
        label: 'Agents dashboard',
        width: 2200,
        height: 908,
      },
      {
        path: '/work/chat-forge/04-website-sources.webp',
        label: 'Website sources and training',
        width: 2200,
        height: 1027,
      },
      {
        path: '/work/chat-forge/05-actions.webp',
        label: 'Agent actions',
        width: 2200,
        height: 1004,
      },
    ],
    spreads: { wide: [1, 1, 1, 1, 1], tall: [2, 2, 1] },
  },
  {
    id: 'ai-assistant',
    year: '2024',
    title: 'AI Assistant',
    poster: ['AI', 'ASSISTANT'],
    role: 'Software Engineer',
    period: '2024',
    scope:
      'Production RAG assistants with vector search and tool-calling — live on PGETA and Apuni Sarkar.',
    tags: ['RAG', 'LLM', 'Vector Search'],
    links: [
      { label: 'PGETA', href: 'https://www.pgeta.in/' },
      { label: 'Apuni Sarkar', href: 'https://eservices.uk.gov.in/' },
    ],
    images: [
      {
        path: '/work/ai-assistant/01-pgeta-assistant.webp',
        label: 'PGETA assistant on landing',
        width: 1902,
        height: 864,
      },
      {
        path: '/work/ai-assistant/03-apuni-sarkar-chatbot.webp',
        label: 'Apuni Sarkar chatbot',
        width: 1904,
        height: 836,
      },
      {
        path: '/work/ai-assistant/02-pgeta-chat.webp',
        label: 'PGETA chat answers',
        width: 433,
        height: 707,
      },
    ],
    spreads: { wide: [1, 1, 1], tall: [2, 1] },
  },
  {
    id: 'kumbh-2027',
    year: '2025',
    title: 'Haridwar Kumbh 2027',
    poster: ['KUMBH', '2027'],
    role: 'Software Engineer',
    period: '2025 → Present',
    scope:
      'Digital platform for Haridwar Kumbh 2027 — pilgrim-facing services, operations tooling, and high-traffic civic infrastructure built with Prodios Labs.',
    tags: ['Civic', 'NestJS', 'Events'],
    links: [{ label: 'Kumbh 2027', href: 'https://kumbh.prodioslabs.in/' }],
    images: [
      {
        path: '/work/kumbh-2027/01-home-hero.webp',
        label: 'Home hero and countdown',
        width: 1914,
        height: 875,
      },
      {
        path: '/work/kumbh-2027/02-story-of-kumbh.webp',
        label: 'The story of Kumbh',
        width: 1918,
        height: 809,
      },
      {
        path: '/work/kumbh-2027/03-tradition-timeline.webp',
        label: 'Tradition timeline',
        width: 1920,
        height: 828,
      },
      {
        path: '/work/kumbh-2027/04-explore-haridwar.webp',
        label: 'Explore Haridwar',
        width: 1916,
        height: 852,
      },
      {
        path: '/work/kumbh-2027/05-dos-and-donts.webp',
        label: 'Pilgrim dos and don’ts',
        width: 1905,
        height: 855,
      },
      {
        path: '/work/kumbh-2027/06-kumbh-map.webp',
        label: 'Kumbh GIS map',
        width: 1912,
        height: 876,
      },
    ],
    spreads: { wide: [1, 1, 1, 1, 1, 1], tall: [2, 2, 2] },
  },
  {
    id: 'nhm',
    year: '2023',
    title: 'NHM Training Management',
    poster: ['NHM'],
    role: 'Software Engineer',
    period: '2023',
    scope:
      'Enterprise training platform tracking 50K+ hours with automated validation and RBAC.',
    tags: ['Enterprise', 'NestJS', 'RBAC'],
    links: [{ label: 'Portal', href: 'https://tms.uk.gov.in/login' }],
    images: [
      {
        path: '/work/nhm/01-login.webp',
        label: 'TMS login',
        width: 2200,
        height: 995,
      },
      {
        path: '/work/nhm/02-training-calendar.webp',
        label: 'Training calendar',
        width: 2200,
        height: 988,
      },
    ],
    spreads: { wide: [1, 1], tall: [2] },
  },
  {
    id: 'stray-reporter',
    year: '2024',
    title: 'Stray Reporter',
    poster: ['STRAY', 'REPORTER'],
    role: 'Full-stack',
    period: 'Personal',
    scope:
      'Mobile app for reporting stray cows and dogs — citizen capture flow, rescue tracking, and team inbox for accept/reject and status updates.',
    tags: ['React Native', 'Expo', 'Next.js', 'MongoDB', 'Prisma', 'Redis'],
    links: [
      {
        label: 'Stray Reporter',
        href: 'https://stray-reporter.prodioslabs.in/',
      },
    ],
    images: [
      {
        path: '/work/stray-reporter/01-marketing-landing.webp',
        label: 'Marketing landing collage',
        width: 1424,
        height: 822,
      },
      {
        path: '/work/stray-reporter/02-get-started.webp',
        label: 'Get started onboarding',
        width: 385,
        height: 788,
      },
      {
        path: '/work/stray-reporter/03-login.webp',
        label: 'Login / continue',
        width: 385,
        height: 788,
      },
      {
        path: '/work/stray-reporter/04-home.webp',
        label: 'Home — report and captures',
        width: 385,
        height: 788,
      },
      {
        path: '/work/stray-reporter/05-new-scan.webp',
        label: 'New scan capture',
        width: 385,
        height: 788,
      },
      {
        path: '/work/stray-reporter/06-report-submitted.webp',
        label: 'Report submitted',
        width: 385,
        height: 788,
      },
      {
        path: '/work/stray-reporter/07-rescue-tracking.webp',
        label: 'Rescue on the way',
        width: 385,
        height: 788,
      },
      {
        path: '/work/stray-reporter/08-team-dashboard.webp',
        label: 'Team dashboard and requests',
        width: 385,
        height: 788,
      },
      {
        path: '/work/stray-reporter/09-update-status.webp',
        label: 'Update status and close case',
        width: 385,
        height: 788,
      },
    ],
    spreads: { wide: [1, 4, 4], tall: [1, 2, 2, 2, 2] },
  },
  {
    id: 'research',
    year: '2025',
    title: 'Bearing Fault Detection',
    poster: ['BEARING', 'FAULT'],
    role: 'Research Intern',
    period: '2024 → 2025',
    scope:
      'IEEE-published research from IIT Roorkee — 1D CNN + PCA + SVM for CWRU vibration-based bearing fault detection, with a Streamlit explorer for time/FFT analysis.',
    tags: ['Research', '1D CNN', 'IEEE'],
    links: [
      {
        label: 'Paper',
        href: 'https://doi.org/10.1109/iatmsi64286.2025.10985009',
      },
      {
        label: 'GitHub',
        href: 'https://github.com/nameerakhter/Vibration_signal_analysis',
      },
    ],
    images: [
      {
        path: '/work/research/01-paper-title.webp',
        label: 'IEEE paper — title and abstract',
        width: 953,
        height: 870,
      },
      {
        path: '/work/research/02-cnn-block-diagram.webp',
        label: 'CNN–PCA–SVM pipeline block diagram',
        width: 950,
        height: 869,
      },
      {
        path: '/work/research/03-tsne-features.webp',
        label: 'CWRU setup and t-SNE feature clusters',
        width: 946,
        height: 876,
      },
      {
        path: '/work/research/04-results-metrics.webp',
        label: 'Accuracy metrics and confusion matrices',
        width: 943,
        height: 794,
      },
      {
        path: '/work/research/07-segment-plot.webp',
        label: 'Segment FFT of bearing signal',
        width: 2200,
        height: 1197,
      },
      {
        path: '/work/research/08-segment-fft.webp',
        label: 'Per-segment frequency spectrum',
        width: 2200,
        height: 1191,
      },
    ],
    spreads: { wide: [2, 2, 1, 1], tall: [1, 1, 1, 1, 2] },
  },
]

export const EXPERIENCE: readonly ExperienceItem[] = [
  { year: '2025', title: 'Software Engineer', place: 'Prodios Labs' },
  { year: '2024', title: 'Research Intern', place: 'IIT Roorkee' },
  { year: '2023', title: 'Front-End Developer', place: 'PlutosOne' },
  { year: '2020', title: 'B.Tech CS (AIML)', place: 'UPES' },
]

export const CONTACT = {
  email: 'akhtarnameer@gmail.com',
  github: 'https://github.com/nameerakhter',
  mlExplainer: 'https://ml-explainer.nameer.live',
  availability: 'Open',
  availabilityNote:
    'Available for engineering roles and selected collaborations',
} as const
