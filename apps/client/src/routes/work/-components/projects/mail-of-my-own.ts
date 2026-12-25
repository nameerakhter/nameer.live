import { CONTACT } from '../../../-components/portfolio-data'

import { fold, post, study, type Mail } from './mail-parts'

const BEARING_SITE = 'https://vsa.nameer.live/'

export const MAIL_OF_MY_OWN: readonly Mail[] = [
  {
    ...study('stray-reporter'),
    links: [],
    form: 'Inland letter',
    from: 'Personal project',
    result: 'One photo calls a rescue team to a stray animal.',
    inside: 'pictures',
    what: 'A phone app for reporting a stray cow or dog that needs help. You take a photo, a rescue team accepts the report, and you can follow it until it is closed. The site is offline now, so these are pictures.',
    did: 'I built it full stack: the app in React Native and Expo, and the web side with Next.js, MongoDB, Prisma and Redis.',
    paper: '#8fc7f0',
    wide: fold('x', 'half', 2, 'letter', 3),
    tall: fold('x', 'flat', 1, 'zigzag', 6),
    frames: [
      {
        label: 'Reporting an animal',
        images: ['02', '04', '05', '06'].map((n) => post(`stray-${n}`)),
        tall: ['05', '06'].map((n) => post(`stray-${n}`)),
        note: 'Open the app, take a photo, send the report.',
      },
      {
        label: 'The rescue',
        images: ['07', '08', '09'].map((n) => post(`stray-${n}`)),
        tall: ['07', '08'].map((n) => post(`stray-${n}`)),
        note: 'The team accepts, drives there, and closes the case.',
      },
    ],
  },
  {
    ...study('research'),
    links: [{ label: 'Site', href: BEARING_SITE }, ...study('research').links],
    form: 'Book post',
    from: 'IIT Roorkee, January to August 2024',
    result:
      "Adding PCA cut the model's errors by at least half at every motor load.",
    inside: 'live',
    site: BEARING_SITE,
    savesFiles: true,
    what: 'A way to find a damaged bearing in a machine from its vibration alone. IEEE published the paper in 2025. This site goes with it: play with real recordings, or open your own file, which stays on your computer.',
    did: 'I compared more than 10 models. In the paper we use a neural network (1D CNN) to read the signal, PCA to shrink it and an SVM to name the fault. I built the site too. Its model is a new version from 2026, so its numbers are not the ones in the paper.',
    changed:
      "Adding PCA cut the model's errors by at least half at every motor load. Accuracy reached 99.27% in the published tests.",
    tools:
      '1D CNN, PCA, SVM, Python, React, TypeScript, TanStack Router, Tailwind CSS',
    paper: '#ffbfa3',
    wide: fold('x', 'roll', 4, 'flat', 1),
    tall: fold('y', 'half', 2, 'letter', 3),
    frames: [
      {
        label: 'The study',
        images: [post('vsa-study')],
        tall: [post('vsa-study-tall')],
        note: 'A bearing with a damaged outer ring. The red circle marks the damage.',
      },
      {
        label: 'Signal explorer',
        images: [post('vsa-explorer')],
        tall: [post('vsa-explorer-tall')],
        note: 'One real recording. The tall lines show which part is damaged.',
      },
      {
        label: 'Model',
        images: [post('vsa-model')],
        tall: [post('vsa-model-tall')],
        note: 'The 2026 model reads a recording it was not trained on.',
      },
      {
        label: 'Results in the paper',
        images: [post('vsa-paper')],
        tall: [post('vsa-paper-tall')],
        note: 'Red is with PCA, white is without it, at four motor loads.',
      },
    ],
  },
  {
    id: 'ml-explainer',
    title: 'ML Explainer',
    form: 'Stamp booklet',
    from: 'Personal project',
    result: 'Machine learning you can drag.',
    inside: 'live',
    site: `${CONTACT.explainer}/`,
    links: [{ label: 'ML Explainer', href: CONTACT.explainer }],
    what: 'A free site that teaches machine learning to beginners, from first ideas to neural networks. You drag a line and watch the error change.',
    did: 'I built it with React 19, TypeScript, Vite, TanStack Router and Tailwind.',
    tools: 'React 19, TypeScript, Vite, TanStack Router, Tailwind',
    paper: '#ffd94d',
    wide: fold('x', 'zigzag', 4, 'zigzag', 4),
    tall: fold('x', 'half', 2, 'zigzag', 8),
    frames: [
      {
        label: 'The front page',
        images: [post('ml-home')],
        tall: [post('ml-home-tall')],
        note: 'The first thing you meet is a ball to drag.',
      },
      {
        label: 'Linear regression',
        images: [post('ml-lin')],
        tall: [post('ml-lin-tall')],
        note: 'Move the line. The dashes show how wrong it is.',
      },
      {
        label: 'Logistic regression',
        images: [post('ml-log')],
        tall: [post('ml-log-tall')],
        note: 'Two sliders bend the curve.',
      },
      {
        label: 'Support vector machines',
        images: [post('ml-svm')],
        tall: [post('ml-svm-tall')],
        note: 'Find the widest gap between two groups.',
      },
    ],
  },
]
