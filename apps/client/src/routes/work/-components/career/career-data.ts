import {
  CASE_STUDIES,
  CONTACT,
  type WorkLink,
} from '../../../-components/portfolio-data'

import { type Month, endOf, startOf } from './time'

export type PostId = 'taxida' | 'prodios' | 'roorkee' | 'plutos' | 'upes'

export type Post = {
  id: PostId
  title: string
  place: string
  town?: string
  start: Month
  end?: Month
  text?: string
  rock: string
}

export type FindId =
  | 'alerts'
  | 'fares'
  | 'operator-app'
  | 'apuni-sarkar'
  | 'ask-monal'
  | 'mission-kiwi'
  | 'nhm'
  | 'e-office'
  | 'chat-forge'
  | 'kumbh'
  | 'bearings'
  | 'virtual-lab'
  | 'payment-forms'
  | 'ml-explainer'
  | 'stray-reporter'

export type Find = {
  id: FindId
  post?: PostId
  title: string
  result: string
  text: string
  drawing: string
  tags?: readonly string[]
  project?: string
  links?: readonly WorkLink[]
  wall: string
}

export const POSTS: readonly Post[] = [
  {
    id: 'taxida',
    title: 'Lead Product Engineer',
    place: 'Taxida',
    start: '2026-12',
    rock: '#b9ead2',
  },
  {
    id: 'prodios',
    title: 'Software Engineer',
    place: 'Prodios Labs',
    town: 'Dehradun',
    start: '2025-01',
    end: '2026-11',
    text: 'I worked on these seven things over 23 months. Their order here is not a date.',
    rock: '#ffe39a',
  },
  {
    id: 'roorkee',
    title: 'Research Intern',
    place: 'IIT Roorkee',
    start: '2024-01',
    end: '2024-08',
    text: 'For seven of these eight months I was also finishing my degree.',
    rock: '#ffbfa3',
  },
  {
    id: 'plutos',
    title: 'Front-End Web Developer Intern',
    place: 'PlutosOne',
    town: 'Noida',
    start: '2023-06',
    end: '2023-08',
    rock: '#ffc4c6',
  },
  {
    id: 'upes',
    title: 'B.Tech Computer Science (AIML)',
    place: 'UPES',
    town: 'Dehradun',
    start: '2020-11',
    end: '2024-07',
    text: 'CGPA 8.14. This blue layer is the degree. The two internships are pockets of other rock inside it, because I did them while I was a student.',
    rock: '#b9dcf8',
  },
]

