// Sample events from the Stitch designs. Images are illustrated covers that ship with the website
// (frontend/public/events), so they never depend on a remote link that can expire.
export const sampleEvents: {
  code: string;
  name: string;
  venue: string;
  category: string;
  daysAhead: number;
  utcTime: [number, number];
  price: number;
  capacity: number;
  /** Tickets pre-booked by the admin account, to show the sold-out state. */
  sold: number;
  description: string;
  imageUrl: string;
}[] = [
  {
    code: 'EVT-1042',
    name: 'Candlelight String Quartet: Autumn Suites',
    venue: 'St. Jude Conservatory, Portland',
    category: 'Music & Live Arts',
    daysAhead: 12,
    utcTime: [3, 30],
    price: 48,
    capacity: 18,
    sold: 0,
    description: 'Set inside the cedar-lined acoustics of St. Jude Conservatory, the Cascadia String Quartet performs an intimate 75-minute program of Debussy, Caroline Shaw, and Vivaldi illuminated solely by beeswax candlelight.\n\nDoors open 30 minutes before the performance for complimentary herbal tea in the courtyard.',
    imageUrl: '/events/candlelight-quartet.svg',
  },
  {
    code: 'EVT-1043',
    name: 'Wheel-Thrown Stoneware Intensive',
    venue: 'Alder Clay Studio, Seattle',
    category: 'Craft & Workshops',
    daysAhead: 16,
    utcTime: [18, 0],
    price: 85,
    capacity: 6,
    sold: 0,
    description: 'A hands-on day at the wheel, from centering clay to trimming your first stoneware forms.',
    imageUrl: '/events/stoneware-intensive.svg',
  },
  {
    code: 'EVT-1044',
    name: 'Orchard Harvest Supper Club',
    venue: 'Willamette Grove Barn, Eugene',
    category: 'Food & Drink',
    daysAhead: 21,
    utcTime: [2, 30],
    price: 110,
    capacity: 12,
    sold: 0,
    description: 'A long communal table and a seasonal menu from growers in the valley.',
    imageUrl: '/events/orchard-supper-club.svg',
  },
  {
    code: 'EVT-1045',
    name: 'Modernist Timber & Brick Walking Tour',
    venue: 'Civic Pavilion Courtyard, Portland',
    category: 'Architecture & Design',
    daysAhead: 27,
    utcTime: [17, 30],
    price: 28,
    capacity: 24,
    sold: 0,
    description: 'A guided walk through the timber and brick landmarks of the city centre.',
    imageUrl: '/events/timber-walking-tour.svg',
  },
  {
    code: 'EVT-1046',
    name: 'Glasshouse Botanical Watercolor',
    venue: 'Volunteer Park Conservatory, Seattle',
    category: 'Craft & Workshops',
    daysAhead: 33,
    utcTime: [21, 0],
    price: 62,
    capacity: 20,
    sold: 20,
    description: 'Paint from living specimens in the warmth of the glasshouse.',
    imageUrl: '/events/botanical-watercolor.svg',
  },
  {
    code: 'EVT-1047',
    name: 'Late Autumn Acoustic Jazz Trio',
    venue: 'The Cedar Listening Room, Portland',
    category: 'Music & Live Arts',
    daysAhead: 40,
    utcTime: [4, 0],
    price: 42,
    capacity: 34,
    sold: 0,
    description: 'An unamplified evening of standards and originals in a small wood-panelled room.',
    imageUrl: '/events/acoustic-jazz-trio.svg',
  },
];
