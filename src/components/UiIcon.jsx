const icons = {
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.8 1.8 0 0 0 .36 1.98l.05.05a2.1 2.1 0 1 1-2.97 2.97l-.05-.05a1.8 1.8 0 0 0-1.98-.36 1.8 1.8 0 0 0-1.1 1.66V21a2.1 2.1 0 1 1-4.2 0v-.07a1.8 1.8 0 0 0-1.1-1.66 1.8 1.8 0 0 0-1.98.36l-.05.05a2.1 2.1 0 1 1-2.97-2.97l.05-.05A1.8 1.8 0 0 0 4.6 15a1.8 1.8 0 0 0-1.66-1.1H2.9a2.1 2.1 0 1 1 0-4.2h.07A1.8 1.8 0 0 0 4.63 8.6a1.8 1.8 0 0 0-.36-1.98l-.05-.05A2.1 2.1 0 1 1 7.2 3.6l.05.05a1.8 1.8 0 0 0 1.98.36 1.8 1.8 0 0 0 1.1-1.66V2.3a2.1 2.1 0 1 1 4.2 0v.07a1.8 1.8 0 0 0 1.1 1.66 1.8 1.8 0 0 0 1.98-.36l.05-.05a2.1 2.1 0 1 1 2.97 2.97l-.05.05a1.8 1.8 0 0 0-.36 1.98 1.8 1.8 0 0 0 1.66 1.1h.07a2.1 2.1 0 1 1 0 4.2h-.07A1.8 1.8 0 0 0 19.4 15z" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9a2.6 2.6 0 0 1 5.1.7c0 1.7-1.4 2.3-2.3 3.1-.5.4-.7.8-.7 1.5" />
      <path d="M12 17.5h.01" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v11" />
      <path d="m7.5 9.5 4.5 4.5 4.5-4.5" />
      <path d="M5 18.5h14" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="2.8" width="10" height="18.4" rx="2.2" />
      <path d="M10.5 18h3" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a13 13 0 0 1 0 18" />
      <path d="M12 3a13 13 0 0 0 0 18" />
    </>
  ),
  saved: (
    <path d="M7 3a2 2 0 0 0-2 2v14l7-4 7 4V5a2 2 0 0 0-2-2H7z" />
  ),
  start: (
    <>
      <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
      <circle cx="12" cy="10" r="2.5" fill="currentColor" />
    </>
  ),
  stops: (
    <>
      <rect x="3.5" y="5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="5" width="7" height="7" rx="1.5" />
      <rect x="8.5" y="13" width="7" height="7" rx="1.5" />
    </>
  ),
  end: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </>
  ),
  time: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  navigation: (
    <path d="M12 2 4 20l8-3 8 3L12 2z" />
  ),
  optimize: (
    <>
      <circle cx="5" cy="7" r="2" />
      <circle cx="19" cy="17" r="2" />
      <path d="M7 7h6a4 4 0 1 1 0 8H8" />
      <path d="m10 13-2 2 2 2" />
    </>
  ),
  route: (
    <>
      <circle cx="6" cy="6" r="2" />
      <circle cx="18" cy="18" r="2" />
      <path d="M8 6h5a4 4 0 0 1 0 8H9" />
      <path d="m11 14-2 2 2 2" />
    </>
  ),
  map: (
    <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5zm6-.8v11.8m6-10.9v11.8" />
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  paste: (
    <>
      <path d="M9 4.5h6" />
      <path d="M10 3h4a2 2 0 0 1 2 2v1H8V5a2 2 0 0 1 2-2z" />
      <path d="M7 5.5H6a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5a2 2 0 0 0-2-2h-1" />
      <path d="M8 12h8" />
      <path d="M8 16h6" />
    </>
  ),
  close: (
    <>
      <path d="M5 5l14 14" />
      <path d="M19 5 5 19" />
    </>
  ),
  check: <path d="m5 12 4 4 10-10" />,
  drive: (
    <>
      <path d="M4 12h16l-1-4.5A2 2 0 0 0 17.1 6H6.9A2 2 0 0 0 5 7.5L4 12zm0 0v4h2m14-4v4h-2" />
      <circle cx="7.5" cy="14.5" r="1.2" />
      <circle cx="16.5" cy="14.5" r="1.2" />
    </>
  )
};

const UiIcon = ({ name, className = '' }) => {
  const icon = icons[name];
  if (!icon) {
    return null;
  }

  return (
    <svg
      className={`ui-icon ${className}`.trim()}
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icon}
    </svg>
  );
};

export default UiIcon;
