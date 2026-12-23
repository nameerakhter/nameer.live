export type WorkLink = {
  label: string
  href: string
}

export type CaseImageSlot = {
  path: string
  label: string
}

export type WorkPoint = {
  title: string
  text: string
}

export type CaseStudy = {
  id: string
  title: string
  role: string
  scope: string
  tags: readonly string[]
  links: readonly WorkLink[]
  thumbnail: string
  points?: readonly WorkPoint[]
  images: readonly CaseImageSlot[]
}

export type ExperienceItem = {
  year: string
  title: string
  place: string
  period: string
}

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    id: 'taxida',
    title: 'Taxida',
    role: 'Lead Product Engineer, December 2026 to now',
    scope:
      'Booking alerts, partner billing and the mobile app for taxi operators.',
    tags: [
      'React Native',
      'Expo',
      'TypeScript',
      'Web Push',
      'Firebase Cloud Messaging',
    ],
    links: [{ label: 'Taxida', href: 'https://taxida.in/' }],
    thumbnail: '/story/taxi-thumb.webp',
    points: [
      {
        title: 'Booking alerts',
        text: 'Taxi operators used to wait 5 minutes to hear about a booking. Now it takes about 3 seconds, on the web and on Android.',
      },
      {
        title: 'Partner billing',
        text: 'Fare and extra-charge rules for trips from MakeMyTrip, Savaari and Mojobox, plus automatic vehicle registration checks before a driver is sent.',
      },
      {
        title: 'Operator app',
        text: 'I lead its move from Kotlin to React Native.',
      },
    ],
    images: [],
  },
  {
    id: 'apuni-sarkar',
    title: 'Apuni Sarkar',
    role: 'Software Engineer at Prodios Labs, 2025 to 2026',
    scope:
      'The Uttarakhand government portal where people apply for public services. I built backend services for it, and payment APIs for a digital rupee (CBDC) subsidy programme that supports payments worth over ₹800 crore.',
    tags: [
      'TypeScript',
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
    thumbnail: '/work/apuni-sarkar/01-public-portal.webp',
    images: [
      {
        path: '/work/apuni-sarkar/01-public-portal.webp',
        label: 'Citizen e-Services portal',
      },
      {
        path: '/work/apuni-sarkar/02-departments-grid.webp',
        label: 'Services by department',
      },
      {
        path: '/work/apuni-sarkar/03-applications-dashboard.webp',
        label: 'Applications waiting for action',
      },
      {
        path: '/work/apuni-sarkar/04-stats-geographic.webp',
        label: 'Applications by location',
      },
      {
        path: '/work/apuni-sarkar/05-feedback-insights.webp',
        label: 'Feedback from citizens',
      },
      {
        path: '/work/apuni-sarkar/06-best-worst-services.webp',
        label: 'Best and worst rated services',
      },
    ],
  },
  {
    id: 'chat-forge',
    title: 'Chat Forge',
    role: 'Software Engineer at Prodios Labs, 2025 to 2026',
    scope:
      'A tool that turns a website into a support chat. You give it the address, it reads the pages, and it answers visitors from them. I worked on it at Prodios Labs.',
    tags: ['RAG', 'Agents', 'LLM'],
    links: [{ label: 'Chat Forge', href: 'https://chatforge.prodioslabs.in/' }],
    thumbnail: '/work/chat-forge/01-landing-hero.webp',
    images: [
      {
        path: '/work/chat-forge/01-landing-hero.webp',
        label: 'Home page',
      },
      {
        path: '/work/chat-forge/02-landing-features.webp',
        label: 'Feature list',
      },
      {
        path: '/work/chat-forge/03-agents-dashboard.webp',
        label: 'List of agents',
      },
      {
        path: '/work/chat-forge/04-website-sources.webp',
        label: 'Choosing which pages to read',
      },
      {
        path: '/work/chat-forge/05-actions.webp',
        label: 'Actions an agent can take',
      },
    ],
  },
  {
    id: 'ai-assistant',
    title: 'AI Assistant',
    role: 'Software Engineer at Prodios Labs, 2025 to 2026',
    scope:
      'A chat assistant that looks things up before it replies. I built it, and it cut the time to resolve a query by 30 to 40%. It is live on the PGETA exam site and on Apuni Sarkar.',
    tags: ['RAG', 'LLM', 'Vector Search'],
    links: [
      { label: 'PGETA', href: 'https://www.pgeta.in/' },
      { label: 'Apuni Sarkar', href: 'https://eservices.uk.gov.in/' },
    ],
    thumbnail: '/work/ai-assistant/01-pgeta-assistant.webp',
    images: [
      {
        path: '/work/ai-assistant/01-pgeta-assistant.webp',
        label: 'The assistant on the PGETA home page',
      },
      {
        path: '/work/ai-assistant/02-pgeta-chat.webp',
        label: 'The assistant answering a question',
      },
      {
        path: '/work/ai-assistant/03-apuni-sarkar-chatbot.webp',
        label: 'The assistant on Apuni Sarkar',
      },
    ],
  },
  {
    id: 'kumbh-2027',
    title: 'Haridwar Kumbh 2027',
    role: 'Software Engineer at Prodios Labs, 2025 to 2026',
    scope:
      'The website and staff tools for the 2027 Kumbh in Haridwar. Pilgrims can read what to expect, what to do and avoid, and where things are on a map. I worked on it at Prodios Labs.',
    tags: ['NestJS'],
    links: [{ label: 'Kumbh 2027', href: 'https://kumbh.prodioslabs.in/' }],
    thumbnail: '/work/kumbh-2027/01-home-hero.webp',
    images: [
      {
        path: '/work/kumbh-2027/01-home-hero.webp',
        label: 'Home page with countdown',
      },
      {
        path: '/work/kumbh-2027/02-story-of-kumbh.webp',
        label: 'The story of Kumbh',
      },
      {
        path: '/work/kumbh-2027/03-tradition-timeline.webp',
        label: 'Tradition timeline',
      },
      {
        path: '/work/kumbh-2027/04-explore-haridwar.webp',
        label: 'Explore Haridwar',
      },
      {
        path: '/work/kumbh-2027/05-dos-and-donts.webp',
        label: 'Pilgrim dos and don’ts',
      },
      {
        path: '/work/kumbh-2027/06-kumbh-map.webp',
        label: 'Map of the Kumbh area',
      },
    ],
  },
  {
    id: 'nhm',
    title: 'NHM Training Management',
    role: 'Software Engineer at Prodios Labs, 2025 to 2026',
    scope:
      "A training portal for NHM in Uttarakhand. It has recorded more than 50,000 training hours. I built automatic checks for the records, and access rules based on each person's role.",
    tags: ['NestJS', 'Role-based access'],
    links: [{ label: 'Portal', href: 'https://tms.uk.gov.in/login' }],
    thumbnail: '/work/nhm/01-login.webp',
    images: [
      {
        path: '/work/nhm/01-login.webp',
        label: 'Sign-in page',
      },
      {
        path: '/work/nhm/02-training-calendar.webp',
        label: 'Training calendar',
      },
    ],
  },
  {
    id: 'stray-reporter',
    title: 'Stray Reporter',
    role: 'Personal project, full stack',
    scope:
      'A phone app for reporting a stray cow or dog that needs help. You take a photo, a rescue team accepts the report, and you can follow the rescue until it is closed.',
    tags: ['React Native', 'Expo', 'Next.js', 'MongoDB', 'Prisma', 'Redis'],
    links: [
      {
        label: 'Stray Reporter',
        href: 'https://stray-reporter.prodioslabs.in/',
      },
    ],
    thumbnail: '/work/stray-reporter/01-marketing-landing.webp',
    images: [
      {
        path: '/work/stray-reporter/01-marketing-landing.webp',
        label: 'Home page',
      },
      {
        path: '/work/stray-reporter/02-get-started.webp',
        label: 'First screen of the app',
      },
      {
        path: '/work/stray-reporter/03-login.webp',
        label: 'Sign-in screen',
      },
      {
        path: '/work/stray-reporter/04-home.webp',
        label: 'App home screen',
      },
      {
        path: '/work/stray-reporter/05-new-scan.webp',
        label: 'Taking a photo of the animal',
      },
      {
        path: '/work/stray-reporter/06-report-submitted.webp',
        label: 'Report sent',
      },
      {
        path: '/work/stray-reporter/07-rescue-tracking.webp',
        label: 'Rescue team on the way',
      },
      {
        path: '/work/stray-reporter/08-team-dashboard.webp',
        label: 'Reports as the rescue team sees them',
      },
      {
        path: '/work/stray-reporter/09-update-status.webp',
        label: 'Closing a rescue',
      },
    ],
  },
  {
    id: 'research',
    title: 'Bearing Fault Detection',
    role: 'Research Intern at IIT Roorkee, 2024',
    scope:
      'A way to find a damaged bearing in a machine from its vibration. I compared more than 10 models and improved performance by 25%. IEEE published the paper in 2025.',
    tags: ['1D CNN', 'PCA', 'SVM'],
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
    thumbnail: '/work/research/01-paper-title.webp',
    images: [
      {
        path: '/work/research/01-paper-title.webp',
        label: 'IEEE paper, title and abstract',
      },
      {
        path: '/work/research/02-cnn-block-diagram.webp',
        label: 'CNN–PCA–SVM pipeline block diagram',
      },
      {
        path: '/work/research/03-tsne-features.webp',
        label: 'CWRU setup and t-SNE feature clusters',
      },
      {
        path: '/work/research/04-results-metrics.webp',
        label: 'Accuracy metrics and confusion matrices',
      },
      {
        path: '/work/research/07-segment-plot.webp',
        label: 'Segment FFT of bearing signal',
      },
      {
        path: '/work/research/08-segment-fft.webp',
        label: 'Per-segment frequency spectrum',
      },
    ],
  },
]

export const EXPERIENCE: readonly ExperienceItem[] = [
  {
    year: '2026',
    title: 'Lead Product Engineer',
    place: 'Taxida',
    period: 'Dec 2026 to now',
  },
  {
    year: '2025',
    title: 'Software Engineer',
    place: 'Prodios Labs',
    period: 'Jan 2025 to Nov 2026',
  },
  {
    year: '2024',
    title: 'Research Intern',
    place: 'IIT Roorkee',
    period: 'Jan to Aug 2024',
  },
  {
    year: '2023',
    title: 'Front-End Web Developer Intern',
    place: 'PlutosOne',
    period: 'Jun to Aug 2023',
  },
  {
    year: '2020',
    title: 'B.Tech Computer Science (AIML)',
    place: 'UPES',
    period: '2020 to 2024',
  },
]

export const CONTACT = {
  email: 'akhtarnameer@gmail.com',
  github: 'https://github.com/nameerakhter',
  linkedin: 'https://linkedin.com/in/nameerakhter',
  explainer: 'https://ml-explainer.nameer.live',
} as const