export const FINDS: readonly Find[] = [
  {
    id: 'alerts',
    post: 'taxida',
    title: 'Booking alerts',
    result: 'From 5 minutes to about 3 seconds.',
    text: 'Taxi operators used to wait 5 minutes to hear about a booking. I send the alerts by Web Push and Firebase Cloud Messaging. Each one is delivered exactly once, with retries.',
    drawing: 'One pull of the rope, and every phone hears about the booking.',
    tags: ['Web Push', 'Firebase Cloud Messaging'],
    project: 'taxida',
    wall: '#7fd0ea',
  },
  {
    id: 'fares',
    post: 'taxida',
    title: 'Fare rules',
    result: 'MakeMyTrip, Savaari and Mojobox.',
    text: 'Fare and extra-charge rules for trips from these three partners. Vehicle registrations are checked automatically.',
    drawing:
      'Three partners drop their trips in. One set of rules prints the bill.',
    project: 'taxida',
    wall: '#7fd0ea',
  },
  {
    id: 'operator-app',
    post: 'taxida',
    title: 'Operator app',
    result: 'Moving from Kotlin to React Native.',
    text: 'I lead this move for the app that taxi operators use, with Expo.',
    drawing: 'The app is being lifted from its old base to a new one.',
    tags: ['React Native', 'Expo', 'TypeScript'],
    project: 'taxida',
    wall: '#7fd0ea',
  },
  {
    id: 'apuni-sarkar',
    post: 'prodios',
    title: 'Apuni Sarkar',
    result: 'Over 1 crore users, more than 1,000 services.',
    text: 'The Uttarakhand government portal where people apply for public services. I built backend services for it.',
    drawing: 'Each door is one government service.',
    tags: ['TypeScript', 'NestJS', 'MongoDB'],
    project: 'apuni-sarkar',
    wall: '#5a48a8',
  },
  {
    id: 'ask-monal',
    post: 'prodios',
    title: 'Ask Monal',
    result: 'Queries resolved 30 to 40% faster.',
    text: 'An AI assistant that looks things up before it replies. It searches by meaning, uses tools and answers from what it finds.',
    drawing:
      'The monal is a Himalayan pheasant. This one reads the page before it answers.',
    tags: ['RAG', 'Semantic search', 'Tool calling'],
    project: 'ai-assistant',
    wall: '#1f7c86',
  },
  {
    id: 'mission-kiwi',
    post: 'prodios',
    title: 'Mission Kiwi',
    result: 'Subsidy payments worth over ₹800 crore.',
    text: 'Payment APIs for a subsidy programme that pays in digital rupees (CBDC).',
    drawing: 'The press strikes each rupee and the belt carries it out.',
    tags: ['CBDC', 'Payment APIs'],
    project: 'apuni-sarkar',
    wall: '#a83f63',
  },
  {
    id: 'nhm',
    post: 'prodios',
    title: 'NHM training system',
    result: 'More than 50,000 training hours recorded.',
    text: 'A training portal for NHM in Uttarakhand. I built automatic checks for the records, and access rules based on each person’s role.',
    drawing: 'The great clock adds training hours to the counter below it.',
    tags: ['NestJS', 'Role-based access'],
    project: 'nhm',
    wall: '#2d6cb0',
  },
  {
    id: 'e-office',
    post: 'prodios',
    title: 'E-Office dashboard',
    result: 'Reporting 20 to 30% more efficient.',
    text: 'Analytics dashboards and the APIs behind them, for more than 4 government departments.',
    drawing: 'Each drawer is a department. The board reads all of them.',
    tags: ['Analytics', 'APIs'],
    wall: '#1f7c86',
  },
  {
    id: 'chat-forge',
    post: 'prodios',
    title: 'Chat Forge',
    result: 'Turns a website into a support chat.',
    text: 'You give it the address of a website. It reads the pages and answers visitors from them. I worked on it at Prodios Labs.',
    drawing: 'Web pages go on the anvil. Answers come off it.',
    tags: ['RAG', 'Agents', 'LLM'],
    project: 'chat-forge',
    wall: '#5a48a8',
  },
  {
    id: 'kumbh',
    post: 'prodios',
    title: 'Kumbh 2027',
    result: 'Website and staff tools for the pilgrimage.',
    text: 'Pilgrims can read what to expect in Haridwar, what to do and avoid, and where things are on a map. I worked on it at Prodios Labs.',
    drawing: 'A floating bridge leads pilgrims to the tent city.',
    tags: ['NestJS'],
    project: 'kumbh-2027',
    wall: '#e0713f',
  },
  {
    id: 'bearings',
    post: 'roorkee',
    title: 'Bearing fault detection',
    result:
      'Adding PCA cut the model’s errors by at least half at every motor load.',
    text: 'A way to find a damaged bearing from its vibration. Accuracy reached 99.27% in the published tests. IEEE published our paper in 2025. In 2026 I rebuilt the site: explore real recordings and run a new version of the model in the browser.',
    drawing: 'The red ball is cracked. The pen jumps each time it passes.',
    tags: ['1D CNN', 'PCA', 'SVM'],
    project: 'research',
    links: [
      { label: 'Open the live site', href: 'https://vsa.nameer.live/' },
      {
        label: 'Paper',
        href: 'https://doi.org/10.1109/iatmsi64286.2025.10985009',
      },
      {
        label: 'Code',
        href: 'https://github.com/nameerakhter/Vibration_signal_analysis',
      },
    ],
    wall: '#1f7c86',
  },
  {
    id: 'virtual-lab',
    post: 'roorkee',
    title: 'Virtual laboratory',
    result: 'A laboratory simulator.',
    text: 'During the same internship I also worked on a virtual laboratory simulator.',
    drawing: 'The experiment runs on the screen. The bench stays empty.',
    wall: '#5a48a8',
  },
  {
    id: 'payment-forms',
    post: 'plutos',
    title: 'Payment forms',
    result: 'React pages that fit any screen.',
    text: 'I built responsive interfaces in React, and secure payment forms.',
    drawing: 'The frame stretches from phone to desktop. The lock stays shut.',
    tags: ['React'],
    wall: '#a83f63',
  },
  {
    id: 'ml-explainer',
    title: 'ML Explainer',
    result: 'From first ideas to neural networks.',
    text: 'A site that teaches machine learning to total beginners, with short lessons, live models to play with and quick checks.',
    drawing: 'Turn the wheel and the line looks for its best fit.',
    tags: ['React 19', 'TypeScript', 'Vite', 'TanStack Router', 'Tailwind'],
    project: 'ml-explainer',
    links: [{ label: 'Open ML Explainer', href: CONTACT.explainer }],
    wall: '#2d6cb0',
  },
  {
    id: 'stray-reporter',
    title: 'Stray Reporter',
    result: 'Report a stray animal that needs help.',
    text: 'A phone app for a stray cow or dog that needs help. You take a photo, a rescue team accepts the report, and you can follow the rescue until it is closed.',
    drawing: 'A dog waits out of the rain while a photo calls for help.',
    tags: ['React Native', 'Expo', 'Next.js', 'MongoDB'],
    project: 'stray-reporter',
    links: [],
    wall: '#5a48a8',
  },
]

export const START = startOf(POSTS[POSTS.length - 1].start)

export const endOfPost = (post: Post, now: number) =>
  post.end ? endOf(post.end) : now

export const findsOf = (post: PostId) =>
  FINDS.filter((find) => find.post === post)

export const findById = (id: string | undefined) =>
  FINDS.find((find) => find.id === id)

export const postById = (id: PostId | undefined) =>
  POSTS.find((post) => post.id === id)

export const linksOf = (find: Find) =>
  find.links ??
  CASE_STUDIES.find((study) => study.id === find.project)?.links ??
  []

export const postsAt = (moment: number, now: number) =>
  POSTS.filter(
    (post) =>
      startOf(post.start) <= moment && moment <= endOfPost(post, now) - 0.001,
  )
