export const SEQUENCES = {
  collatz: {
    name: 'Collatz',
    rule: 'Even: halve it. Odd: multiply by 3 and add 1. Repeat.',
    app: 'Collatz',
    url: 'https://collatz.sequentyol.com/?n=',
  },
  aliquot: {
    name: 'Aliquot',
    rule: 'Add up all its divisors except the number itself. Repeat.',
    app: 'Alyqon',
    url: 'https://alyqon.sequentyol.com/?n=',
  },
} as const;
