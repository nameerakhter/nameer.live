import { CASE_STUDIES } from '../../../-components/portfolio-data'

export type Share = 'built' | 'prepared' | 'other'

export type Layer = {
  name: string
  text: string
  share?: Share
  aside?: true
}

export type ReplayStep = {
  image: string
  text: string
  press?: readonly [x: number, y: number, width: number, height: number]
}

export type Product = {
  id: string
  title: string
  role: string
  summary: string
  result?: { figure: string; text: string }
  line: string
  paper: string
  reply?: string
  whole?: string
  layers: readonly Layer[]
  live?: { label: string; href: string; warning?: string }
  replay: { kind: 'replay' | 'pictures'; steps: readonly ReplayStep[] }
  links: readonly { label: string; href: string }[]
  tags: readonly string[]
}

export const SHARES: Record<Share, string> = {
  built: 'I built this',
  prepared: 'I prepared this',
  other: 'Around my work',
}

type Extra = Omit<Product, 'title' | 'role' | 'summary' | 'links' | 'tags'> &
  Partial<Pick<Product, 'summary' | 'links' | 'tags'>>

const EXTRAS: readonly Extra[] = [
  {
    id: 'taxida',
    result: {
      figure: 'About 3 seconds',
      text: 'for a booking to reach a taxi operator. It used to take 5 minutes.',
    },
    line: 'Booking alerts in about 3 seconds, down from 5 minutes.',
    paper: '#b9ead2',
    live: { label: 'Taxida', href: 'https://taxida.in/' },
    layers: [
      {
        name: 'The booking site',
        text: 'A customer books a trip. The runner takes it from here.',
        share: 'other',
      },
      {
        name: 'Booking alerts',
        text: 'Each alert goes out by Web Push and by Firebase Cloud Messaging. A failed send is tried again. The booking still arrives exactly once.',
        share: 'built',
      },
      {
        name: 'The operator',
        text: 'The bell rings on the web and on Android. I lead the app’s move from Kotlin to React Native with Expo.',
        share: 'built',
      },
      {
        name: 'Fares and checks',
        text: 'Fare and extra-charge rules for MakeMyTrip, Savaari and Mojobox trips. The vehicle’s registration is checked before a driver is sent.',
        share: 'built',
      },
    ],
    replay: {
      kind: 'pictures',
      steps: [
        {
          image: '/taken-apart/taxida-home.webp',
          text: 'The booking form on the front page. A trip starts here.',
        },
        {
          image: '/taken-apart/taxida-outstation.webp',
          text: 'Trips from one city to another have their own page.',
        },
        {
          image: '/taken-apart/taxida-operator.webp',
          text: 'Taxi operators ask to join on this page.',
        },
      ],
    },
  },
  {
    id: 'apuni-sarkar',
    result: {
      figure: 'Over 1 crore people',
      text: 'use this portal. It offers more than 1,000 government services.',
    },
    line: 'Services behind a state portal used by over 1 crore people.',
    paper: '#ffe9b8',
    layers: [
      {
        name: 'The citizen portal',
        text: 'A person looks for one service among more than 1,000 and applies.',
        share: 'other',
      },
      {
        name: 'Backend services',
        text: 'Each door is a service. The coloured ones stand for the services I built in TypeScript and NestJS.',
        share: 'built',
      },
      {
        name: 'The records',
        text: 'Applications are kept in MongoDB. Redis runs next to it.',
        share: 'other',
      },
      {
        name: 'Digital rupee payments',
        text: 'A separate job, so the runner does not come here. I built payment APIs for a CBDC subsidy programme that supports payments worth over ₹800 crore.',
        share: 'built',
        aside: true,
      },
    ],
    replay: {
      kind: 'replay',
      steps: [
        {
          image: '/work/apuni-sarkar/01-public-portal.webp',
          text: 'The front page of the portal. Press Explore Services.',
          press: [0.205, 0.665, 0.118, 0.066],
        },
        {
          image: '/work/apuni-sarkar/02-departments-grid.webp',
          text: 'Services are grouped by department. Press Revenue Department.',
          press: [0.115, 0.165, 0.142, 0.29],
        },
        {
          image: '/work/apuni-sarkar/03-applications-dashboard.webp',
          text: 'After signing in, a user sees every application and its state. This is a demo account.',
        },
        {
          image: '/taken-apart/apuni-stats.webp',
          text: 'Officers see how many applications came from each district.',
        },
      ],
    },
  },
  {
    id: 'chat-forge',
    whole: 'I worked on this product',
    line: 'Turns any website into a support chat.',
    paper: '#ffc4c6',
    reply: 'The reply goes back up to the visitor.',
    live: { label: 'Chat Forge', href: 'https://chatforge.prodioslabs.in/' },
    layers: [
      {
        name: 'The address goes in',
        text: 'You give it a website. A visitor later asks that website a question.',
      },
      {
        name: 'Reading the pages',
        text: 'It finds the pages of the site. You choose the ones it should learn from.',
      },
      {
        name: 'Finding the right page',
        text: 'For each question it looks up the pages that fit. This is the retrieval part of RAG.',
      },
      {
        name: 'The agent answers',
        text: 'A language model, drawn in pencil, writes the reply from those pages. The birds are the replies. The agent can also take a visitor’s contact details.',
      },
    ],
    replay: {
      kind: 'replay',
      steps: [
        {
          image: '/work/chat-forge/03-agents-dashboard.webp',
          text: 'Two agents, each trained on one website. Press Haridwar Kumbh.',
          press: [0.143, 0.215, 0.21, 0.29],
        },
        {
          image: '/work/chat-forge/04-website-sources.webp',
          text: 'It found 20 pages on that site and is reading them. Press Actions.',
          press: [0.012, 0.365, 0.12, 0.032],
        },
        {
          image: '/work/chat-forge/05-actions.webp',
          text: 'What an agent may do in a chat. Lead capture asks a visitor for contact details.',
        },
      ],
    },
  },
  {
    id: 'ai-assistant',
    result: {
      figure: '30 to 40% faster',
      text: 'at resolving a query, on the PGETA exam site and Apuni Sarkar.',
    },
    line: 'Looks things up before it replies. Queries resolved 30 to 40% faster.',
    paper: '#ffe39a',
    reply: 'The answer goes back up to the chat window.',
    live: { label: 'PGETA', href: 'https://www.pgeta.in/' },
    layers: [
      {
        name: 'The question',
        text: '“What is the eligibility criteria?” A visitor asks it in the chat window.',
        share: 'built',
      },
      {
        name: 'Search by meaning',
        text: 'Every pin is a piece of text. Pins with a similar meaning stand close together. The question lands, and the nearest pins light up.',
        share: 'built',
      },
      {
        name: 'The model and its tools',
        text: 'The language model, in pencil, reads what was found and writes the reply. When it needs more, it can call a tool I gave it.',
        share: 'built',
      },
    ],
    replay: {
      kind: 'replay',
      steps: [
        {
          image: '/work/ai-assistant/01-pgeta-assistant.webp',
          text: 'The assistant sits on the exam site. Press the question about who is eligible.',
          press: [0.012, 0.632, 0.193, 0.072],
        },
        {
          image: '/work/ai-assistant/02-pgeta-chat.webp',
          text: 'It answers from the site’s own information.',
        },
        {
          image: '/work/ai-assistant/03-apuni-sarkar-chatbot.webp',
          text: 'The same assistant, at work on Apuni Sarkar.',
        },
      ],
    },
  },
  {
    id: 'kumbh-2027',
    whole: 'I worked on this product',
    line: 'Website and staff tools for the 2027 Kumbh in Haridwar.',
    paper: '#ffd2b8',
    reply: 'The place goes back up to the map.',
    live: {
      label: 'Kumbh 2027',
      href: 'https://kumbh.prodioslabs.in/',
      warning:
        'The live site opens with a pop-up called “Emergency Notice”. It is only a test. Close it to see the site.',
    },
    layers: [
      {
        name: 'The map',
        text: 'Pilgrims look for ashrams, medical stores, bus stands and more.',
      },
      {
        name: 'The service in the middle',
        text: 'One NestJS backend. Pilgrims come to it from one bank and staff from the other.',
      },
      {
        name: 'The places',
        text: 'What the map is made of: places along the river, each with a type and a position.',
      },
    ],
    replay: {
      kind: 'pictures',
      steps: [
        {
          image: '/work/kumbh-2027/06-kumbh-map.webp',
          text: 'The map, with every kind of place on its own layer.',
        },
        {
          image: '/work/kumbh-2027/05-dos-and-donts.webp',
          text: 'What pilgrims should do and avoid.',
        },
        {
          image: '/work/kumbh-2027/02-story-of-kumbh.webp',
          text: 'The story of the Kumbh.',
        },
        {
          image: '/work/kumbh-2027/04-explore-haridwar.webp',
          text: 'Places to visit in Haridwar.',
        },
      ],
    },
  },
  {
    id: 'nhm',
    result: {
      figure: 'More than 50,000 hours',
      text: 'of training recorded for NHM in Uttarakhand.',
    },
    line: 'More than 50,000 training hours, checked automatically.',
    paper: '#b9dcf8',
    layers: [
      {
        name: 'Sign in',
        text: 'Two doors: one for admins, one for people taking a training.',
        share: 'other',
      },
      {
        name: 'Who may do what',
        text: 'Access rules based on each person’s role. The gate opens only for the right key.',
        share: 'built',
      },
      {
        name: 'Automatic checks',
        text: 'Every record passes a check. A record that is wrong does not get through.',
        share: 'built',
      },
      {
        name: 'The hours',
        text: 'Checked hours are counted here: more than 50,000 so far.',
        share: 'other',
      },
    ],
    replay: {
      kind: 'replay',
      steps: [
        {
          image: '/work/nhm/01-login.webp',
          text: 'Two ways in. Press Sign In under Admin.',
          press: [0.592, 0.69, 0.141, 0.048],
        },
        {
          image: '/work/nhm/02-training-calendar.webp',
          text: 'An admin plans trainings on this calendar.',
        },
      ],
    },
  },
  {
    id: 'stray-reporter',
    line: 'One photo calls a rescue team to a stray animal.',
    paper: '#ffd94d',
    reply: 'The news goes back up to the phone.',
    links: [],
    layers: [
      {
        name: 'The phone app',
        text: 'Take a photo, check the address, send. Made with React Native and Expo.',
        share: 'built',
      },
      {
        name: 'The report',
        text: 'Prisma writes each report to MongoDB. Redis runs next to it. The web side is made with Next.js.',
        share: 'built',
      },
      {
        name: 'The rescue team',
        text: 'A team accepts the report and sets off. The person who sent it can follow them until the case is closed.',
        share: 'built',
      },
    ],
    replay: {
      kind: 'replay',
      steps: [
        {
          image: '/work/stray-reporter/02-get-started.webp',
          text: 'The first screen of the app. Press Get Started.',
          press: [0.1, 0.79, 0.79, 0.058],
        },
        {
          image: '/taken-apart/stray-home.webp',
          text: 'Press Report Animal.',
          press: [0.105, 0.2, 0.785, 0.285],
        },
        {
          image: '/work/stray-reporter/05-new-scan.webp',
          text: 'Take the photo. The address fills in below it. Press the camera.',
          press: [0.42, 0.87, 0.17, 0.068],
        },
        {
          image: '/work/stray-reporter/06-report-submitted.webp',
          text: 'The report is sent and waits for a team.',
        },
        {
          image: '/work/stray-reporter/08-team-dashboard.webp',
          text: 'The rescue team sees it here. Press Accept.',
          press: [0.52, 0.86, 0.32, 0.05],
        },
        {
          image: '/taken-apart/stray-tracking.webp',
          text: 'Now the sender can watch the team on the map. A name was taken out of this picture.',
        },
        {
          image: '/work/stray-reporter/09-update-status.webp',
          text: 'The team fills this in and closes the case.',
        },
      ],
    },
  },
  {
    id: 'research',
    summary:
      'A site about finding a damaged bearing from its vibration, made from our IEEE paper. Listen to the signal, see its frequencies and run the model in your browser. That model was made again in 2026.',
    result: {
      figure:
        'Adding PCA cut the model’s errors by at least half at every motor load.',
      text: 'Accuracy reached 99.27% in the published tests.',
    },
    line: 'Finds a damaged bearing by its vibration. IEEE paper, 2025.',
    paper: '#ffbfa3',
    reply: 'The name of the fault goes back up.',
    live: { label: 'Bearing study', href: 'https://vsa.nameer.live/' },
    links: [
      { label: 'Bearing study', href: 'https://vsa.nameer.live/' },
      {
        label: 'Paper',
        href: 'https://doi.org/10.1109/iatmsi64286.2025.10985009',
      },
      {
        label: 'Code',
        href: 'https://github.com/nameerakhter/Vibration_signal_analysis',
      },
    ],
    tags: ['1D CNN', 'PCA', 'SVM', 'TypeScript', 'React', 'Python'],
    layers: [
      {
        name: 'The site',
        text: 'Three pages: the study, a signal explorer and the model. There is no server. Every layer below runs in your browser.',
        share: 'built',
      },
      {
        name: 'The recording',
        text: 'Real recordings from Case Western Reserve University, cut into pieces of 1,024 samples. The site tests only on pieces kept out of training.',
        share: 'prepared',
      },
      {
        name: '1D CNN',
        text: 'Three rounds of filters, 32, then 64, then 128, find the shapes in the signal. Trained in Python, run in TypeScript.',
        share: 'built',
      },
      {
        name: 'PCA, then SVM',
        text: 'PCA turns 1,024 numbers into 50. SVMs draw a border between each pair of conditions. The condition with the most votes wins.',
        share: 'built',
      },
      {
        name: 'The signal explorer',
        text: 'A separate page, so the runner does not come here. It reads a recording, or your own MATLAB or CSV file, and shows its frequencies. Your file stays on your computer.',
        share: 'built',
        aside: true,
      },
    ],
    replay: {
      kind: 'pictures',
      steps: [
        {
          image: '/taken-apart/bearing-study.webp',
          text: 'The study. The red ring is the damaged part, and the line below is its real recording.',
        },
        {
          image: '/taken-apart/bearing-explorer.webp',
          text: 'The signal explorer. The tall lines repeat where the damage knocks.',
        },
        {
          image: '/taken-apart/bearing-model.webp',
          text: 'The model page shows what each layer of the network sees.',
        },
        {
          image: '/taken-apart/bearing-phone.webp',
          text: 'The study on a phone.',
        },
      ],
    },
  },
]

