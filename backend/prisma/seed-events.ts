// Sample events from the Stitch designs. Images are the remote URLs used in that export.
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
    imageUrl: 'https://lh3.googleusercontent.com/aida/ALJJyrCkcMfLjuyClSmrhR0N-4atMheZCkxWhZMSp3rvULrMHaJWJ9KUWe8QWUW3r31XjiZBSxy_Lnn0_aEQlyRfZtpv0awfC4O8j1fNH76A_s12mNNsqpHJwjtk9qwomfqnKawtKn3yxCIH5rMvayhBcNuu-ZA_DRhNz15_POodHTRcWkni_iUOxL-4qiwEPyC5PzZQKDjBSsUd3AIP3jP1EdhQFYwPZAgcQ8zaY5-UghlOmkogpfgk',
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
    imageUrl: 'https://lh3.googleusercontent.com/aida/ALJJyrC0k5bOxcWJjBana2hggz7e3iKiuhU1lg47A4AUcWGyP-vfiBgv974KSpis6Bi2K0-2nbMeMTdfezufpf_Y2MbSRteR1vpXovg--Fq8MTPLsIAgWjrnz6PUdH3ZvRN0oE6OkwL3yZlcW1Vmy-NUqOp4_4NInhItS-xlBPBpvbW8FM9IUGiNfR_aF_wCNv2Y3djdb6tuL5Ska35JKzOQofbAjkjaX2ZHDALOFrdhnXnjJ46gSC0hcupV',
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
    imageUrl: 'https://lh3.googleusercontent.com/aida/ALJJyrB8b6J5ywVKuFLohS5IYvYe4IeKTAzRjWjC9J4s57udwl420J5_b7ZY1hoq2dVuDvBfXoBHwWArCptD5t8WYRA_BslUipoAxr22JiUMcz1sCtAGj6wA6uZ87jcMmLF9ZVzN4zjqQVYhO1OnRtxmhdryBGANTubODTfWsazYPA0BQi4wdIwV4FNP3jcqWRgyLaRffEPgqn89RiML011LzWYz9s5vh7eiFF4tt7n_BpUzq72giOam',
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
    imageUrl: 'https://lh3.googleusercontent.com/aida/ALJJyrD2XZ2cCZg74Db16WC5WUjbokIPn-RT0dVOIPn61Uvqw_wCXmCCHlQbJ6yYLdH8h8seWE3QClmxjdxaXNejgYjSe_qS7x6_1ODb8bEmu7-bl3Xc6yvczNOQBctR1wu1_rSubSpbMOsLI5xxc6zZJZ6ngifBP1wJk1E9FjfQovp5tNwOD4zKUZRODqgDRke3Wd3_TSEBxMmuOVO9RtgGUfM_iJnGI5IO3fCp70_Ddc4KLMShx1VLPmd8pwM1pg',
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
    imageUrl: 'https://lh3.googleusercontent.com/aida/ALJJyrAz8fdXqsfjty7Il967LEs2gemljWmHKPhuY8uBwqSwRnlp6jPX8ojo3_nYMlXmwJAw-SwGUJwKMlUQYRr2PJGF-M99ipIWSLIfE9xXDErmWKeAXDPK2PbuIDxiWlcFStMOPqDV5NIbBeBTs1uxlFhnektVXL-i5TcaHAZp-N9CxtIvA-FE3bNJE9fAl_F7Od27jl_qQgFFLNpqWdF2buGPIDiSKXiCrtis_rGRjmgW8PbILqhsbjYJ2w',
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
    imageUrl: 'https://lh3.googleusercontent.com/aida/ALJJyrD-0rT4unkdjHYCoqhC1fTszhr8F-kkKkhBeQ6gLy7fAyjdRUzPZwQqFiOCfyPGy3QQPOioLTEpeB5FMPND9_RY8h4ubtiUtceM59ylwtJ80zeRkv_nrVEEa8hERu5MRSvdeAV7A9uW6YMxJb524L3k46YW7aWpzgE3F-j0Ru0p-J6E-3jv21qwgLzqbiD8Z6gCt6nNGqGZ05sZ-YCVpq3ta5K58IlABIYvTZwtQnv9eRA1',
  },
];
