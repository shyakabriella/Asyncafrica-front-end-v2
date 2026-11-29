const paths = {
  calendar: "M8 3v4m8-4v4M4 6h16v15H4zM4 11h16",
  shield: "M12 22s7-3 7-10V5l-7-2-7 2v7c0 7 7 10 7 10zm-3-10 2 2 4-4",
  wallet: "M3 6h16v3M3 6v13h18V9H3m18 3h-6v4h6m-3-2h.01",
  chart: "M4 3v17h17M8 16v-4m4 4V8m4 8V5",
  settings: "M4 6h16M8 3v6M4 12h16m-4-3v6M4 18h16m-10-3v6",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  search: "M16 16l4.5 4.5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "m6 6 12 12M18 6 6 18",
  list: "M8 5h12M8 12h12M8 19h12M4 5h.01M4 12h.01M4 19h.01",
  message: "M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.5-3A7.5 7.5 0 1 1 20 11.5Z",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4",
  chevron: "m9 6 6 6-6 6",
  home: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z",
  training: "m2 9 10-5 10 5-10 5z M6 11v5c3.5 3 8.5 3 12 0v-5 M22 9v7",
  work: "M3 7h18v13H3z M8 7V4h8v3 M3 12l9 3 9-3 M12 12v3",
  building: "M3 9h18L12 4z M5 20h14 M3 22h18 M7 10v8 M12 10v8 M17 10v8",
  account: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 6 0 0 1 16 0v2",
} as const;

export default function Icon({ name, className = "size-5" }: {
  name: keyof typeof paths;
  className?: string;
}) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
      className={className}>
      <path d={paths[name]} />
    </svg>
  );
}
