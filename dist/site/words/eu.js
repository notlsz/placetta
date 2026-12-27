// Every other country of the European Union, in English until it has words of its own.
import gb from './gb.js';
export default { ...gb,
  title: 'Meg, for your paperwork', desc: 'An AI who does the paperwork on your own computer. Ten jobs free, no card.',
  one: { h: 'The official letter you have not opened yet.', p: 'She reads it, tells you in one sentence what they want and by when, and does the boring part.', ask: 'Help me with my tax return', say: 'You need six things and five are already in your inbox. Only the statement for your mortgage is missing. Shall I ask the bank for it?', yes: 'Ask them', no: 'I\'ll find it' },
  two: { ...gb.two, rows: [['Gym, last visit in May', '€29.90'], ['Film channel', '€8.99'], ['Cloud storage, twice', '€2.99']], sum: '€503 a year' },
  three: { ...gb.three, slots: [['Thu 14 Jan, 19:00', 'Ana, Piotr, Freja, Milan, Eva'], ['Sat 16 Jan, 19:30', 'Ana, Freja, Eva'], ['Wed 20 Jan, 19:00', 'Piotr, Milan']] },
  first: { ...gb.first, title: 'Send this to the landlord?', line: 'About the leak, two photos attached' },
  film: { h: 'Here she is playing Doom.', p: 'The demons are your paperwork. She sees only the picture, same as you, and settles 91 papers without a single bite. Real gameplay, the best run of each room.' },
  price: { h: 'A subscription that cancels itself.', p: 'If you don\'t use her for a month, she stops charging you. By herself. No phone call, and nobody trying to talk you out of it.', per: 'a month', year: 'or {price} a year', tax: 'VAT included. Leave whenever you like, in the app, in two presses. Change your mind within 14 days and you get it all back.' },
};
