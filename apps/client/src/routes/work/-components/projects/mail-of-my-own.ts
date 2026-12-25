import { CONTACT } from '../../../-components/portfolio-data'

import { fold, post, study, work, type Mail } from './mail-parts'

export const MAIL_OF_MY_OWN: readonly Mail[] = [
  {
    ...study('stray-reporter'),
    links: [],
    form: 'Inland letter',
    from: 'Personal project',
    result: 'One photo calls a rescue team to a stray animal.',
    inside: 'pictures',
    what: 'A phone app for reporting a stray cow or dog that needs help. You take a photo and a rescue team accepts the report.',
    did: 'I built it full stack: the app in React Native and Expo, and the web side with Next.js, MongoDB, Prisma and Redis.',
    changed:
      'The person who reports can follow the rescue until it is closed. The site is offline now, so these are pictures.',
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
    form: 'Book post',
    from: 'IIT Roorkee, January to August 2024',
    result: '25% better at finding a damaged bearing. IEEE, 2025.',
    inside: 'pictures',
    what: 'A way to find a damaged bearing in a machine from its vibration alone.',
    did: 'I compared more than 10 models. The published method uses a neural network (1D CNN) to read the signal, PCA to shrink it and an SVM to name the fault.',
    figure: '25% better',
    changed:
      'Performance improved by this much. IEEE published the paper in 2025.',
    paper: '#ffbfa3',
    wide: fold('x', 'roll', 4, 'flat', 1),
    tall: fold('y', 'half', 2, 'letter', 3),
    frames: [
      {
        label: 'The method',
        images: [post('paper-method')],
        whole: true,
        note: 'Title and Figure 1, cut from the paper.',
      },
      {
        label: 'Before and after',
        images: [post('paper-tsne')],
        whole: true,
        note: 'Left: raw signals, mixed together. Right: after the network, each fault forms its own group.',
      },
      {
        label: 'Results',
        images: [post('paper-table')],
        whole: true,
        note: 'With PCA against without it, at four motor loads.',
      },
      {
        label: 'The signal tool',
        images: [work('research/07-segment-plot')],
        focus: '70% 0%',
        note: 'A small tool to look at the frequencies in one recording.',
      },
    ],
  },
  {
    id: 'ml-explainer',
    title: 'ML Explainer',
    form: 'Stamp booklet',
    from: 'Personal project',
    result: 'Learn machine learning by moving things about.',
    inside: 'live',
    site: `${CONTACT.explainer}/`,
    links: [{ label: 'ML Explainer', href: CONTACT.explainer }],
    what: 'A free site that teaches linear regression, logistic regression and SVMs to beginners. You drag a line and watch the error change.',
    did: 'I built it with React 19, TypeScript, Vite, TanStack Router and Tailwind.',
    figure: '11 explorers',
    changed:
      'Interactive ones, and 17 diagrams, in place of pages of formulas.',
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
