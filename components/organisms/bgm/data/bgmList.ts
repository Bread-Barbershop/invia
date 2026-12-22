export interface BgmItem {
  id: string;
  title: string;
  duration: string;
  src: string;
}

export function driveAudioUrl(fileId: string) {
  return `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download`;
}

export function proxyAudioUrl(fileId: string) {
  return `/api/drive/guestBgm?fileId=${encodeURIComponent(fileId)}`;
}

const libraryTracks = [
  {
    id: 'quiet-step-to-forever',
    title: 'A Quiet Step to Forever',
    duration: '03:52',
    fileId: '1507YaWSk_70qoWPNJw-C4SA3oqeyev18',
  },
  {
    id: 'before-the-first-light',
    title: 'Before the First Light',
    duration: '02:12',
    fileId: '1RgGfWp02S8tRYD7qcC6tYGQu5gBupNCc',
  },
  {
    id: 'honey-in-blue',
    title: 'Honey in Blue',
    duration: '01:40',
    fileId: '1UxhuI59RRhbM0tripPyAb6nTBCFnaDqj',
  },
  {
    id: 'in-the-arms-of-a-violin',
    title: 'In the Arms of a Violin',
    duration: '02:17',
    fileId: '165sRlLuHQglgGemjWx6ZvHbClbUSnPLO',
  },
  {
    id: 'memory-in-motion',
    title: 'Memory in Motion',
    duration: '02:06',
    fileId: '1SU2AldvkwvnuAS4oTMt0QTvsr_u-TvDe',
  },
  {
    id: 'slow-burn-tonight',
    title: 'Slow Burn Tonight',
    duration: '01:42',
    fileId: '1me_9BebJWJro2TOwEgIqO5waO4jQCa_5',
  },
  {
    id: 'softly-we-begin',
    title: 'Softly, We Begin',
    duration: '02:02',
    fileId: '1M5vZ4Wr5Q8fc6XRvmL9rueLxStxniPF9',
  },
  {
    id: 'toward-tomorrow',
    title: 'Toward Tomorrow',
    duration: '02:54',
    fileId: '1Jq2ha6XFkUmPoM4w7QBdtPA77Qp5Py7i',
  },
  {
    id: 'where-the-vows-bloom',
    title: 'Where the Vows Bloom',
    duration: '01:59',
    fileId: '1L-0QGURhxC5NXA-Xvf4Y7JJ8SjsUzuyg',
  },
  {
    id: 'little-star-parade',
    title: 'Little Star Parade',
    duration: '01:54',
    fileId: '1OwlvWOk_YOHq1v93NfFZeArNZ8hLGuUC',
  },
  {
    id: 'warm-hands-long-table',
    title: 'Warm Hands, Long Table',
    duration: '02:05',
    fileId: '1mp9-C30oLAVARgSLDAVQPJDfNItTePHS',
  },
  {
    id: 'slow-afternoon-light',
    title: 'Slow Afternoon Light',
    duration: '01:59',
    fileId: '1OdC8OTirCE2E95KeXxQJbCU9ijODQc1p',
  },
  {
    id: 'lemonade-swing',
    title: 'Lemonade Swing',
    duration: '01:57',
    fileId: '1FemKlGn8gPzNclWbc4YF7QIb87zm7l6M',
  },
  {
    id: 'december-music-box',
    title: 'December Music Box',
    duration: '01:59',
    fileId: '1fCR3-JCBuh5I8P0M6PEIOwY79PtB5z5N',
  },
  {
    id: 'quiet-signal',
    title: 'Quiet Signal',
    duration: '01:58',
    fileId: '1eqJLoVx0g3py3XbbF7wRFfVqBdGMP9FV',
  },
  {
    id: 'tea-for-two-gently',
    title: 'Tea for Two, Gently',
    duration: '02:01',
    fileId: '1iN73hzYRxUbImVNi7d_1L4X2GdQcEhCm',
  },
  {
    id: 'window-seat',
    title: 'Window Seat',
    duration: '01:36',
    fileId: '1V0gXBsQfHe5H1tvUaoSdH-nvCGEvkQgl',
  },
  {
    id: 'soap-bubbles',
    title: 'Soap Bubbles',
    duration: '01:15',
    fileId: '1LCnQX3rwNuHe0RFrLb5ichsWPlo-uIy1',
  },
  {
    id: 'half-a-step',
    title: 'Half a Step',
    duration: '01:30',
    fileId: '1FR5ME5X7MeIuM6EeFLggHWogpI5ziE4h',
  },
  {
    id: 'tangerine-club',
    title: 'Tangerine Club',
    duration: '01:20',
    fileId: '1dlMx9kQa-wOFRYtfghVlGHbnIBMfrqAe',
  },
];

export const BGM_LIST: BgmItem[] = libraryTracks.map(({ fileId, ...track }) => ({
  ...track,
  src: proxyAudioUrl(fileId),
}));

export function isLibraryBgmFile(fileId: string) {
  return libraryTracks.some(track => track.fileId === fileId);
}
