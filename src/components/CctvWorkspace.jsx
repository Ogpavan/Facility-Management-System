import { Fragment, useEffect, useMemo, useState } from 'react';
import {
  Add20Regular, ArrowClockwise20Regular, Camera20Regular, CameraSwitch20Regular,
  CheckboxChecked20Regular, ChevronDown12Regular, Delete20Regular, DocumentArrowDown20Regular,
  Filter20Regular, FullScreenMaximize20Regular, Grid20Regular, MoreHorizontal20Regular,
  Play20Regular, Record20Regular, Save20Regular, Search20Regular, Settings20Regular,
  SpeakerMute20Regular, Stop20Regular, Video20Regular,
} from '@fluentui/react-icons';
import { analyticsEvents, cameraGroups, cameras as demoCameras, cctvBuildings, eventLogs, nvrs, recordings, snapshots } from '../data/cctvDemoData';
import { moduleNavigation } from '../data/moduleNavigation';
import CameraStream from './CameraStream';
import useRevealHighlight from '../hooks/useRevealHighlight';
import './CctvWorkspace.css';

const commandIcons = {
  New: Add20Regular, Add: Add20Regular, Save: Save20Regular, Refresh: ArrowClockwise20Regular,
  Search: Search20Regular, Filter: Filter20Regular, Play: Play20Regular, Stop: Stop20Regular,
  Snapshot: Camera20Regular, Record: Record20Regular, Fullscreen: FullScreenMaximize20Regular,
  Export: DocumentArrowDown20Regular, Settings: Settings20Regular, Layout: Grid20Regular,
  'Start All': Play20Regular, 'Stop All': Stop20Regular, Audio: SpeakerMute20Regular,
  Inspector: Settings20Regular, 'More Options': MoreHorizontal20Regular,
};

function CommandButton({ label, onClick, active = false, expanded, disabled = false, icon }) {
  const ref = useRevealHighlight();
  const Icon = icon ?? commandIcons[label] ?? CheckboxChecked20Regular;
  const tone = label.toLowerCase().replace(/[^a-z]+/g, '-').replace(/(^-|-$)/g, '');
  return <button ref={ref} className={`cctv-command-button command-${tone} reveal-surface${active ? ' is-active' : ''}`} title={label} aria-label={label} aria-expanded={expanded} disabled={disabled} onClick={onClick}>
    <Icon className="reveal-content" aria-hidden="true"/><span className="reveal-content">{label}</span>
  </button>;
}

function CommandBar({ screen, onToast, onProperties, onNavigate, liveLayout, setLiveLayout, liveFeedsActive, setLiveFeedsActive, liveInspectorOpen, setLiveInspectorOpen }) {
  const [toolsOpen, setToolsOpen] = useState(false);
  useEffect(() => setToolsOpen(false), [screen]);
  const controls = {
    'live-view': ['Layout', 'Start All', 'Stop All', 'Snapshot', 'Record', 'Audio', 'Fullscreen', 'Inspector'],
    'video-wall': ['New Layout', 'Save Layout', 'Load Layout', 'Add Display', 'Remove Display', 'Start Sequence', 'Fullscreen'],
    'camera-health': ['Refresh', 'Run Diagnostics', 'Filter', 'Export', 'Auto Refresh'],
    playback: ['Camera Selection', 'Date Selection', 'Search', 'Synchronized Playback', 'Export Clip', 'Snapshot', 'Fullscreen'],
    'smart-search': ['Search Events', 'Date Range', 'Camera Filter', 'Event Type', 'Export', 'Analytics Rules'],
    recordings: ['Search', 'Filter', 'Play', 'Export', 'Protect Recording', 'Delete', 'Refresh'],
    snapshots: ['Open', 'Download', 'Export', 'Delete', 'View', 'Sort', 'Filter'],
    cameras: ['Add Camera', 'Discover Devices', 'Edit', 'Remove', 'Enable / Disable', 'Test Connection', 'Refresh'],
    'camera-groups': ['New Group', 'New Subgroup', 'Rename', 'Add Cameras', 'Remove Cameras', 'Delete'],
    recorders: ['Add Recorder', 'Discover', 'Edit', 'Test Connection', 'Restart', 'Refresh'],
    'video-analytics': ['Search Events', 'Date Range', 'Camera Filter', 'Event Type', 'Export', 'Analytics Rules'],
    'motion-detection': ['Select Camera', 'Add Region', 'Remove Region', 'Clear Regions', 'Test Detection', 'Save'],
    'recording-schedules': ['New Schedule', 'Copy Schedule', 'Apply to Cameras', 'Save', 'Reset'],
    'storage-management': ['Add Storage', 'Refresh', 'Storage Settings', 'Retention Policy', 'Run Diagnostics'],
    'recording-and-storage': ['New Schedule', 'Copy Schedule', 'Apply to Cameras', 'Save', 'Refresh'],
    'system-health': ['Refresh', 'Run Diagnostics', 'Filter', 'Export', 'Auto Refresh'],
    settings: ['Restore Defaults', 'Apply', 'Cancel', 'Save'],
    'event-logs': ['Refresh', 'Filter Current Log', 'Find', 'Export Log', 'Clear Filters', 'Properties'],
  }[screen] ?? ['Refresh'];
  return <div className="cctv-command-bar" role="toolbar" aria-label="CCTV workspace commands">
    {controls.map(label => <Fragment key={label}>
      {screen === 'live-view' && label === 'Layout' ? <label className="command-layout-select"><Grid20Regular aria-hidden="true"/><span>Layout</span><select aria-label="Camera grid layout" value={liveLayout} onChange={event => setLiveLayout(event.target.value)}>{['Single', '2×2', '3×3', '4×4', '1+5', '1+7'].map(value => <option key={value}>{value}</option>)}</select></label> : <CommandButton label={label} active={label === 'Inspector' && liveInspectorOpen} icon={label === 'Fullscreen' ? FullScreenMaximize20Regular : undefined} onClick={() => {
        if (screen === 'live-view') {
          if (label === 'Start All') setLiveFeedsActive(true);
          else if (label === 'Stop All') setLiveFeedsActive(false);
          else if (label === 'Inspector') setLiveInspectorOpen(value => !value);
          else if (label === 'Snapshot') document.querySelector('.live-layout .demo-feed.is-selected .feed-hover-tools [aria-label="Capture snapshot"]')?.click();
          else if (label === 'Fullscreen') (document.querySelector('.live-layout .video-grid')?.requestFullscreen)?.call(document.querySelector('.live-layout .video-grid'));
          else if (label === 'Audio') onToast('Audio is muted in Demo Mode.');
          else onToast(`${label} is simulated in Demo Mode.`);
        } else if (label === 'Properties') onProperties?.();
        else if (label === 'Export' || label === 'Export Log') exportDemoCsv(screen, onToast);
        else onToast(`${label} is simulated in Demo Mode.`);
      }}/>} 
      {screen === 'live-view' && ['Layout', 'Stop All', 'Record', 'Fullscreen'].includes(label) && <span className="cctv-command-divider" aria-hidden="true"/>}
    </Fragment>)}
    <div className="cctv-tools-anchor">
      <CommandButton label="More Options" icon={MoreHorizontal20Regular} active={toolsOpen} expanded={toolsOpen} onClick={() => setToolsOpen(open => !open)}/>
      {toolsOpen && <div className="cctv-tools-menu" role="menu" aria-label="Contextual CCTV tools">
        {moduleNavigation.cctv.contextualRoutes.map(item => <button key={item.route} role="menuitem" onClick={() => { onNavigate(`/cctv/${item.route}`); setToolsOpen(false); }}>{item.label}</button>)}
      </div>}
    </div>
    <span className="cctv-command-spacer"/>
    <span className="demo-mode-chip">DEMO MODE</span>
  </div>;
}

