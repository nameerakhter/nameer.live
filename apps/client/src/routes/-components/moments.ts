export type Beat = {
  line: string
  place: 'low' | 'high'
  side: 'left' | 'right'
  readout?: { name: 'people' | 'hours'; value: string }
}

export const MOMENTS: Record<string, readonly Beat[]> = {
  'apuni-sarkar': [
    {
      line: 'One lamp for every thousand people.',
      place: 'high',
      side: 'right',
    },
    {
      line: 'people use these services. There are 10,000 lamps here, one for each thousand.',
      place: 'low',
      side: 'left',
      readout: { name: 'people', value: '1,00,00,000+' },
    },
  ],
  'chat-forge': [
    {
      line: 'It reads a whole site, page by page.',
      place: 'low',
      side: 'left',
    },
    {
      line: 'Then it answers only from the pages it kept.',
      place: 'low',
      side: 'left',
    },
  ],
  'ai-assistant': [
    {
      line: 'Ask a question. The nearest answers light up.',
      place: 'low',
      side: 'right',
    },
  ],
  'kumbh-2027': [
    {
      line: 'Everyone arrives at once.',
      place: 'high',
      side: 'left',
    },
  ],
  nhm: [
    {
      line: 'hours of training, tracked and validated. One day of sun crosses the well as you scroll.',
      place: 'low',
      side: 'left',
      readout: { name: 'hours', value: '50,000+' },
    },
  ],
  'stray-reporter': [
    {
      line: 'Someone reports a stray dog on the steps.',
      place: 'high',
      side: 'left',
    },
    {
      line: 'A rescue team is already on the way.',
      place: 'low',
      side: 'left',
    },
  ],
  research: [
    {
      line: 'Nine balls turn in a bearing. One is failing.',
      place: 'low',
      side: 'left',
    },
    {
      line: 'The vibration shows which.',
      place: 'low',
      side: 'left',
    },
  ],
}
