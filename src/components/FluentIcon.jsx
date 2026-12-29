function Icon({ name, size = 20, className = '', style }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const drawings = {
    building: <><path d="M4 27V9l8-4v22M12 27V3l10 4v20M22 12h4v15M2 27h26"/><path d="M8 11h1m-1 4h1m-1 4h1m7-10h1m3 0h1m-5 5h1m3 0h1m-5 5h1m3 0h1" strokeWidth="2.2"/></>,
    grid: <>{[4, 11, 18].flatMap(x => [4, 11, 18].map(y => <rect key={`${x}${y}`} x={x} y={y} width="3.5" height="3.5" rx=".8" fill="currentColor" stroke="none"/>))}</>,
    bell: <><path d="M18 15V10a6 6 0 0 0-12 0v5l-2 3h16l-2-3ZM9 21a3 3 0 0 0 6 0"/></>,
    help: <><circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.4 1.6c-1.1 1.2-2 1.5-2 3M12 17.5h.01"/></>,
    gear: <><path d="M12 8.3a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4Z"/><path d="m19.4 13.5 1.2.9-1.5 2.6-1.5-.6a7.7 7.7 0 0 1-1.8 1l-.3 1.6h-3l-.3-1.6a7.7 7.7 0 0 1-1.8-1l-1.5.6-1.5-2.6 1.2-.9a7 7 0 0 1 0-2.1l-1.2-.9 1.5-2.6 1.5.6a7.7 7.7 0 0 1 1.8-1l.3-1.6h3l.3 1.6a7.7 7.7 0 0 1 1.8 1l1.5-.6 1.5 2.6-1.2.9a7 7 0 0 1 0 2.1Z" transform="translate(-1 -1) scale(1.08)"/></>,
    camera: <><path d="M4 9.5 20 13v7L4 23V9.5Z" fill="currentColor" stroke="none"/><path d="m20 14 3-1.5v7L20 18M7 22v3H5v-2M8 12l8 1.7"/><circle cx="5" cy="10" r="1.5" fill="currentColor" stroke="none"/></>,
    access: <><path d="M4 4h13v20H4z" fill="currentColor" stroke="none"/><path d="M15 8a5 5 0 0 1 0 12M18 5a9 9 0 0 1 0 18M13 14h.1"/><path d="M7 7h6v14H7" stroke="white" strokeWidth="1.4"/></>,
    parking: <><path d="M3 17.5h2l2-5h10l3 5h2v4H3v-4Z" fill="currentColor" stroke="none"/><circle cx="7" cy="20.5" r="1.5" fill="white" stroke="none"/><circle cx="17" cy="20.5" r="1.5" fill="white" stroke="none"/><path d="M20 3h5v8h-5z" fill="currentColor" stroke="none"/><path d="M22 9V5h1a1.5 1.5 0 0 1 0 3h-1" stroke="white" strokeWidth="1.2"/></>,
    visitor: <><rect x="3" y="6" width="18" height="15" rx="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="11" r="2" fill="white" stroke="none"/><path d="M8.5 17c.7-2.1 6.3-2.1 7 0M10 4a2 2 0 1 1 4 0" stroke="white" strokeWidth="1.2"/><path d="M7 23h10"/></>,
    display: <><rect x="3" y="4" width="18" height="13" rx="1"/><path d="M12 17v4m-4 0h8M6 13l3-4 2 2 3-4 3 2"/></>,
    incident: <><path d="M4 17a8 8 0 0 1 16 0v2H4v-2Z" fill="currentColor" stroke="none"/><path d="M2 21h20M12 3v3M4.5 6.5l2 2m13-2-2 2M3 12H1m22 0h-2"/><path d="M11 10h2v5h-2z" fill="white" stroke="none"/></>,
    tools: <><path d="m5 4 4 4-2 2-4-4a5 5 0 0 0 6 6l8 8a2 2 0 0 0 3-3l-8-8a5 5 0 0 0-6-6ZM15 5l4-3 3 3-3 4-3-1-7 7-2-2 7-7-1-3Z"/></>,
    chart: <><path d="M4 20v-5h4v5M10 20V9h4v11M16 20V4h4v16" fill="currentColor" stroke="none"/></>,
    bolt: <path d="M13.5 2 5 13h6l-.5 9L19 11h-6l.5-9Z" fill="currentColor" stroke="none"/>,
  };
  return <svg className={className} style={style} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" {...common}>{drawings[name]}</svg>;
}

export default Icon;