const EXPLAINER: Product = {
  id: 'ml-explainer',
  title: 'ML Explainer',
  role: 'Personal project',
  summary:
    'A site that teaches machine learning by letting you play with it. It goes from first ideas to neural networks.',
  result: {
    figure: 'Read, play, check',
    text: 'Every lesson has a model to drag, bend and break.',
  },
  line: 'Teaches machine learning with models you can drag.',
  paper: '#b9ead2',
  reply: 'The new line goes back up to the page.',
  live: { label: 'ML Explainer', href: 'https://ml-explainer.nameer.live/' },
  layers: [
    {
      name: 'The lesson',
      text: 'One idea at a time. Made with React 19, Tailwind and TanStack Router.',
      share: 'built',
    },
    {
      name: 'The explorer',
      text: 'Drag the ball and the curve tells you how wrong the model is.',
      share: 'built',
    },
    {
      name: 'The model',
      text: 'Small models written in TypeScript. They run in your browser, so there is no server below this layer.',
      share: 'built',
    },
  ],
  replay: {
    kind: 'pictures',
    steps: [
      {
        image: '/taken-apart/ml-home.webp',
        text: 'The front page. You can drag the ball straight away.',
      },
      {
        image: '/taken-apart/ml-descent.webp',
        text: 'A lesson on gradient descent, the way a model learns.',
      },
      {
        image: '/taken-apart/ml-attention.webp',
        text: 'A later lesson, on how a language model decides what to look at.',
      },
    ],
  },
  links: [
    { label: 'ML Explainer', href: 'https://ml-explainer.nameer.live/' },
    { label: 'GitHub', href: 'https://github.com/nameerakhter/ml-explainer' },
  ],
  tags: ['React 19', 'TypeScript', 'Vite', 'TanStack Router', 'Tailwind'],
}

export const PRODUCTS: readonly Product[] = [
  ...EXTRAS.flatMap((extra) =>
    CASE_STUDIES.filter((study) => study.id === extra.id).map((study) => ({
      ...extra,
      title: study.title,
      role: study.role,
      summary: extra.summary ?? study.scope,
      links: extra.links ?? study.links,
      tags: extra.tags ?? study.tags,
    })),
  ),
  EXPLAINER,
]

export const BENCH_PAPER = '#fff3d6'

export const productAnchor = (id: string) => `project-${id}`
