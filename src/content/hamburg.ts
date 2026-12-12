import { brand } from '../site';

export const hamburg = {
  title: 'From the station to the harbour',
  subtitle: 'Hamburg Hauptbahnhof to the Elbphilharmonie',
  action: { label: 'Explore Hamburg', url: `${brand.app}/?map=53.5473,9.995,14` },
  examples: [
    {
      id: 'cycle',
      label: 'By bike',
      icon: 'bike',
      src: '/art/cycle.webp',
      mobile: '/art/cycle-mobile.webp',
      alt: 'Cycling directions from Hamburg Central Station over the Oberbaumbrücke and west through HafenCity.',
      caption: 'The 2.7 km ride crosses the Oberbaumbrücke and turns towards the river at Sandtorpark.',
      credit: { label: 'BRouter', url: 'https://brouter.de/' },
    },
    {
      id: 'walk',
      label: 'On foot',
      icon: 'walk',
      src: '/art/walk.webp',
      mobile: '/art/walk-mobile.webp',
      alt: 'Walking directions along Am Sandtorkai past the warehouses of the Speicherstadt.',
      caption: 'The 2.6 km walk follows the canal past Miniatur Wunderland before crossing to the concert hall.',
      credit: { label: 'Valhalla', url: 'https://valhalla.github.io/valhalla/' },
    },
    {
      id: 'transit',
      label: 'Transit',
      icon: 'train',
      src: '/art/transit.webp',
      mobile: '/art/transit-mobile.webp',
      alt: 'The yellow U3 line runs from Hauptbahnhof Süd to Baumwall, with a final walk across the water.',
      caption: 'Take the U3 to Baumwall. The walks at either end add up to just over 800 metres.',
      credit: { label: 'Transitous and its data sources', url: 'https://transitous.org/sources/' },
    },
  ],
} as const;

export const city = {
  src: '/art/city.webp',
  mobile: '/art/city-mobile.webp',
  alt: 'A tilted view of the canals, bridges and cafés around Sandtorpark in Hamburg.',
  url: `${brand.app}/?map=53.54294,9.9926,16.3,-28,55`,
};
