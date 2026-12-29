import { CONTACT } from '../../../-components/portfolio-data'

import { fold, post, study, type Mail } from './mail-parts'

const BEARING_SITE = 'https://vsa.nameer.live/'
const MODELS_SITE = 'https://ann.nameer.live/'
const EXPORTS_SITE = 'https://mjr-exports.nameer.live/'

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
        tall: ['08', '07'].map((n) => post(`stray-${n}`)),
        note: 'The team accepts the report and drives there. Then it closes the case.',
      },
    ],
  },
  {
    ...study('research'),
    form: 'Book post',
    from: 'IIT Roorkee, January to August 2024',
    result: 'IEEE paper: PCA cut errors by at least half at every motor load.',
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
        note: 'A bearing with a damaged outer ring. The small red circle marks the damage.',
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
        note: 'The front page has a ball to drag. Let go and it rolls.',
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
  {
    id: 'nineteen-models',
    title: 'One signal, nineteen answers',
    form: 'Sample packet',
    from: 'Research, from eight notebooks of 2024',
    result: 'Nineteen bearing models, compared on the same three tests.',
    inside: 'live',
    site: MODELS_SITE,
    links: [
      { label: 'Live site', href: MODELS_SITE },
      { label: 'GitHub', href: 'https://github.com/nameerakhter/Ann_cwru' },
    ],
    what: 'Nineteen models listen for a damaged bearing in the same recordings. Their saved answers are woven into a 3D cloth: each vertical thread is a short piece of vibration, each row is a model. The Bearing Fault Detection letter holds the published method. This one compares many models under one protocol.',
    did: 'I built the models in eight notebooks in 2024. For this site I trained all nineteen again with the same settings, three runs each, and gave them the same three tests. The code and every saved answer are public.',
    figure: '91% or 58%',
    changed:
      'The test decides the score. The average is 91% on later parts of the same recordings, naming one of twelve conditions. It is 58% on new faulty bearings, naming one of four kinds.',
    tools:
      'Python, PyTorch, scikit-learn, XGBoost, React, TypeScript, TanStack Router, Tailwind CSS, WebGL',
    paper: '#cdb9f5',
    wide: fold('x', 'letter', 3, 'half', 2),
    tall: fold('x', 'half', 2, 'roll', 4),
    frames: [
      {
        label: 'The cloth',
        images: [post('ann-cloth')],
        tall: [post('ann-cloth-tall')],
        note: 'A right answer matches its thread. A wrong one shows in another colour.',
      },
      {
        label: 'One thread',
        images: [post('ann-thread')],
        tall: [post('ann-thread-tall')],
        note: 'Pull a thread to read what each model answered. Here 4 of 19 are right.',
      },
      {
        label: 'Noise',
        images: [post('ann-noise')],
        tall: [post('ann-noise-tall')],
        note: 'The same threads with noise added. Some models fail much sooner.',
      },
      {
        label: 'Results',
        images: [post('ann-results')],
        tall: [post('ann-results-tall')],
        note: 'White dots: later in the same recordings. Green diamonds: a new bearing.',
      },
    ],
  },
  {
    id: 'mjr-exports',
    title: 'MJR Exports',
    form: 'Customs form',
    from: 'Website for an exporter in Roorkee',
    result: 'A 3D helmet and 851 products to order from.',
    inside: 'live',
    site: EXPORTS_SITE,
    savesFiles: true,
    links: [{ label: 'Live site', href: EXPORTS_SITE }],
    what: 'The website of MJR Exports, which has exported handmade armour, brass and nautical goods from Roorkee since 1998. Buyers order in bulk, so there is no checkout. They make a list from 851 products in 9 collections and send it on WhatsApp.',
    did: 'I built the website: a helmet you can turn in 3D, a catalogue with search and filters, the enquiry list, and a custom order form that writes the WhatsApp message.',
    tools: 'React, TanStack Router, Vite, Tailwind CSS, 3D',
    paper: '#a9d47f',
    wide: fold('x', 'zigzag', 3, 'letter', 3),
    tall: fold('y', 'letter', 3, 'half', 2),
    frames: [
      {
        label: 'The 3D helmet',
        images: [post('mjr-home')],
        tall: [post('mjr-home-tall')],
        note: 'Pick an object, a metal and a plume colour.',
      },
      {
        label: 'Collections',
        images: [post('mjr-collections')],
        tall: [post('mjr-collections-tall')],
        note: 'Search the medieval armour. Each card gives the code and the smallest order.',
      },
      {
        label: 'One product',
        images: [post('mjr-product')],
        tall: [post('mjr-product-tall')],
        note: 'Choose how many, then add the helmet to the enquiry list.',
      },
      {
        label: 'Custom orders',
        images: [post('mjr-custom')],
        tall: [post('mjr-custom-tall')],
        note: 'The answers become a WhatsApp message to the workshop.',
      },
    ],
  },
]
