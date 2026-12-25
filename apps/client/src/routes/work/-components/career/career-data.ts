export type Cargo =
  | 'books'
  | 'safe'
  | 'bearing'
  | 'head'
  | 'doors'
  | 'files'
  | 'coins'
  | 'sundial'
  | 'tree'
  | 'tents'
  | 'taxi'

export type Wagon = {
  id: string
  name: string
  cargo: Cargo
  carries: string
  text: string
  project?: string
}

export type Job = {
  id: string
  place: string
  city?: { name: string; hindi: string }
  role: string
  start: string
  end?: string
  paper: string
  ballast: number
  summary: string
  points: readonly string[]
  links?: readonly { name: string; href: string }[]
  wagons: readonly Wagon[]
}

export const CAREER: readonly Job[] = [
  {
    id: 'upes',
    place: 'UPES',
    city: { name: 'Dehradun', hindi: 'देहरादून' },
    role: 'B.Tech Computer Science (AIML)',
    start: '2020-11',
    end: '2024-07',
    paper: 'bg-paper-wheat',
    ballast: 0xf2b84b,
    summary:
      'My degree. Both internships started before I finished it, so each one runs on a second track beside this line.',
    points: ['CGPA 8.14'],
    wagons: [
      {
        id: 'degree',
        name: 'UPES',
        cargo: 'books',
        carries: 'Books',
        text: 'B.Tech Computer Science (AIML), CGPA 8.14.',
      },
    ],
  },
  {
    id: 'plutosone',
    place: 'PlutosOne',
    city: { name: 'Noida', hindi: 'नोएडा' },
    role: 'Front-End Web Developer Intern',
    start: '2023-06',
    end: '2023-08',
    paper: 'bg-paper-rose',
    ballast: 0xf58a95,
    summary: 'A summer internship, in the middle of the degree.',
    points: [
      'Built React screens that work on phones and desktops.',
      'Built secure payment forms.',
    ],
    wagons: [
      {
        id: 'payments',
        name: 'PlutosOne',
        cargo: 'safe',
        carries: 'A safe',
        text: 'React screens and secure payment forms.',
      },
    ],
  },
  {
    id: 'iit-roorkee',
    place: 'IIT Roorkee',
    city: { name: 'Roorkee', hindi: 'रुड़की' },
    role: 'Research Intern',
    start: '2024-01',
    end: '2024-08',
    paper: 'bg-paper-peach',
    ballast: 0xf0683c,
    summary:
      'I looked for a way to find a damaged bearing in a machine from its vibration.',
    points: [
      'In our 2025 IEEE paper, adding PCA cut the model’s errors by at least half at every motor load. Accuracy reached 99.27% in the published tests.',
      'Compared more than 10 models, and worked on a virtual laboratory simulator.',
    ],
    links: [
      { name: 'Live site, rebuilt in 2026', href: 'https://vsa.nameer.live/' },
      {
        name: 'IEEE paper',
        href: 'https://doi.org/10.1109/iatmsi64286.2025.10985009',
      },
    ],
    wagons: [
      {
        id: 'research',
        name: 'IIT Roorkee',
        cargo: 'bearing',
        carries: 'A bearing with one bad ball',
        text: 'Bearing fault detection, published by IEEE in 2025.',
        project: 'research',
      },
    ],
  },
  {
    id: 'prodios-labs',
    place: 'Prodios Labs',
    city: { name: 'Dehradun', hindi: 'देहरादून' },
    role: 'Software Engineer',
    start: '2025-01',
    end: '2026-11',
    paper: 'bg-paper-sky',
    ballast: 0x5fa8e6,
    summary:
      'I worked on seven systems here, most of them for government departments. Each one is a wagon. The wagons are in no special order.',
    points: [],
    wagons: [
      {
        id: 'ask-monal',
        name: 'Ask Monal',
        cargo: 'head',
        carries: 'A head that reads before it replies',
        text: 'An AI assistant that looks things up before it answers. I built it with RAG, semantic search and tool calling. Queries are resolved 30 to 40% faster.',
        project: 'ai-assistant',
      },
      {
        id: 'apuni-sarkar',
        name: 'Apuni Sarkar',
        cargo: 'doors',
        carries: 'Doors, one for each service',
        text: 'Backend services in TypeScript, NestJS and MongoDB for a public services portal. It has more than 1,000 services and over 1 crore users.',
        project: 'apuni-sarkar',
      },
      {
        id: 'e-office',
        name: 'E-Office',
        cargo: 'files',
        carries: 'Office files',
        text: 'Analytics dashboards and the APIs behind them, for 4+ government departments. Reporting became 20 to 30% more efficient.',
      },
      {
        id: 'mission-kiwi',
        name: 'Mission Kiwi',
        cargo: 'coins',
        carries: 'Kiwis and a digital rupee',
        text: 'Payment APIs for a digital rupee (CBDC) programme. It supports subsidy payments worth over ₹800 crore.',
        project: 'apuni-sarkar',
      },
      {
        id: 'nhm-training',
        name: 'NHM Training',
        cargo: 'sundial',
        carries: 'A sundial that counts hours',
        text: 'A training system with more than 50,000 training hours. I built automatic checks for the records and role-based access.',
        project: 'nhm',
      },
      {
        id: 'chat-forge',
        name: 'Chat Forge',
        cargo: 'tree',
        carries: 'A tree of birds that answer',
        text: 'A tool that turns a website into a support chat. It reads the pages and answers visitors from them. I worked on it here.',
        project: 'chat-forge',
      },
      {
        id: 'kumbh-2027',
        name: 'Kumbh 2027',
        cargo: 'tents',
        carries: 'Tents for the Kumbh',
        text: 'The website and staff tools for the 2027 Kumbh in Haridwar. I worked on them here.',
        project: 'kumbh-2027',
      },
    ],
  },
  {
    id: 'taxida',
    place: 'Taxida',
    role: 'Lead Product Engineer',
    start: '2026-12',
    paper: 'bg-paper-mint',
    ballast: 0x2fae8f,
    summary:
      'Booking alerts take about 3 seconds instead of 5 minutes. They retry, and arrive exactly once.',
    points: [
      'Fare and extra-charge rules for MakeMyTrip, Savaari and Mojobox trips, and automatic vehicle checks.',
      'Leading the operator app from Kotlin to React Native (Expo).',
    ],
    wagons: [
      {
        id: 'taxi',
        name: 'Taxida',
        cargo: 'taxi',
        carries: 'A taxi',
        text: 'Booking alerts, fare rules and the operator app.',
        project: 'taxida',
      },
    ],
  },
]
