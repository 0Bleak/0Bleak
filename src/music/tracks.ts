export interface Track {
  title: string;
  artist: string;
  album: string;
  year: number;
  coverImage: string;
  audioFile: string;
}

const base = import.meta.env.BASE_URL;

export const SPOTIFY_PROFILE =
  'https://open.spotify.com/user/314646hlegbe64phj4mkchmojfqi?si=c7b3383f07c849f6';

export const tracks: Track[] = [
  {
    title: 'Bleak',
    artist: 'Opeth',
    album: 'Blackwater Park',
    year: 2001,
    coverImage: `${base}music/blackwater-park.jpg`,
    audioFile: `${base}music/audio/bleak.mp3`,
  },
  {
    title: 'Moonlapse Vertigo',
    artist: 'Opeth',
    album: 'Still Life',
    year: 1999,
    coverImage: `${base}music/still-life.jpg`,
    audioFile: `${base}music/audio/moonlapse-vertigo.mp3`,
  },
  {
    title: 'Serenity Painted Death',
    artist: 'Opeth',
    album: 'Still Life',
    year: 1999,
    coverImage: `${base}music/still-life.jpg`,
    audioFile: `${base}music/audio/serenity-painted-death.mp3`,
  },
  {
    title: 'Face of Melinda',
    artist: 'Opeth',
    album: 'Still Life',
    year: 1999,
    coverImage: `${base}music/still-life.jpg`,
    audioFile: `${base}music/audio/face-of-melinda.mp3`,
  },
  {
    title: 'Ending Credits',
    artist: 'Opeth',
    album: 'Damnation',
    year: 2003,
    coverImage: `${base}music/damnation.jpg`,
    audioFile: `${base}music/audio/ending-credits.mp3`,
  },
  {
    title: 'Beyond the Pale',
    artist: 'Pain of Salvation',
    album: 'Remedy Lane',
    year: 2002,
    coverImage: `${base}music/remedy-lane.jpg`,
    audioFile: `${base}music/audio/beyond-the-pale.mp3`,
  },
];
