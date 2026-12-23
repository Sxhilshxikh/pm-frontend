const paths = {
  mail: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm-1 2 9 6 9-6',
  lock: 'M6 10h12a1 1 0 0 1 1 1v9H5v-9a1 1 0 0 1 1-1Zm2 0V7a4 4 0 0 1 8 0v3m-4 4v2',
  shield: 'M12 3 4 6v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6l-8-3Zm-3 9 2 2 4-4',
  eye: 'M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  eyeOff: 'm3 3 18 18M10.7 6.1A10 10 0 0 1 12 6c6.4 0 10 6 10 6a14 14 0 0 1-3.1 3.3m-3.2 2.1a10 10 0 0 1-3.7.6c-6.4 0-10-6-10-6a14 14 0 0 1 4.1-4.1',
  logo: 'M4 17 10 5h4l6 12M7 12h10M5 20h14',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  board: 'M3 5h18v14H3zM9 5v14m6-14v14',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v13H3V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2',
  users:
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4m-3-11a4 4 0 0 1 0 8M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  list: 'M9 6h12M9 12h12M9 18h12m-18-12 1 1 2-2m-3 7 1 1 2-2m-3 7 1 1 2-2',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-10-5v5l3 2',
  equipment: 'M4 4h16v12H4zM2 20h20m-12-4v4m4-4v4',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2ZM9 8h6m-6 4h6m-6 4h3',
  chart: 'M4 4v16h16M7 15l4-5 4 2 5-6m-4 0h4v4',
  search: 'M15 15l5 5m-3-10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  chevron: 'm9 18 6-6-6-6',
  down: 'm6 9 6 6 6-6',
  plus: 'M12 5v14M5 12h14',
  layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5',
  activity: 'M3 12h4l3-7 4 14 3-7h4',
  warning: 'M12 3 2 20h20L12 3Zm0 6v4m0 3h.01',
  check: 'm5 12 4 4L19 6',
  circle: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-14 0 3 3 5-6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  close: 'm6 6 12 12M18 6 6 18',
  moon: 'M20.9 13.2A9 9 0 1 1 10.8 3.1a7 7 0 0 0 10.1 10.1Z',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  menu: 'M4 6h16M4 12h16M4 18h16',
  external: 'M13 5h6v6m0-6-8 8m7 0v6H5V6h6',
  logout: 'M9 4H4v16h5m4-12 4 4-4 4m4-4H8m10-8h2v16h-2',
  edit: 'm15 5 4 4m-2-6 4 4L9 19l-5 1 1-5L17 3Z',
  filter: 'M4 7h16M7 12h10m-7 5h4',
};
export default function Icon({ name, size = 19 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name] || paths.folder} />
    </svg>
  );
}