function exportDemoCsv(screen, onToast) {
  const rows = screen === 'event-logs' ? eventLogs : screen === 'recordings' || screen === 'playback' ? recordings : screen === 'snapshots' ? snapshots : screen === 'video-analytics' ? analyticsEvents : demoCameras;
  const keys = Object.keys(rows[0] ?? {});
  const quote = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const content = [keys.map(quote).join(','), ...rows.map(row => keys.map(key => quote(row[key])).join(','))].join('\n');
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `elv-cctv-${screen}-demo.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
  onToast(`Demo ${screen.replaceAll('-', ' ')} data exported as CSV.`);
}

function ScreenTab({ label }) {
  return <div className="cctv-tab-strip" role="tablist"><div className="cctv-workspace-tab" role="tab" aria-selected="true">{label}</div></div>;
}

function Pane({ title, children, className = '', actions }) {
  return <section className={`cctv-pane ${className}`}>
    {title && <header className="cctv-pane-header"><span>{title}</span>{actions}</header>}
    {children}
  </section>;
}

function SearchField({ value, onChange, placeholder = 'Search' }) {
  return <label className="cctv-search"><Search20Regular aria-hidden="true"/><input value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder}/></label>;
}

function DataTable({ columns, rows, selected, onSelect, rowKey = 'id', compact = false, className = '' }) {
  const [sort, setSort] = useState({ key: '', direction: 1 });
  const sorted = useMemo(() => {
    if (!sort.key) return rows;
    return [...rows].sort((a, b) => String(a[sort.key] ?? '').localeCompare(String(b[sort.key] ?? ''), undefined, { numeric: true }) * sort.direction);
  }, [rows, sort]);
  return <div className={`data-table-wrap${compact ? ' is-compact' : ''}`}><table className={`cctv-data-table ${className}`}>
    <thead><tr>{columns.map(column => <th key={column.key} style={column.width ? { width: column.width } : undefined}><button onClick={() => setSort(current => ({ key: column.key, direction: current.key === column.key ? -current.direction : 1 }))}>{column.label}<span className="sort-mark">{sort.key === column.key ? (sort.direction > 0 ? '▲' : '▼') : ''}</span></button></th>)}</tr></thead>
    <tbody>{sorted.map(row => <tr key={row[rowKey]} className={selected === row[rowKey] ? 'is-selected' : ''} onClick={() => onSelect?.(row)}>{columns.map(column => <td key={column.key}>{column.render ? column.render(row[column.key], row) : row[column.key]}</td>)}</tr>)}
      {!sorted.length && <tr><td className="table-empty" colSpan={columns.length}>No matching records.</td></tr>}
    </tbody>
  </table></div>;
}

function Status({ value }) {
  const kind = String(value).toLowerCase().replaceAll(' ', '-');
  return <span className={`status-label status-${kind}`}><i/>{value}</span>;
}

function CameraTree({ onChoose, selectedId, searchable = true }) {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(() => Object.fromEntries(cctvBuildings.map(building => [building.name, false])));
  const filtered = camerasForSearch(search);
  return <Pane title="Camera Explorer" className="explorer-pane">
    {searchable && <SearchField value={search} onChange={setSearch} placeholder="Find camera"/>}
    <div className="camera-tree">
      {cctvBuildings.map(building => {
        const buildingCameras = filtered.filter(camera => camera.building === building.name);
        if (!buildingCameras.length) return null;
        return <div key={building.name}>
          <button className="tree-row tree-building" onClick={() => setOpen(current => ({ ...current, [building.name]: !current[building.name] }))}><ChevronDown12Regular className={open[building.name] ? '' : 'is-closed'}/><span>{building.name}</span><small>{buildingCameras.length}</small></button>
          {open[building.name] && [...new Set(buildingCameras.map(camera => camera.floor))].map(floor => <div key={`${building.name}-${floor}`}>
            <div className="tree-row tree-floor"><span className="tree-indent"/>▸ <span>{floor}</span></div>
            {buildingCameras.filter(camera => camera.floor === floor).map(camera => <button key={camera.id} className={`tree-row tree-camera${selectedId === camera.id ? ' is-selected' : ''}`} draggable onDragStart={event => event.dataTransfer.setData('text/camera-id', camera.id)} onClick={() => onChoose(camera)} title={`${camera.id} · ${camera.location}`}><span className="tree-indent tree-indent-two"/><Video20Regular/><i className={`tree-status ${camera.status.toLowerCase()}`}/><span>{camera.name}</span></button>)}
          </div>)}
        </div>;
      })}
    </div>
  </Pane>;
}

function camerasForSearch(search) {
  const needle = search.trim().toLowerCase();
  return needle ? demoCameras.filter(camera => `${camera.id} ${camera.name} ${camera.location}`.toLowerCase().includes(needle)) : demoCameras;
}

function DemoFeed({ camera, selected, onClick, onDrop, active = true }) {
  return <CameraStream camera={camera} selected={selected} onClick={onClick} onDrop={onDrop} active={active}/>;
}

function PTZController({ onToast }) {
  return <div className="ptz-controller"><div className="ptz-pad"><button onClick={() => onToast('PTZ movement simulated.')}>↖</button><button onClick={() => onToast('PTZ movement simulated.')}>↑</button><button onClick={() => onToast('PTZ movement simulated.')}>↗</button><button onClick={() => onToast('PTZ movement simulated.')}>←</button><button className="ptz-home" onClick={() => onToast('Camera returned to simulated home position.')}>⌂</button><button onClick={() => onToast('PTZ movement simulated.')}>→</button><button onClick={() => onToast('PTZ movement simulated.')}>↙</button><button onClick={() => onToast('PTZ movement simulated.')}>↓</button><button onClick={() => onToast('PTZ movement simulated.')}>↘</button></div><div className="ptz-sliders"><label>Zoom <input type="range" min="0" max="100" defaultValue="30"/></label><label>Focus <input type="range" min="0" max="100" defaultValue="55"/></label></div></div>;
}

function LiveView({ onToast, layout, setLayout, feedsActive, showInspector, setShowInspector }) {
  const [selected, setSelected] = useState(demoCameras[0].id);
  const [assignments, setAssignments] = useState(demoCameras.slice(0, 16).map(camera => camera.id));
  const count = layout === 'Single' ? 1 : layout === '2×2' ? 4 : layout === '3×3' ? 9 : layout === '4×4' ? 16 : layout === '1+5' ? 6 : 8;
  return <div className="live-layout">
    <CameraTree selectedId={selected} onChoose={camera => setSelected(camera.id)}/>
    <section className="live-center">
      <div className={`video-grid grid-${count}`}>
        {Array.from({ length: count }, (_, index) => {
          const camera = demoCameras.find(item => item.id === assignments[index]);
          return <DemoFeed key={index} camera={camera} active={feedsActive} selected={camera?.id === selected} onClick={() => camera && setSelected(camera.id)} onDrop={event => { const id = event.dataTransfer.getData('text/camera-id'); if (id) setAssignments(current => current.map((value, slot) => slot === index ? id : value)); }}/>
        })}
      </div>
    </section>
    {showInspector && <Pane title="Camera Inspector" className="inspector-pane"><CameraInspector camera={demoCameras.find(camera => camera.id === selected)} onToast={onToast}/></Pane>}
  </div>;
}

function CameraInspector({ camera, onToast }) {
  if (!camera) return <div className="inspector-empty">Select a camera.</div>;
  return <div className="inspector-sections"><details><summary>Camera Information</summary><PropertyRows rows={[["Name", camera.name], ['ID', camera.id], ['Location', camera.location], ['Type', camera.type], ['Status', camera.status]]}/></details><details><summary>PTZ Controls</summary>{camera.type === 'PTZ' ? <PTZController onToast={onToast}/> : <div className="muted-help">PTZ controls are available for PTZ cameras.</div>}</details><details><summary>Presets</summary><button className="text-button" onClick={() => onToast('Preset action simulated.')}>Home · Entrance · Parking</button></details><details><summary>Stream Settings</summary><PropertyRows rows={[["Resolution", camera.resolution], ['Frame rate', `${camera.fps} FPS`], ['Bitrate', `${camera.bitrate.toFixed(1)} Mbps`]]}/></details></div>;
}

function PropertyRows({ rows }) { return <dl className="property-rows">{rows.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>; }

function VideoWall({ onToast }) {
  const [display, setDisplay] = useState(1);
  const [layout, setLayout] = useState('2×2');
  const [assigned, setAssigned] = useState(demoCameras.slice(0, 12).map(camera => camera.id));
  const cells = layout === 'Single' ? 1 : layout === '3×3' ? 9 : 4;
  return <div className="video-wall-layout"><Pane title="Wall Resources" className="explorer-pane"><div className="wall-resource-list"><strong>Saved layouts</strong>{['Security Overview', 'Parking Operations', 'Perimeter Watch'].map(name => <button key={name} onClick={() => onToast(`${name} loaded.`)}>{name}</button>)}<strong>Displays</strong>{[1, 2].map(value => <button className={display === value ? 'is-selected' : ''} key={value} onClick={() => setDisplay(value)}>Display {value} · 1920 × 1080</button>)}<strong>Camera groups</strong>{cameraGroups.map(group => <button key={group.id} onClick={() => onToast(`${group.name} selected.`)}>{group.name} ({group.cameras.length})</button>)}</div></Pane><section className="wall-center"><div className="wall-display-context"><label>Display <select value={display} onChange={event => setDisplay(Number(event.target.value))}><option value={1}>1 · 1920 × 1080</option><option value={2}>2 · 1920 × 1080</option></select></label><label>Grid <select value={layout} onChange={event => setLayout(event.target.value)}><option>Single</option><option>2×2</option><option>3×3</option></select></label><span>Configure display assignment</span></div><div className={`wall-canvas cells-${cells}`} onDragOver={event => event.preventDefault()}>{Array.from({ length: cells }, (_, index) => { const camera = demoCameras.find(item => item.id === assigned[index]); return <DemoFeed key={index} camera={camera} onDrop={event => { const id = event.dataTransfer.getData('text/camera-id'); if (id) setAssigned(current => current.map((value, slot) => slot === index ? id : value)); }}/>; })}</div></section><Pane title="Display Properties" className="inspector-pane"><PropertyRows rows={[["Display", `Display ${display}`], ['Resolution', '1920 × 1080'], ['Grid', layout], ['Sequence', 'Stopped'], ['Interval', '15 seconds']]}/><button className="panel-button" onClick={() => onToast('Sequence started in Demo Mode.')}>Start Sequence</button></Pane></div>;
}

function CameraHealth({ onToast }) {
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState('CAM-001');
  const [auto, setAuto] = useState(false);
  const [search, setSearch] = useState('');
  const rows = demoCameras.filter(camera => (filter === 'All' || camera.status === filter) && `${camera.name} ${camera.id} ${camera.ip}`.toLowerCase().includes(search.toLowerCase()));
  const camera = demoCameras.find(item => item.id === selected);
  const columns = [{ key: 'status', label: 'Status', render: value => <Status value={value}/>, width: '95px' }, { key: 'name', label: 'Camera Name' }, { key: 'location', label: 'Location' }, { key: 'ip', label: 'IP Address' }, { key: 'fps', label: 'FPS' }, { key: 'bitrate', label: 'Bitrate', render: value => value ? `${value.toFixed(1)} Mbps` : '—' }, { key: 'latency', label: 'Latency', render: value => value ? `${value} ms` : '—' }, { key: 'packetLoss', label: 'Packet Loss', render: value => `${value}%` }, { key: 'uptime', label: 'Uptime' }, { key: 'lastSeen', label: 'Last Seen' }];
  return <div className="health-workspace"><div className="health-filters"><SearchField value={search} onChange={setSearch}/><select value={filter} onChange={event => setFilter(event.target.value)}>{['All', 'Online', 'Offline', 'Warning', 'Maintenance'].map(value => <option key={value}>{value}</option>)}</select><label><input type="checkbox" checked={auto} onChange={event => setAuto(event.target.checked)}/> Auto Refresh</label><button onClick={() => onToast('Diagnostics completed for selected demo cameras.')}>Run Diagnostics</button><span className="health-summary">48 devices · 42 online · 3 offline · 2 warning · 1 maintenance</span></div><DataTable columns={columns} rows={rows} selected={selected} onSelect={row => setSelected(row.id)} className="health-table"/><Pane title="Selected Camera" className="health-inspector"><div className="health-inspector-grid"><PropertyRows rows={[["Connection", camera?.status], ['Firmware', camera?.firmware], ['IP', camera?.ip], ['Last maintenance', '2026-11-18'], ['Recent failures', camera?.status === 'Offline' ? 'Stream timeout · 09:10' : 'None in last 24 hours']]}/><PropertyRows rows={[["Bitrate", `${camera?.bitrate ?? 0} Mbps`], ['Frame rate', `${camera?.fps ?? 0} FPS`], ['Latency', `${camera?.latency ?? '—'} ms`], ['Packet loss', `${camera?.packetLoss ?? 0}%`]]}/></div><div className="performance-strip">{['Bitrate', 'Frame rate', 'Network latency', 'Packet loss'].map((label, index) => <div key={label}><small>{label}</small><div className={`sparkline spark-${index}`}><i/></div></div>)}</div></Pane></div>;
}

function Playback({ onToast }) {
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(38);
  const [speed, setSpeed] = useState('1×');
  const [camera, setCamera] = useState(demoCameras[0]);
  return <div className="playback-layout"><CameraTree selectedId={camera.id} onChoose={setCamera}/><section className="playback-center"><div className="playback-feed"><DemoFeed camera={camera}/></div><Pane title="Recording Timeline" className="timeline-pane"><div className="timeline-date">2026-12-29 <button>‹ Previous day</button><button>Next day ›</button></div><div className="timeline-ruler">{Array.from({ length: 13 }, (_, index) => <span key={index}>{String(index * 2).padStart(2, '0')}:00</span>)}</div>{[camera, demoCameras[1], demoCameras[2]].map((item, row) => <div className="timeline-track" key={item.id}><span>{item.name}</span><div className="track-bars"><i className="segment continuous" style={{ left: '3%', width: '31%' }}/><i className="segment motion" style={{ left: `${38 + row * 4}%`, width: '12%' }}/><i className="segment event" style={{ left: '69%', width: '8%' }}/><i className="segment gap" style={{ left: '82%', width: '7%' }}/></div></div>)}<input aria-label="Playback timeline" className="playback-range" type="range" min="0" max="100" value={position} onChange={event => setPosition(Number(event.target.value))}/><div className="playback-controls"><button onClick={() => setPosition(Math.max(0, position - 1))}>|◀</button><button onClick={() => setPosition(Math.max(0, position - 12))}>◀◀</button><button className="play-main" onClick={() => setPlaying(value => !value)}>{playing ? 'Pause' : 'Play'}</button><button onClick={() => setPosition(Math.min(100, position + 12))}>▶▶</button><button onClick={() => setPosition(Math.min(100, position + 1))}>▶|</button><select value={speed} onChange={event => setSpeed(event.target.value)}>{['0.25×', '0.5×', '1×', '2×', '4×', '8×', '16×'].map(value => <option key={value}>{value}</option>)}</select><span>09:42:{String(Math.round(position * 0.6)).padStart(2, '0')}</span></div></Pane></section></div>;
}

function Recordings({ onToast }) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(recordings[0].id);
  const rows = recordings.filter(item => (filter === 'All' || item.type === filter || (filter === 'Protected' && item.protected)) && `${item.id} ${item.camera} ${item.storage}`.toLowerCase().includes(search.toLowerCase()));
  const record = recordings.find(item => item.id === selected);
  const columns = [{ key: 'id', label: 'Recording ID' }, { key: 'camera', label: 'Camera' }, { key: 'start', label: 'Start Time' }, { key: 'end', label: 'End Time' }, { key: 'duration', label: 'Duration' }, { key: 'type', label: 'Type' }, { key: 'size', label: 'Size' }, { key: 'storage', label: 'Storage' }, { key: 'protected', label: 'Protection', render: value => value ? 'Protected' : '—' }];
  return <div className="recordings-layout"><Pane title="Recording Types" className="filter-pane">{['All', 'Continuous', 'Motion', 'Event', 'Manual', 'Protected'].map(value => <button className={filter === value ? 'filter-choice is-selected' : 'filter-choice'} key={value} onClick={() => setFilter(value)}>{value}</button>)}</Pane><section className="recordings-main"><div className="table-toolbar"><SearchField value={search} onChange={setSearch} placeholder="Search recordings"/><span>{rows.length} recordings</span></div><DataTable columns={columns} rows={rows} selected={selected} onSelect={row => setSelected(row.id)}/></section><Pane title="Preview" className="inspector-pane"><div className="mini-preview"><DemoFeed camera={demoCameras.find(camera => camera.id === record?.cameraId)}/></div><PropertyRows rows={[["Recording", record?.id], ['Camera', record?.camera], ['Start', record?.start], ['Duration', record?.duration], ['Type', record?.type], ['Size', record?.size], ['Storage', record?.storage]]}/><button className="panel-button" onClick={() => onToast('Clip export queued in Demo Mode.')}>Export clip</button></Pane></div>;
}

function Snapshots() {
  const [view, setView] = useState('Thumbnails');
  const [selected, setSelected] = useState(snapshots[0].id);
  const snapshot = snapshots.find(item => item.id === selected);
  return <div className="snapshots-layout"><Pane title="Snapshot Locations" className="filter-pane">{['All Snapshots', 'Today', 'This Week', 'By Camera', 'By Location', 'Event Snapshots', 'Manual Snapshots'].map(value => <button className="filter-choice" key={value}>{value}</button>)}</Pane><section className="snapshots-main"><div className="table-toolbar"><div className="segmented"><button className={view === 'Thumbnails' ? 'selected' : ''} onClick={() => setView('Thumbnails')}>Thumbnails</button><button className={view === 'Details' ? 'selected' : ''} onClick={() => setView('Details')}>Details</button></div><span>{snapshots.length} images</span></div>{view === 'Details' ? <DataTable columns={[{ key: 'id', label: 'Filename' }, { key: 'camera', label: 'Camera' }, { key: 'captured', label: 'Captured' }, { key: 'resolution', label: 'Resolution' }, { key: 'size', label: 'Size' }, { key: 'source', label: 'Source' }]} rows={snapshots} selected={selected} onSelect={row => setSelected(row.id)}/> : <div className="snapshot-gallery">{snapshots.map(item => <button key={item.id} className={`snapshot-file${item.id === selected ? ' is-selected' : ''}`} onClick={() => setSelected(item.id)}><span className="snapshot-art"><span/></span><span>{item.id}.jpg</span><small>{item.camera}</small></button>)}</div>}</section><Pane title="Preview" className="inspector-pane"><div className="snapshot-large"><span>SIMULATED SNAPSHOT</span><b>{snapshot?.camera}</b></div><PropertyRows rows={[["Camera", snapshot?.camera], ['Captured', snapshot?.captured], ['Resolution', snapshot?.resolution], ['File size', snapshot?.size], ['Source', snapshot?.source]]}/></Pane></div>;
}

function Cameras({ onToast }) {
  const [rows, setRows] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem('elv.cctv.cameras')); return Array.isArray(saved) ? saved : demoCameras; }
    catch { return demoCameras; }
  });
  const [selected, setSelected] = useState('CAM-001');
  const [dialog, setDialog] = useState(null);
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [ip, setIp] = useState('10.24.30.90');
  useEffect(() => { localStorage.setItem('elv.cctv.cameras', JSON.stringify(rows)); }, [rows]);
  const active = rows.find(camera => camera.id === selected);
  const filtered = rows.filter(camera => `${camera.name} ${camera.id} ${camera.ip}`.toLowerCase().includes(search.toLowerCase()));
  const columns = [{ key: 'status', label: 'Status', render: value => <Status value={value}/> }, { key: 'name', label: 'Camera Name' }, { key: 'id', label: 'Camera ID' }, { key: 'manufacturer', label: 'Manufacturer' }, { key: 'model', label: 'Model' }, { key: 'ip', label: 'IP Address' }, { key: 'location', label: 'Location' }, { key: 'protocol', label: 'Protocol' }, { key: 'resolution', label: 'Resolution' }, { key: 'nvr', label: 'NVR' }, { key: 'recording', label: 'Recording' }];
  return <div className="device-workspace"><div className="table-toolbar"><SearchField value={search} onChange={setSearch} placeholder="Search cameras"/><button onClick={() => { setDialog('Add Camera'); setName(''); }}>Add camera</button><button onClick={() => { if (active) { setName(active.name); setIp(active.ip); setDialog('Edit Camera'); } }}>Edit selected</button><button onClick={() => onToast('Device discovery completed. 48 demo cameras found.')}>Discover devices</button><button onClick={() => onToast('Connection test simulated.')}>Test connection</button><span className="toolbar-spacer"/><span>{filtered.length} cameras</span></div><DataTable columns={columns} rows={filtered} selected={selected} onSelect={row => setSelected(row.id)}/><Pane title="Camera Properties" className="device-properties"><div className="property-tabs">{['General', 'Network', 'Video', 'Recording', 'Audio', 'PTZ', 'Events', 'Advanced'].map((tab, index) => <button className={index === 0 ? 'is-selected' : ''} key={tab}>{tab}</button>)}</div><PropertyRows rows={[["Name", active?.name], ['Camera ID', active?.id], ['Manufacturer / Model', `${active?.manufacturer} ${active?.model}`], ['Address', active?.ip], ['Location', active?.location], ['Protocol', active?.protocol], ['Firmware', active?.firmware], ['NVR', active?.nvr]]}/></Pane>{dialog && <CameraDialog mode={dialog} name={name} setName={setName} ip={ip} setIp={setIp} onClose={() => setDialog(null)} onSave={() => { if (!name.trim() || !/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return; if (dialog === 'Add Camera') { const nextId = `CAM-${String(rows.length + 1).padStart(3, '0')}`; setRows([...rows, { ...demoCameras[0], id: nextId, name, ip, status: 'Online' }]); setSelected(nextId); } else setRows(rows.map(camera => camera.id === selected ? { ...camera, name, ip } : camera)); setDialog(null); onToast(`${dialog} saved locally.`); }}/>}</div>;
}

function CameraDialog({ mode, name, setName, ip, setIp, onClose, onSave }) {
  return <div className="dialog-shade"><div className="fluent-dialog" role="dialog" aria-modal="true"><header>{mode}</header><label>Camera name<input value={name} onChange={event => setName(event.target.value)} autoFocus/></label><label>IP address<input value={ip} onChange={event => setIp(event.target.value)}/></label><small>Demo Mode · values are stored locally in this browser session.</small><footer><button onClick={onClose}>Cancel</button><button className="primary-button" onClick={onSave}>Save</button></footer></div></div>;
}

function CameraGroups({ onToast }) {
  const [selected, setSelected] = useState(cameraGroups[0].id);
  const [groups, setGroups] = useState(cameraGroups);
  const group = groups.find(item => item.id === selected);
  const assigned = group?.cameras.map(id => demoCameras.find(camera => camera.id === id)).filter(Boolean) ?? [];
  return <div className="group-workspace"><Pane title="Camera Groups" className="explorer-pane"><div className="group-tree">{groups.map(item => <button key={item.id} className={selected === item.id ? 'is-selected' : ''} onClick={() => setSelected(item.id)}><span>▸</span>{item.name}<small>{item.cameras.length}</small></button>)}</div></Pane><section className="group-main"><DataTable columns={[{ key: 'id', label: 'Camera ID' }, { key: 'name', label: 'Camera' }, { key: 'location', label: 'Location' }, { key: 'type', label: 'Type' }, { key: 'status', label: 'Status', render: value => <Status value={value}/> }]} rows={assigned} onSelect={camera => onToast(`${camera.name} selected.`)}/></section><Pane title="Group Properties" className="inspector-pane"><PropertyRows rows={[["Group Name", group?.name], ['Parent Group', 'Main Campus'], ['Description', `${group?.name} camera group`], ['Camera Count', group?.cameras.length], ['Default Layout', '2×2']]} /><label className="assign-camera">Add camera<select onChange={event => { const id = event.target.value; if (id) setGroups(current => current.map(item => item.id === selected && !item.cameras.includes(id) ? { ...item, cameras: [...item.cameras, id] } : item)); }}><option value="">Select camera…</option>{demoCameras.map(camera => <option key={camera.id} value={camera.id}>{camera.name}</option>)}</select></label></Pane></div>;
}

function NvrDvr() {
  const [selected, setSelected] = useState(nvrs[0].id);
  const recorder = nvrs.find(item => item.id === selected);
  const channels = demoCameras.filter(camera => camera.nvr === selected);
  return <div className="nvr-workspace"><DataTable columns={[{ key: 'status', label: 'Status', render: value => <Status value={value}/> }, { key: 'name', label: 'Recorder Name' }, { key: 'type', label: 'Type' }, { key: 'manufacturer', label: 'Manufacturer' }, { key: 'model', label: 'Model' }, { key: 'ip', label: 'IP Address' }, { key: 'channels', label: 'Channels' }, { key: 'activeChannels', label: 'Active' }, { key: 'capacity', label: 'Capacity', render: value => `${value} TB` }, { key: 'used', label: 'Used', render: (value, row) => <StorageBar used={value} total={row.capacity}/> }, { key: 'firmware', label: 'Firmware' }]} rows={nvrs} selected={selected} onSelect={row => setSelected(row.id)}/><Pane title={`${recorder?.name} · Channels`} className="channel-pane"><DataTable columns={[{ key: 'id', label: 'Channel' }, { key: 'name', label: 'Assigned Camera' }, { key: 'status', label: 'Status', render: value => <Status value={value}/> }, { key: 'recording', label: 'Recording' }]} rows={channels} compact/></Pane></div>;
}

function StorageBar({ used, total }) { return <div className="storage-inline"><span style={{ width: `${Math.round((used / total) * 100)}%` }}/><small>{used} TB</small></div>; }

function Analytics({ onToast }) {
  const [selected, setSelected] = useState(analyticsEvents[0].id);
  const [filter, setFilter] = useState('All');
  const [rows, setRows] = useState(analyticsEvents);
  const event = rows.find(item => item.id === selected);
  const filtered = rows.filter(item => filter === 'All' || item.type === filter);
  return <div className="analytics-layout"><Pane title="Event Types" className="filter-pane">{['All', ...new Set(analyticsEvents.map(item => item.type))].map(value => <button key={value} className={filter === value ? 'filter-choice is-selected' : 'filter-choice'} onClick={() => setFilter(value)}>{value}</button>)}</Pane><section className="analytics-main"><DataTable columns={[{ key: 'type', label: 'Event Type' }, { key: 'timestamp', label: 'Timestamp' }, { key: 'camera', label: 'Camera' }, { key: 'location', label: 'Location' }, { key: 'confidence', label: 'Confidence' }, { key: 'severity', label: 'Severity', render: value => <Status value={value}/> }, { key: 'review', label: 'Review Status' }]} rows={filtered} selected={selected} onSelect={item => setSelected(item.id)}/></section><Pane title="Simulated Detection" className="inspector-pane"><div className="analytics-preview"><DemoFeed camera={demoCameras.find(camera => camera.id === event?.cameraId)}/><span className="detection-box"/><b>{event?.type}</b></div><PropertyRows rows={[["Event", event?.id], ['Type', event?.type], ['Timestamp', event?.timestamp], ['Confidence', event?.confidence], ['Severity', event?.severity]]}/><div className="panel-actions"><button onClick={() => { setRows(rows.map(item => item.id === selected ? { ...item, review: 'Reviewed' } : item)); onToast('Event acknowledged.'); }}>Acknowledge</button><button onClick={() => { setRows(rows.map(item => item.id === selected ? { ...item, review: 'False positive' } : item)); onToast('Marked as false positive.'); }}>False positive</button></div></Pane></div>;
}

function MotionDetection({ onToast }) {
  const [regions, setRegions] = useState([{ x: 35, y: 55, width: 28, height: 25 }]);
  const [drawing, setDrawing] = useState(null);
  const [camera, setCamera] = useState(demoCameras[0]);
  const point = event => { const rect = event.currentTarget.getBoundingClientRect(); return { x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 }; };
  return <div className="motion-layout"><CameraTree selectedId={camera.id} onChoose={setCamera}/><section className="motion-editor"><div className="motion-canvas" onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); setDrawing({ start: point(event), end: point(event) }); }} onPointerMove={event => { if (drawing) setDrawing(current => ({ ...current, end: point(event) })); }} onPointerUp={() => { if (drawing && Math.abs(drawing.start.x - drawing.end.x) > 3) setRegions([...regions, { x: Math.min(drawing.start.x, drawing.end.x), y: Math.min(drawing.start.y, drawing.end.y), width: Math.abs(drawing.start.x - drawing.end.x), height: Math.abs(drawing.start.y - drawing.end.y) }]); setDrawing(null); }}><div className="motion-scene"><span>{camera.name} · SIMULATED VIEW</span></div>{regions.map((region, index) => <div key={index} className="motion-region" style={{ left: `${region.x}%`, top: `${region.y}%`, width: `${region.width}%`, height: `${region.height}%` }}>Region {index + 1}</div>)}</div><div className="motion-help">Drag on the preview to draw a motion region. Detection is simulated.</div></section><Pane title="Detection Settings" className="inspector-pane"><label className="settings-toggle"><input type="checkbox" defaultChecked/> Enable Motion Detection</label>{[['Sensitivity', 68], ['Detection Threshold', 45], ['Minimum Object Size', 20], ['Detection Interval', 30]].map(([name, value]) => <label className="range-setting" key={name}>{name}<input type="range" defaultValue={value}/></label>)}<label className="form-row">Active Schedule<select><option>Business Hours</option><option>Always</option></select></label><label className="settings-toggle"><input type="checkbox" defaultChecked/> Recording Action</label><label className="settings-toggle"><input type="checkbox"/> Alert Action</label><button className="panel-button" onClick={() => onToast('Motion settings saved locally.')}>Save settings</button></Pane></div>;
}

function ScheduleEditor({ onToast }) {
  const [mode, setMode] = useState('Continuous');
  const [blocks, setBlocks] = useState(() => Array.from({ length: 7 }, (_, day) => Array.from({ length: 24 }, (_, hour) => hour >= 7 && hour < 19 && day < 5 ? 'Continuous' : 'Disabled')));
  const modes = ['Continuous', 'Motion', 'Event', 'Disabled'];
  const paint = (day, hour) => setBlocks(current => current.map((row, rowIndex) => rowIndex === day ? row.map((value, hourIndex) => hourIndex === hour ? mode : value) : row));
  return <div className="schedule-layout"><Pane title="Schedules" className="filter-pane"><button className="filter-choice is-selected">Business Hours</button><button className="filter-choice">24 Hour Security</button><button className="filter-choice">Parking Overnight</button></Pane><section className="schedule-main"><div className="schedule-tools"><label>Schedule <input defaultValue="Business Hours"/></label><span>Mode</span>{modes.map(value => <button className={`mode-chip mode-${value.toLowerCase()}${mode === value ? ' is-active' : ''}`} key={value} onClick={() => setMode(value)}>{value}</button>)}<button onClick={() => onToast('Schedule copied in Demo Mode.')}>Copy schedule</button></div><div className="schedule-scroll"><div className="schedule-grid"><div className="schedule-corner">Day</div>{Array.from({ length: 24 }, (_, hour) => <div className="schedule-hour" key={hour}>{String(hour).padStart(2, '0')}</div>)}{['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].flatMap((day, index) => [<div className="schedule-day" key={`${day}-label`}>{day}</div>, ...blocks[index].map((value, hour) => <button key={`${day}-${hour}`} aria-label={`${day} ${hour}:00 ${value}`} className={`schedule-cell mode-${value.toLowerCase()}`} onClick={() => paint(index, hour)}/>)] )}</div></div><div className="schedule-footer">Drag or click time blocks to apply {mode.toLowerCase()} recording. Schedule changes are saved locally.</div></section></div>;
}

function StorageManagement() {
  const [selected, setSelected] = useState(nvrs[0].id);
  const volumes = nvrs.map((nvr, index) => ({ id: nvr.id, volume: `Volume ${index + 1}`, recorder: nvr.name, total: `${nvr.capacity} TB`, used: `${nvr.used} TB`, free: `${(nvr.capacity - nvr.used).toFixed(1)} TB`, retention: `${22 + index * 3} days`, health: index === 2 ? 'Warning' : 'Healthy', usedNumber: nvr.used, totalNumber: nvr.capacity }));
  const current = volumes.find(item => item.id === selected);
  return <div className="storage-workspace"><DataTable columns={[{ key: 'health', label: 'Status', render: value => <Status value={value}/> }, { key: 'volume', label: 'Volume' }, { key: 'recorder', label: 'Recorder' }, { key: 'total', label: 'Total Capacity' }, { key: 'used', label: 'Used Capacity' }, { key: 'free', label: 'Free Capacity' }, { key: 'retention', label: 'Retention' }, { key: 'health', label: 'Health' }]} rows={volumes} selected={selected} onSelect={row => setSelected(row.id)}/><Pane title="Disk Allocation" className="allocation-pane">{volumes.map(item => <div className="allocation-row" key={item.id}><span>{item.id}</span><div className="allocation-track"><i style={{ width: `${(item.usedNumber / item.totalNumber) * 100}%` }}/><b style={{ width: '4%' }}/></div><small>{item.used} used · {item.free} free</small></div>)}</Pane><Pane title="Volume Properties" className="inspector-pane"><PropertyRows rows={[["Volume", current?.volume], ['Recorder', current?.recorder], ['Capacity', current?.total], ['Retention', current?.retention], ['Health', current?.health], ['Overwrite', 'Enabled']]} /><div className="sparkline storage-history"><i/></div></Pane></div>;
}

function RecordingStorage({ onToast }) {
  const [section, setSection] = useState('Schedules');
  return <div className="recording-storage-workspace">
    <div className="recording-storage-tabs" role="tablist" aria-label="Recording and storage views">
      {['Schedules', 'Storage'].map(value => <button key={value} role="tab" aria-selected={section === value} className={section === value ? 'is-selected' : ''} onClick={() => setSection(value)}>{value}</button>)}
    </div>
    {section === 'Schedules' ? <ScheduleEditor onToast={onToast}/> : <StorageManagement/>}
  </div>;
}

function SettingsScreen({ onToast }) {
  const [section, setSection] = useState('General');
  const [saved, setSaved] = useState(false);
  const options = ['General', 'Live View', 'Playback', 'Recording', 'Network', 'Streaming', 'Notifications', 'Security', 'Advanced'];
  return <div className="settings-layout"><Pane title="CCTV Settings" className="filter-pane">{options.map(value => <button className={section === value ? 'filter-choice is-selected' : 'filter-choice'} key={value} onClick={() => setSection(value)}>{value}</button>)}</Pane><section className="settings-main"><div className="settings-section-title">{section}</div>{(section === 'General' ? [['Default Live View Layout', '2×2', 'select'], ['Default Stream Quality', 'Main stream', 'select'], ['Video Aspect Ratio', 'Auto', 'select'], ['Timestamp Format', 'YYYY-MM-DD HH:mm:ss', 'input'], ['Reconnect Interval', '10 seconds', 'number'], ['Playback Buffer', '3 seconds', 'number'], ['Default Export Format', 'MP4', 'select'], ['Recording Retention', '30 days', 'number'], ['Connection Timeout', '15 seconds', 'number']] : [['Enable', 'true', 'check'], ['Default mode', 'Automatic', 'select'], ['Timeout', '30 seconds', 'number']]).map(([label, value, type]) => <label className="setting-form-row" key={label}><span>{label}</span>{type === 'check' ? <input type="checkbox" defaultChecked/> : type === 'select' ? <select defaultValue={value}><option>{value}</option><option>Standard</option><option>High</option><option>Custom</option></select> : <input type={type === 'number' ? 'number' : 'text'} defaultValue={value}/>}</label>)}<div className="settings-action-bar"><button onClick={() => onToast('Defaults restored in this demo view.')}>Restore Defaults</button><span/><button onClick={() => setSaved(false)}>Cancel</button><button onClick={() => { setSaved(true); onToast('Settings saved locally.'); }}>Apply</button><button className="primary-button" onClick={() => { setSaved(true); onToast('Settings saved locally.'); }}>Save</button></div>{saved && <small className="saved-note">Settings saved locally.</small>}</section></div>;
}

function EventLogs() {
  const [selected, setSelected] = useState(eventLogs[0].id);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const rows = eventLogs.filter(item => (filter === 'All' || item.level === filter) && `${item.source} ${item.description} ${item.device}`.toLowerCase().includes(search.toLowerCase()));
  const event = eventLogs.find(item => item.id === selected);
  return <div className="logs-layout"><Pane title="Event Logs" className="filter-pane">{['All Events', 'System Events', 'Camera Events', 'Recording Events', 'Network Events', 'Storage Events', 'Analytics Events', 'User Activity'].map(value => <button className="filter-choice" key={value}>{value}</button>)}</Pane><section className="logs-main"><div className="table-toolbar"><SearchField value={search} onChange={setSearch} placeholder="Find in current log"/><select value={filter} onChange={event => setFilter(event.target.value)}>{['All', 'Information', 'Warning', 'Error'].map(value => <option key={value}>{value}</option>)}</select><span>{rows.length} events</span></div><DataTable columns={[{ key: 'level', label: 'Level', render: value => <Status value={value}/> }, { key: 'timestamp', label: 'Date & Time' }, { key: 'source', label: 'Source' }, { key: 'id', label: 'Event ID' }, { key: 'device', label: 'Camera / Device' }, { key: 'category', label: 'Category' }, { key: 'description', label: 'Description' }]} rows={rows} selected={selected} onSelect={row => setSelected(row.id)}/><Pane title="Event Details" className="event-detail-pane"><div className="property-tabs"><button className="is-selected">General</button><button>Details</button><button>Raw Data</button></div><PropertyRows rows={[["Level", event?.level], ['Source', event?.source], ['Event ID', event?.id], ['Date & Time', event?.timestamp], ['Device', event?.device], ['Message', event?.description]]}/></Pane></section><Pane title="Actions" className="inspector-pane"><button className="filter-choice">View Event Properties</button><button className="filter-choice">Copy Details</button><button className="filter-choice">Export Selected Event</button><button className="filter-choice">Create Filter</button><button className="filter-choice">Find Related Events</button></Pane></div>;
}

export default function CctvWorkspace({ activeItem, onToast, onProperties, onNavigate }) {
  const screen = activeItem.id;
  const [toast, setToast] = useState('');
  const [liveLayout, setLiveLayout] = useState('2×2');
  const [liveFeedsActive, setLiveFeedsActive] = useState(true);
  const [liveInspectorOpen, setLiveInspectorOpen] = useState(true);
  const showToast = message => { setToast(message); onToast?.(message); window.setTimeout(() => setToast(''), 2600); };
  const screenContent = {
    'live-view': <LiveView onToast={showToast} layout={liveLayout} setLayout={setLiveLayout} feedsActive={liveFeedsActive} showInspector={liveInspectorOpen} setShowInspector={setLiveInspectorOpen}/>,
    'video-wall': <VideoWall onToast={showToast}/>,
    'system-health': <CameraHealth onToast={showToast}/>,
    playback: <Playback onToast={showToast}/>,
    'smart-search': <Analytics onToast={showToast}/>,
    recordings: <Recordings onToast={showToast}/>,
    snapshots: <Snapshots/>,
    cameras: <Cameras onToast={showToast}/>,
    'camera-groups': <CameraGroups onToast={showToast}/>,
    recorders: <NvrDvr/>,
    'recording-and-storage': <RecordingStorage onToast={showToast}/>,
    'analytics-rules': <Analytics onToast={showToast}/>,
    'motion-detection': <MotionDetection onToast={showToast}/>,
    'recording-schedules': <ScheduleEditor onToast={showToast}/>,
    'storage-management': <StorageManagement/>,
    settings: <SettingsScreen onToast={showToast}/>,
    'event-logs': <EventLogs/>,
  }[screen];
  return <section className="cctv-workspace" aria-label={`${activeItem.label} CCTV workspace`}>
    <CommandBar screen={screen} onToast={showToast} onProperties={onProperties} onNavigate={onNavigate} liveLayout={liveLayout} setLiveLayout={setLiveLayout} liveFeedsActive={liveFeedsActive} setLiveFeedsActive={setLiveFeedsActive} liveInspectorOpen={liveInspectorOpen} setLiveInspectorOpen={setLiveInspectorOpen}/>
    <ScreenTab label={activeItem.label}/>
    <div className="cctv-screen-content">{screenContent ?? <div className="empty-workspace">This destination is unavailable in Demo Mode.</div>}</div>
    {toast && <div className="cctv-toast" role="status">{toast}</div>}
  </section>;
}
