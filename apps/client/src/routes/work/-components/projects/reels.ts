import { CONTACT, type WorkLink } from '../../../-components/portfolio-data'

export type Rect = readonly [x: number, y: number, w: number, h: number]

export type Frame = {
  src: string
  width: number
  height: number
  caption: string
  at?: Rect
  close?: Rect
  ring?: Rect
}

export type Live = {
  url: string
  host: string
  note?: string
  picturesFirst?: boolean
  saves?: boolean
}

export type Reel = {
  id: string
  what: string
  part: string
  result?: string
  links?: readonly WorkLink[]
  paper: string
  frames: readonly [Frame, ...Frame[]]
  live?: Live
  replay?: boolean
}

const PHONES: readonly Rect[] = [
  [0.045, 0.05, 0.27, 0.9],
  [0.35, 0.05, 0.285, 0.9],
  [0.67, 0.05, 0.285, 0.9],
]

export const REELS: readonly Reel[] = [
  {
    id: 'taxida',
    paper: '#b9ead2',
    what: 'A taxi booking service. Passengers compare prices on the public site, and taxi operators run the trips.',
    part: 'I built booking alerts with Web Push and Firebase Cloud Messaging. Each alert arrives exactly once, with retries. I also built fare and extra-charge rules for MakeMyTrip, Savaari and Mojobox trips, and automatic vehicle registration checks. I lead the operator app’s move from Kotlin to React Native.',
    result: 'Booking alerts went from 5 minutes to about 3 seconds.',
    live: {
      url: 'https://taxida.in/',
      host: 'taxida.in',
      note: 'This is the passenger site. My work runs behind it, in the tools for operators.',
    },
    frames: [
      {
        src: '/work/shows/taxida-site.webp',
        width: 1600,
        height: 686,
        at: [0.05, 0, 0.86, 1],
        close: [0.05, 0.05, 0.52, 0.8],
        caption:
          'The passenger site. The alerts, billing and app I work on sit behind it, for operators.',
      },
      {
        src: '/work/shows/taxida-time.webp',
        width: 1600,
        height: 900,
        caption: 'The change in alert time, drawn to scale.',
      },
    ],
  },
  {
    id: 'apuni-sarkar',
    paper: '#fff3d6',
    what: 'The Uttarakhand government portal where people apply for public services.',
    part: 'I built backend services for it in TypeScript, NestJS and MongoDB. I also built payment APIs for a digital rupee (CBDC) subsidy programme with payments worth over ₹800 crore.',
    result: 'Over 1 crore people use it, for more than 1,000 services.',
    replay: true,
    frames: [
      {
        src: '/work/apuni-sarkar/01-public-portal.webp',
        width: 1906,
        height: 875,
        at: [0.05, 0.04, 0.74, 0.96],
        close: [0.08, 0.2, 0.36, 0.52],
        ring: [0.09, 0.55, 0.48, 0.09],
        caption: 'A citizen opens the portal and searches for a service.',
      },
      {
        src: '/work/apuni-sarkar/02-departments-grid.webp',
        width: 1625,
        height: 841,
        at: [0.1, 0, 0.8, 0.92],
        close: [0.11, 0.12, 0.42, 0.62],
        caption: 'Or they look for it by department.',
      },
      {
        src: '/work/apuni-sarkar/03-applications-dashboard.webp',
        width: 1907,
        height: 875,
        at: [0.29, 0.02, 0.57, 0.74],
        close: [0.61, 0.23, 0.24, 0.38],
        ring: [0.615, 0.235, 0.225, 0.36],
        caption:
          'The dashboard counts applications by what has happened to them.',
      },
      {
        src: '/work/shows/apuni-stats.webp',
        width: 1061,
        height: 480,
        at: [0.17, 0.1, 0.83, 0.9],
        close: [0.18, 0.2, 0.4, 0.68],
        caption: 'Officers see how many applications came from each district.',
      },
    ],
  },
  {
    id: 'chat-forge',
    paper: '#ffc4c6',
    what: 'A tool that turns a website into a support chat. You give it the address, it reads the pages, and it answers visitors from them.',
    part: 'I worked on it at Prodios Labs.',
    live: {
      url: 'https://chatforge.prodioslabs.in/',
      host: 'chatforge.prodioslabs.in',
    },
    frames: [
      {
        src: '/work/shows/forge-home.webp',
        width: 1600,
        height: 900,
        at: [0.04, 0.03, 0.916, 0.97],
        close: [0.06, 0.27, 0.38, 0.55],
        caption: 'The home page, with a sample shop and its chat agent.',
      },
      {
        src: '/work/chat-forge/04-website-sources.webp',
        width: 3814,
        height: 1780,
        at: [0, 0, 0.78, 1],
        close: [0.15, 0, 0.5, 0.6],
        caption: 'You choose which pages of the website the agent reads.',
      },
      {
        src: '/work/chat-forge/03-agents-dashboard.webp',
        width: 3834,
        height: 1582,
        at: [0, 0, 0.7, 1],
        close: [0.15, 0.05, 0.5, 0.6],
        caption: 'Each website gets its own agent.',
      },
      {
        src: '/work/chat-forge/05-actions.webp',
        width: 3840,
        height: 1752,
        at: [0, 0, 0.77, 1],
        close: [0.15, 0.05, 0.5, 0.6],
        caption: 'Actions let an agent do more than answer.',
      },
    ],
  },
  {
    id: 'ai-assistant',
    paper: '#ffe39a',
    what: 'Ask Monal, a chat assistant that looks things up before it replies. It answers exam questions on the PGETA site and service questions on Apuni Sarkar.',
    part: 'I built it: search by meaning over the source documents (RAG), and tool calls when a question needs them.',
    result: 'Questions are resolved 30 to 40% faster.',
    live: {
      url: 'https://www.pgeta.in/',
      host: 'pgeta.in',
      note: 'This site can take 20 seconds to load. The assistant is the round button at the bottom.',
    },
    frames: [
      {
        src: '/work/ai-assistant/01-pgeta-assistant.webp',
        width: 1902,
        height: 864,
        at: [0, 0.1, 0.687, 0.9],
        close: [0, 0.16, 0.36, 0.84],
        ring: [0.008, 0.2, 0.215, 0.7],
        caption: 'The assistant on the PGETA home page, with common questions.',
      },
      {
        src: '/work/ai-assistant/02-pgeta-chat.webp',
        width: 433,
        height: 707,
        close: [0, 0.25, 1, 0.6],
        caption: 'A question about who can sit the exam, and its answer.',
      },
      {
        src: '/work/ai-assistant/03-apuni-sarkar-chatbot.webp',
        width: 1904,
        height: 836,
        at: [0, 0.05, 0.72, 0.95],
        close: [0, 0.13, 0.3, 0.85],
        ring: [0.008, 0.15, 0.27, 0.83],
        caption: 'The same assistant on the Apuni Sarkar portal.',
      },
    ],
  },
  {
    id: 'kumbh-2027',
    paper: '#fff3d6',
    what: 'The website and staff tools for the 2027 Kumbh in Haridwar. Pilgrims can read what to expect, what to do and avoid, and where things are on a map.',
    part: 'I worked on it at Prodios Labs.',
    live: {
      url: 'https://kumbh.prodioslabs.in/',
      host: 'kumbh.prodioslabs.in',
      note: 'This is a staging copy. It opens with a test notice: close that to see the site.',
      picturesFirst: true,
    },
    frames: [
      {
        src: '/work/kumbh-2027/06-kumbh-map.webp',
        width: 1912,
        height: 876,
        at: [0.23, 0, 0.77, 1],
        close: [0.3, 0.15, 0.45, 0.8],
        ring: [0.822, 0.19, 0.165, 0.74],
        caption: 'The map holds 1,758 places, in layers you can switch.',
      },
      {
        src: '/work/kumbh-2027/04-explore-haridwar.webp',
        width: 1916,
        height: 852,
        at: [0.07, 0.07, 0.702, 0.93],
        close: [0.28, 0.06, 0.44, 0.9],
        caption: 'Places to visit around Haridwar.',
      },
      {
        src: '/work/kumbh-2027/05-dos-and-donts.webp',
        width: 1905,
        height: 855,
        at: [0.045, 0.19, 0.447, 0.62],
        caption: 'What pilgrims should do.',
      },
      {
        src: '/work/kumbh-2027/05-dos-and-donts.webp',
        width: 1905,
        height: 855,
        at: [0.51, 0.19, 0.447, 0.62],
        caption: 'And what they should avoid.',
      },
      {
        src: '/work/kumbh-2027/02-story-of-kumbh.webp',
        width: 1918,
        height: 809,
        at: [0.1, 0.08, 0.78, 0.9],
        close: [0.09, 0.12, 0.42, 0.62],
        caption: 'The story of the Kumbh.',
      },
      {
        src: '/work/kumbh-2027/03-tradition-timeline.webp',
        width: 1920,
        height: 828,
        at: [0.02, 0, 0.72, 1],
        close: [0.03, 0.15, 0.45, 0.75],
        caption: 'The tradition, told as a timeline.',
      },
    ],
  },
  {
    id: 'nhm',
    paper: '#b9dcf8',
    what: 'A training portal for the National Health Mission in Uttarakhand. Admins schedule sessions, and participants sign in to their own side.',
    part: 'I built automatic checks for the records, and access rules based on each person’s role.',
    result: 'It has recorded more than 50,000 training hours.',
    replay: true,
    frames: [
      {
        src: '/work/nhm/02-training-calendar.webp',
        width: 3826,
        height: 1718,
        at: [0, 0, 0.679, 0.9],
        close: [0.14, 0.1, 0.4, 0.62],
        caption: 'The calendar shows every training session in the month.',
      },
      {
        src: '/work/nhm/02-training-calendar.webp',
        width: 3826,
        height: 1718,
        at: [0.5, 0, 0.5, 0.66],
        close: [0.66, 0, 0.34, 0.5],
        ring: [0.892, 0.074, 0.106, 0.054],
        caption: 'An admin schedules a new session from here.',
      },
      {
        src: '/work/nhm/02-training-calendar.webp',
        width: 3826,
        height: 1718,
        at: [0, 0.08, 0.36, 0.62],
        close: [0, 0.14, 0.3, 0.6],
        ring: [0.008, 0.425, 0.12, 0.26],
        caption: 'The admin menu covers users, cadres and venues.',
      },
      {
        src: '/work/nhm/01-login.webp',
        width: 3828,
        height: 1732,
        at: [0.05, 0.1, 0.9, 0.86],
        close: [0.55, 0.22, 0.38, 0.56],
        ring: [0.575, 0.36, 0.335, 0.38],
        caption: 'Admins and participants have separate sign-in pages.',
      },
    ],
  },
  {
    id: 'stray-reporter',
    paper: '#ffd94d',
    what: 'A phone app for reporting a stray cow or dog that needs help. A rescue team accepts the report, and you can follow the rescue until it is closed.',
    part: 'A personal project. I built it full stack, with an Expo app and a Next.js website.',
    frames: [
      {
        src: '/work/shows/stray-report.webp',
        width: 1680,
        height: 1000,
        close: PHONES[0],
        caption: 'You take a photo, send the report, and follow the van.',
      },
      {
        src: '/work/shows/stray-report.webp',
        width: 1680,
        height: 1000,
        at: [0.33, 0.04, 0.33, 0.55],
        close: PHONES[1],
        caption: 'The report is sent and waits for a rescue team.',
      },
      {
        src: '/work/shows/stray-report.webp',
        width: 1680,
        height: 1000,
        at: [0.65, 0.42, 0.33, 0.55],
        close: PHONES[2],
        caption: 'The map shows how far away the team is.',
      },
      {
        src: '/work/shows/stray-team.webp',
        width: 1680,
        height: 1000,
        close: [0.15, 0.05, 0.27, 0.9],
        caption: 'The rescue team accepts reports here, and closes them.',
      },
    ],
  },
  {
    id: 'research',
    paper: '#ffbfa3',
    what: 'A way to find a damaged bearing from its vibration alone. The site lets you try it on 16 real recordings, or on your own file.',
    part: 'I compared more than 10 models as a research intern. IEEE published our paper in 2025. Accuracy reached 99.27% in the published tests. In 2026 I built the site. It reads the recordings, finds the frequencies and runs a new version of the network in your browser, in TypeScript.',
    result:
      'Adding PCA cut the model’s errors by at least half at every motor load.',
    links: [
      {
        label: 'Paper',
        href: 'https://doi.org/10.1109/iatmsi64286.2025.10985009',
      },
      {
        label: 'Code',
        href: 'https://github.com/nameerakhter/Vibration_signal_analysis',
      },
    ],
    live: {
      url: 'https://vsa.nameer.live/',
      host: 'vsa.nameer.live',
      note: 'Try the signal explorer and the model from its menu. A file you open there stays on your computer.',
      saves: true,
    },
    frames: [
      {
        src: '/work/shows/vsa-study.webp',
        width: 2400,
        height: 1429,
        close: [0.45, 0.07, 0.53, 0.63],
        caption: 'A pit in the outer ring makes a knock that repeats.',
      },
      {
        src: '/work/shows/vsa-explorer.webp',
        width: 2400,
        height: 1429,
        close: [0.01, 0.26, 0.5, 0.56],
        ring: [0.735, 0.26, 0.255, 0.2],
        caption:
          'The explorer shows its frequencies. You can open your own file.',
      },
      {
        src: '/work/shows/vsa-model.webp',
        width: 2400,
        height: 1429,
        close: [0.3, 0.39, 0.5, 0.6],
        caption:
          'The model names the fault. This is a 2026 rebuild, not the 2024 network.',
      },
      {
        src: '/work/shows/vsa-results.webp',
        width: 2400,
        height: 1429,
        close: [0.01, 0.1, 0.32, 0.46],
        caption:
          'The published results at each motor load, with and without PCA.',
      },
      {
        src: '/work/shows/vsa-phone.webp',
        width: 1680,
        height: 1006,
        close: [0.345, 0.02, 0.31, 0.96],
        caption: 'All three pages work on a phone.',
      },
    ],
  },
  {
    id: 'ml-explainer',
    paper: '#d9e8c0',
    what: 'A website that teaches machine learning from first ideas to neural networks, by letting you play with it.',
    part: 'A personal project. I built it with React and TypeScript.',
    live: { url: CONTACT.explainer, host: 'ml-explainer.nameer.live' },
    frames: [
      {
        src: '/work/shows/ml-home.webp',
        width: 1600,
        height: 900,
        at: [0.04, 0.04, 0.907, 0.96],
        close: [0.5, 0.42, 0.44, 0.58],
        caption: 'The first explorer: drag the ball and it rolls downhill.',
      },
      {
        src: '/work/shows/ml-linear.webp',
        width: 1600,
        height: 900,
        at: [0.04, 0, 0.92, 0.98],
        close: [0.24, 0.14, 0.44, 0.44],
        caption: 'Every lesson starts with one question.',
      },
      {
        src: '/work/shows/ml-svm.webp',
        width: 1600,
        height: 900,
        at: [0.22, 0.03, 0.68, 0.7],
        close: [0.56, 0.05, 0.3, 0.42],
        caption: 'Two methods side by side, so the difference is easy to see.',
      },
    ],
  },
]
