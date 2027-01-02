import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import {
  Add20Regular, ArrowClockwise20Regular, ArrowRedo20Regular, ArrowUndo20Regular, Camera20Regular, CameraSwitch20Regular,
  CheckboxChecked20Regular, ChevronDown12Regular, DocumentArrowDown20Regular,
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
  'Add Camera': Add20Regular, 'Add Recorder': Add20Regular, 'New Schedule': Add20Regular, 'Discover Devices': Camera20Regular,
  Discover: Camera20Regular, Edit: Settings20Regular, 'Test Connection': CheckboxChecked20Regular, Restart: ArrowClockwise20Regular,
  'Copy Schedule': CameraSwitch20Regular, 'Apply to Cameras': Camera20Regular, Undo: ArrowUndo20Regular, Redo: ArrowRedo20Regular,
  Search: Search20Regular, Filter: Filter20Regular, Play: Play20Regular, Stop: Stop20Regular,
  Snapshot: Camera20Regular, Record: Record20Regular, Fullscreen: FullScreenMaximize20Regular,
  Export: DocumentArrowDown20Regular, Settings: Settings20Regular, Layout: Grid20Regular,
  'Start All': Play20Regular, 'Stop All': Stop20Regular, Audio: SpeakerMute20Regular,
  Inspector: Settings20Regular, 'Open Live View': Video20Regular, 'More Options': MoreHorizontal20Regular,
};

function CommandButton({ label, onClick, active = false, expanded, disabled = false, icon }) {
  const ref = useRevealHighlight();
  const Icon = icon ?? commandIcons[label] ?? CheckboxChecked20Regular;
  const tone = label.toLowerCase().replace(/[^a-z]+/g, '-').replace(/(^-|-$)/g, '');
  return <button ref={ref} className={`cctv-command-button command-${tone} reveal-surface${active ? ' is-active' : ''}`} title={label} aria-label={label} aria-expanded={expanded} disabled={disabled} onClick={onClick}>
    <Icon className="reveal-content" aria-hidden="true"/><span className="reveal-content">{label}</span>
  </button>;
}

function CommandBar({ screen, onToast, onProperties, onNavigate, liveLayout, setLiveLayout, liveFeedsActive, setLiveFeedsActive, liveInspectorOpen, setLiveInspectorOpen, contextualSelection, scheduleCommandState, healthAutoRefresh, setHealthAutoRefresh }) {
  const [toolsOpen, setToolsOpen] = useState(false);
  useEffect(() => setToolsOpen(false), [screen]);
  const controls = {
    'live-view': ['Layout', 'Start All', 'Stop All', 'Snapshot', 'Record', 'Audio', 'Fullscreen', 'Inspector'],
    'video-wall': ['Open Live View'],
    'camera-health': ['Refresh', 'Run Diagnostics', 'Filter', 'Export', 'Auto Refresh'],
    playback: ['Snapshot', 'Fullscreen'],
    'smart-search': [],
    recordings: ['Search', 'Filter', 'Play', 'Export', 'Protect Recording', 'Delete', 'Refresh'],
    snapshots: ['Open', 'Download', 'Export', 'Delete', 'View', 'Sort', 'Filter'],
    cameras: ['Add Camera', 'Discover Devices', 'Edit', 'Enable / Disable', 'Test Connection', 'Refresh'],
    'camera-groups': ['New Group', 'New Subgroup', 'Rename', 'Add Cameras', 'Remove Cameras', 'Delete'],
    recorders: ['Add Recorder', 'Discover', 'Edit', 'Test Connection', 'Restart', 'Refresh'],
    'video-analytics': ['Search Events', 'Date Range', 'Camera Filter', 'Event Type', 'Export', 'Analytics Rules'],
    'motion-detection': ['Select Camera', 'Add Region', 'Remove Region', 'Clear Regions', 'Test Detection', 'Save'],
    'storage-management': ['Add Storage', 'Refresh', 'Storage Settings', 'Retention Policy', 'Run Diagnostics'],
    'recording-and-storage': ['New Schedule', 'Copy Schedule', 'Apply to Cameras', 'Save', 'Undo', 'Redo', 'Refresh'],
    'recording-schedules': ['New Schedule', 'Copy Schedule', 'Apply to Cameras', 'Save', 'Undo', 'Redo', 'Refresh'],
    'system-health': ['Refresh', 'Run Diagnostics', 'Filter', 'Export', 'Auto Refresh'],
    settings: ['Restore Defaults', 'Apply', 'Cancel', 'Save'],
    'event-logs': ['Refresh', 'Filter Current Log', 'Find', 'Export Log', 'Clear Filters', 'Properties'],
  }[screen] ?? ['Refresh'];
  return <div className="cctv-command-bar" role="toolbar" aria-label="CCTV workspace commands">
    {controls.map(label => <Fragment key={label}>
      {screen === 'live-view' && label === 'Layout' ? <label className="command-layout-select"><Grid20Regular aria-hidden="true"/><span>Layout</span><select aria-label="Camera grid layout" value={liveLayout} onChange={event => setLiveLayout(event.target.value)}>{['Single', '2×2', '3×3', '4×4', '1+5', '1+7'].map(value => <option key={value}>{value}</option>)}</select></label> : <CommandButton label={label} disabled={(screen === 'cameras' && ['Edit', 'Enable / Disable', 'Test Connection'].includes(label) || screen === 'recorders' && ['Edit', 'Test Connection', 'Restart'].includes(label)) && !contextualSelection || ['recording-and-storage', 'recording-schedules'].includes(screen) && (scheduleCommandState.section === 'Storage' && ['New Schedule', 'Copy Schedule', 'Apply to Cameras', 'Save', 'Undo', 'Redo'].includes(label) || (label === 'Undo' && !scheduleCommandState.canUndo) || (label === 'Redo' && !scheduleCommandState.canRedo) || (label === 'Save' && !scheduleCommandState.dirty))} active={label === 'Inspector' && liveInspectorOpen || screen === 'system-health' && label === 'Auto Refresh' && healthAutoRefresh} icon={label === 'Fullscreen' ? FullScreenMaximize20Regular : undefined} onClick={() => {
        if (screen === 'cameras') { window.dispatchEvent(new CustomEvent('cctv-camera-command', { detail: label })); return; }
        if (screen === 'recorders') { window.dispatchEvent(new CustomEvent('cctv-recorder-command', { detail: label })); return; }
        if (screen === 'system-health') {
          if (label === 'Auto Refresh') setHealthAutoRefresh(value => !value);
          else window.dispatchEvent(new CustomEvent('cctv-health-command', { detail: label }));
          return;
        }
        if (['recording-and-storage', 'recording-schedules'].includes(screen)) { window.dispatchEvent(new CustomEvent('cctv-recording-storage-command', { detail: label })); return; }
        if (screen === 'live-view') {
          if (label === 'Start All') setLiveFeedsActive(true);
          else if (label === 'Stop All') setLiveFeedsActive(false);
          else if (label === 'Inspector') setLiveInspectorOpen(value => !value);
          else if (label === 'Snapshot') document.querySelector('.live-layout .demo-feed.is-selected .feed-hover-tools [aria-label="Capture snapshot"]')?.click();
          else if (label === 'Fullscreen') (document.querySelector('.live-layout .video-grid')?.requestFullscreen)?.call(document.querySelector('.live-layout .video-grid'));
          else if (label === 'Audio') onToast('Audio is muted in Demo Mode.');
          else onToast(`${label} is simulated in Demo Mode.`);
        } else if (screen === 'playback' && label === 'Snapshot') document.querySelector('.playback-layout .playback-feed .feed-hover-tools [aria-label="Capture snapshot"]')?.click();
        else if (screen === 'playback' && label === 'Fullscreen') {
          const feed = document.querySelector('.playback-layout .playback-feed');
          (feed?.requestFullscreen ?? feed?.webkitRequestFullscreen)?.call(feed);
        } else if (screen === 'video-wall' && label === 'Open Live View') onNavigate?.('/cctv/live-view');
        else if (label === 'Properties') onProperties?.();
        else if (label === 'Export' || label === 'Export Log') exportDemoCsv(screen, onToast);
        else onToast(`${label} is simulated in Demo Mode.`);
      }}/>} 
      {screen === 'live-view' && ['Layout', 'Stop All', 'Record', 'Fullscreen'].includes(label) && <span className="cctv-command-divider" aria-hidden="true"/>}
    </Fragment>)}
    <span className="cctv-command-spacer"/>
    {screen !== 'smart-search' && <div className="cctv-tools-anchor">
      <CommandButton label="More Options" icon={MoreHorizontal20Regular} active={toolsOpen} expanded={toolsOpen} onClick={() => setToolsOpen(open => !open)}/>
      {toolsOpen && <div className="cctv-tools-menu" role="menu" aria-label="Contextual CCTV tools">
        {screen === 'cameras' && <><button role="menuitem" onClick={() => { window.dispatchEvent(new CustomEvent('cctv-camera-command', { detail: 'Export' })); setToolsOpen(false); }}>Export camera list</button><button role="menuitem" onClick={() => { window.dispatchEvent(new CustomEvent('cctv-camera-command', { detail: 'Import' })); setToolsOpen(false); }}>Import cameras</button><hr/></>}
        {screen === 'recorders' && <><button role="menuitem" onClick={() => { window.dispatchEvent(new CustomEvent('cctv-recorder-command', { detail: 'Export' })); setToolsOpen(false); }}>Export recorder list</button><hr/></>}
        {screen === 'system-health' && <><button role="menuitem" onClick={() => { window.dispatchEvent(new CustomEvent('cctv-health-command', { detail: 'Thresholds' })); setToolsOpen(false); }}>Telemetry thresholds</button><hr/></>}
        {['recording-and-storage', 'recording-schedules'].includes(screen) && <><button role="menuitem" onClick={() => { window.dispatchEvent(new CustomEvent('cctv-schedule-utility', { detail: 'Copy Monday to weekdays' })); setToolsOpen(false); }}>Copy Monday to weekdays</button><button role="menuitem" onClick={() => { window.dispatchEvent(new CustomEvent('cctv-schedule-utility', { detail: 'Apply to weekends' })); setToolsOpen(false); }}>Apply to weekends</button><button role="menuitem" onClick={() => { window.dispatchEvent(new CustomEvent('cctv-schedule-utility', { detail: 'Clear schedule' })); setToolsOpen(false); }}>Clear schedule</button><hr/></>}
        {moduleNavigation.cctv.contextualRoutes.map(item => <button key={item.route} role="menuitem" onClick={() => { onNavigate(`/cctv/${item.route}`); setToolsOpen(false); }}>{item.label}</button>)}
      </div>}
    </div>}
  </div>;
}

function exportDemoCsv(screen, onToast, sourceRows) {
  const rows = sourceRows ?? (screen === 'event-logs' ? eventLogs : screen === 'recordings' || screen === 'playback' ? recordings : screen === 'snapshots' ? snapshots : screen === 'video-analytics' || screen === 'smart-search' ? analyticsEvents : demoCameras);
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

function Pane({ title, children, className = '', actions, style }) {
  return <section className={`cctv-pane ${className}`} style={style}>
    {title && <header className="cctv-pane-header"><span>{title}</span>{actions}</header>}
    {children}
  </section>;
}

function SearchField({ value, onChange, placeholder = 'Search' }) {
  return <label className="cctv-search"><Search20Regular aria-hidden="true"/><input value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder}/></label>;
}

function DataTable({ columns, rows, selected, selectedIds, onSelect, onContextMenu, rowKey = 'id', compact = false, className = '' }) {
  const [sort, setSort] = useState({ key: '', direction: 1 });
  const sorted = useMemo(() => {
    if (!sort.key) return rows;
    return [...rows].sort((a, b) => String(a[sort.key] ?? '').localeCompare(String(b[sort.key] ?? ''), undefined, { numeric: true }) * sort.direction);
  }, [rows, sort]);
  return <div className={`data-table-wrap${compact ? ' is-compact' : ''}`}><table className={`cctv-data-table ${className}`}>
    <thead><tr>{columns.map(column => <th key={column.key} style={column.width ? { width: column.width } : undefined}>{column.sortable === false ? column.label : <button onClick={() => setSort(current => ({ key: column.key, direction: current.key === column.key ? -current.direction : 1 }))}>{column.label}<span className="sort-mark">{sort.key === column.key ? (sort.direction > 0 ? '▲' : '▼') : ''}</span></button>}</th>)}</tr></thead>
    <tbody>{sorted.map(row => <tr key={row[rowKey]} className={selected === row[rowKey] || selectedIds?.includes(row[rowKey]) ? 'is-selected' : ''} onClick={() => onSelect?.(row)} onContextMenu={event => onContextMenu?.(event, row)}>{columns.map(column => <td key={column.key}>{column.render ? column.render(row[column.key], row) : row[column.key]}</td>)}</tr>)}
      {!sorted.length && <tr><td className="table-empty" colSpan={columns.length}>No matching records.</td></tr>}
    </tbody>
  </table></div>;
}

function Status({ value }) {
  const kind = String(value).toLowerCase().replaceAll(' ', '-');
  return <span className={`status-label status-${kind}`}><i/>{value}</span>;
}

function CameraTree({ onChoose, selectedId, searchable = true, paneStyle }) {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(() => Object.fromEntries(cctvBuildings.map(building => [building.name, false])));
  const filtered = camerasForSearch(search);
  return <Pane title="Camera Explorer" className="explorer-pane" style={paneStyle}>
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

function cameraGridCount(layout) {
  return layout === 'Single' ? 1 : layout === '2×2' ? 4 : layout === '3×3' ? 9 : layout === '4×4' ? 16 : layout === '1+5' ? 6 : 8;
}

function LiveView({ onToast, layout, setLayout, feedsActive, showInspector, setShowInspector, selectedCameraId, setSelectedCameraId, assignments, setAssignments }) {
  const count = cameraGridCount(layout);
  return <div className="live-layout">
    <CameraTree selectedId={selectedCameraId} onChoose={camera => setSelectedCameraId(camera.id)}/>
    <section className="live-center">
      <div className={`video-grid grid-${count}`}>
        {Array.from({ length: count }, (_, index) => {
          const camera = demoCameras.find(item => item.id === assignments[index]);
          return <DemoFeed key={index} camera={camera} active={feedsActive} selected={camera?.id === selectedCameraId} onClick={() => camera && setSelectedCameraId(camera.id)} onDrop={event => { const id = event.dataTransfer.getData('text/camera-id'); if (id) setAssignments(current => current.map((value, slot) => slot === index ? id : value)); }}/>
        })}
      </div>
    </section>
    {showInspector && <Pane title="Camera Inspector" className="inspector-pane"><CameraInspector camera={demoCameras.find(camera => camera.id === selectedCameraId)} onToast={onToast}/></Pane>}
  </div>;
}

function CameraInspector({ camera, onToast }) {
  if (!camera) return <div className="inspector-empty">Select a camera.</div>;
  return <div className="inspector-sections"><details><summary>Camera Information</summary><PropertyRows rows={[["Name", camera.name], ['ID', camera.id], ['Location', camera.location], ['Type', camera.type], ['Status', camera.status]]}/></details><details><summary>PTZ Controls</summary>{camera.type === 'PTZ' ? <PTZController onToast={onToast}/> : <div className="muted-help">PTZ controls are available for PTZ cameras.</div>}</details><details><summary>Presets</summary><button className="text-button" onClick={() => onToast('Preset action simulated.')}>Home · Entrance · Parking</button></details><details><summary>Stream Settings</summary><PropertyRows rows={[["Resolution", camera.resolution], ['Frame rate', `${camera.fps} FPS`], ['Bitrate', `${camera.bitrate.toFixed(1)} Mbps`]]}/></details></div>;
}

function PropertyRows({ rows }) { return <dl className="property-rows">{rows.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>; }

function ControlRoomDisplays({ layout, setLayout, assignments, setAssignments, selectedCameraId, setSelectedCameraId }) {
  const count = cameraGridCount(layout);
  const visibleCameras = assignments.slice(0, count).map(id => demoCameras.find(camera => camera.id === id)).filter(Boolean);
  return <div className="video-wall-layout control-room-layout"><CameraTree selectedId={selectedCameraId} onChoose={camera => setSelectedCameraId(camera.id)}/><section className="wall-center"><div className="wall-purpose-note"><strong>Manage what appears in Live View</strong><span>Choose a grid, then drag cameras from Camera Explorer onto the preview slots. Changes update Live View immediately.</span></div><div className="wall-display-context"><label>Live View layout <select value={layout} onChange={event => setLayout(event.target.value)}>{['Single', '2×2', '3×3', '4×4', '1+5', '1+7'].map(value => <option key={value}>{value}</option>)}</select></label><span>{visibleCameras.length} cameras shown</span></div><div className={`video-grid grid-${count} control-room-preview`}>{Array.from({ length: count }, (_, index) => { const camera = demoCameras.find(item => item.id === assignments[index]); return <DemoFeed key={index} camera={camera} selected={camera?.id === selectedCameraId} onClick={() => camera && setSelectedCameraId(camera.id)} onDrop={event => { const id = event.dataTransfer.getData('text/camera-id'); if (id) { setAssignments(current => current.map((value, slot) => slot === index ? id : value)); setSelectedCameraId(id); } }}/>; })}</div></section><Pane title="Live View settings" className="inspector-pane"><PropertyRows rows={[['Layout', layout], ['Visible cameras', visibleCameras.length], ['Selected camera', demoCameras.find(camera => camera.id === selectedCameraId)?.name ?? 'None']]}/><p className="control-room-help">Drop a camera onto a preview slot to replace it.</p><button className="panel-button" onClick={() => setAssignments(demoCameras.slice(0, 16).map(camera => camera.id))}>Reset camera order</button></Pane></div>;
}

const defaultHealthThresholds = { minFps: 15, minBitrate: 0.5, maxLatency: 80, maxPacketLoss: 1 };
function readHealthThresholds() {
  try { const saved = JSON.parse(localStorage.getItem('elv.cctv.health-thresholds')); return { ...defaultHealthThresholds, ...saved }; } catch { return defaultHealthThresholds; }
}
function readHealthDevices() {
  let cameraRows = demoCameras;
  let recorderRows = nvrs;
  try { const value = JSON.parse(localStorage.getItem('elv.cctv.cameras')); if (Array.isArray(value)) cameraRows = value; } catch { /* keep current demo data */ }
  try { const value = JSON.parse(localStorage.getItem('elv.cctv.recorders')); if (Array.isArray(value)) recorderRows = value; } catch { /* keep current demo data */ }
  const cameras = cameraRows.map(camera => ({ ...camera, building: camera.building, deviceType: 'Camera', deviceModel: camera.model, resolution: camera.resolution }));
  const recorderLocations = ['Administration Building', 'Operations Building', 'Parking Complex', 'Warehouse'];
  const recorders = recorderRows.map((recorder, index) => ({ ...recorder, name: recorder.name, building: recorder.building ?? recorderLocations[index] ?? 'Location unavailable', deviceType: 'Recorder', location: recorder.location ?? recorderLocations[index] ?? 'Location unavailable', fps: null, bitrate: null, latency: null, packetLoss: null, uptime: null, lastSeen: recorder.lastSeen ?? null, deviceModel: recorder.model }));
  return [...cameras, ...recorders];
}

function CameraHealth({ onToast, autoRefresh }) {
  const [devices, setDevices] = useState(readHealthDevices);
  const [filter, setFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All types');
  const [locationFilter, setLocationFilter] = useState('All locations');
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [diagnosticOpen, setDiagnosticOpen] = useState(false);
  const [showAllIssues, setShowAllIssues] = useState(false);
  const [thresholdOpen, setThresholdOpen] = useState(false);
  const [thresholds, setThresholds] = useState(readHealthThresholds);
  const [thresholdDraft, setThresholdDraft] = useState(thresholds);
  const [lastUpdated, setLastUpdated] = useState(() => new Date());
  const devicesRef = useRef(devices);
  useEffect(() => { devicesRef.current = devices; }, [devices]);
  const refresh = () => { setDevices(readHealthDevices()); setLastUpdated(new Date()); };
  useEffect(() => {
    const onCommand = event => {
      if (event.detail === 'Refresh') refresh();
      if (event.detail === 'Run Diagnostics') setDiagnosticOpen(true);
      if (event.detail === 'Filter') setFiltersOpen(value => !value);
      if (event.detail === 'Export') exportDemoCsv('system-health', onToast, devicesRef.current);
      if (event.detail === 'Thresholds') { setThresholdDraft(thresholds); setThresholdOpen(true); }
    };
    window.addEventListener('cctv-health-command', onCommand);
    return () => window.removeEventListener('cctv-health-command', onCommand);
  }, [onToast, thresholds]);
  useEffect(() => {
    if (!autoRefresh) return undefined;
    const timer = window.setInterval(() => { setDevices(readHealthDevices()); setLastUpdated(new Date()); }, 30000);
    return () => window.clearInterval(timer);
  }, [autoRefresh]);
  const counts = useMemo(() => devices.reduce((result, item) => { const status = item.status; result.total += 1; if (status === 'Online') result.online += 1; else if (status === 'Offline') result.offline += 1; else if (status === 'Warning') result.warning += 1; else if (status === 'Maintenance') result.maintenance += 1; return result; }, { total: 0, online: 0, offline: 0, warning: 0, maintenance: 0 }), [devices]);
  const locations = useMemo(() => [...new Set(devices.map(item => item.building ?? item.location).filter(Boolean))].sort(), [devices]);
  const issues = useMemo(() => devices.flatMap(item => {
    if (item.status === 'Offline') return [{ ...item, severity: 'Critical', problem: 'Device is offline', detected: item.lastSeen }];
    if (item.status === 'Warning') return [{ ...item, severity: 'Warning', problem: Number(item.packetLoss) > 0 ? `Packet loss ${Number(item.packetLoss).toFixed(1)}%` : 'Device reports a warning', detected: item.lastSeen }];
    if (item.status !== 'Maintenance' && item.fps != null && item.fps > 0 && item.fps < thresholds.minFps) return [{ ...item, severity: 'Warning', problem: `Low frame rate · ${item.fps} FPS`, detected: item.lastSeen }];
    if (item.bitrate != null && item.bitrate < thresholds.minBitrate && item.status !== 'Offline') return [{ ...item, severity: 'Warning', problem: `Low bitrate · ${Number(item.bitrate).toFixed(1)} Mbps`, detected: item.lastSeen }];
    if (item.latency != null && item.latency > thresholds.maxLatency) return [{ ...item, severity: 'Warning', problem: `Elevated latency · ${item.latency} ms`, detected: item.lastSeen }];
    if (item.packetLoss != null && item.packetLoss > thresholds.maxPacketLoss && item.status !== 'Warning') return [{ ...item, severity: 'Warning', problem: `Packet loss ${Number(item.packetLoss).toFixed(1)}%`, detected: item.lastSeen }];
    return [];
  }).sort((a, b) => (a.severity === 'Critical' ? -1 : 1) - (b.severity === 'Critical' ? -1 : 1)), [devices, thresholds]);
  const rows = devices.filter(item => (filter === 'All' || item.status === filter) && (typeFilter === 'All types' || item.deviceType === typeFilter) && (locationFilter === 'All locations' || (item.building ?? item.location) === locationFilter) && `${item.name} ${item.id} ${item.ip ?? ''} ${item.location ?? ''}`.toLowerCase().includes(search.toLowerCase()));
  const device = devices.find(item => item.id === selected);
  const metric = (value, unit, threshold, higherIsBad = true) => {
    if (value == null || value === '') return <span className="health-unavailable" title="Telemetry unavailable">—</span>;
    const abnormal = higherIsBad ? Number(value) > threshold : Number(value) < threshold;
    return <span className={`health-metric${abnormal ? ' is-abnormal' : ''}`}>{value}{unit}</span>;
  };
  const columns = [
    { key: 'status', label: 'Status', width: '8%', render: value => <Status value={value}/> },
    { key: 'name', label: 'Device name', width: '12%' },
    { key: 'id', label: 'Device ID', width: '8%' },
    { key: 'deviceType', label: 'Type', width: '7%' },
    { key: 'location', label: 'Location', width: '13%' },
    { key: 'ip', label: 'IP address', width: '9%', render: value => value ?? '—' },
    { key: 'fps', label: 'FPS', width: '5%', render: value => metric(value, '', thresholds.minFps, false) },
    { key: 'bitrate', label: 'Bitrate', width: '7%', render: value => metric(value == null ? null : Number(value).toFixed(1), ' Mbps', thresholds.minBitrate, false) },
    { key: 'latency', label: 'Latency', width: '7%', render: value => metric(value, ' ms', thresholds.maxLatency) },
    { key: 'packetLoss', label: 'Packet loss', width: '8%', render: value => metric(value, '%', thresholds.maxPacketLoss) },
    { key: 'uptime', label: 'Uptime', width: '8%', render: value => value ?? '—' },
    { key: 'lastSeen', label: 'Last seen', width: '8%', render: value => value ?? '—' },
  ];
  const openDiagnostics = () => setDiagnosticOpen(true);
  return <div className="health-workspace system-health-workspace">
    <div className="health-overview"><div className="health-counts"><strong>{counts.total} monitored devices</strong><span><i className="health-dot is-online"/>{counts.online} online</span><span><i className="health-dot is-offline"/>{counts.offline} offline</span><span><i className="health-dot is-warning"/>{counts.warning} warning</span><span><i className="health-dot is-maintenance"/>{counts.maintenance} maintenance</span><small>Scope · Cameras and recorders</small></div><div className="health-distribution" role="img" aria-label={`${counts.online} online, ${counts.offline} offline, ${counts.warning} warning, ${counts.maintenance} under maintenance`}>{counts.online > 0 && <i className="is-online" style={{ width: `${counts.online / Math.max(counts.total, 1) * 100}%` }}/ >}{counts.offline > 0 && <i className="is-offline" style={{ width: `${counts.offline / Math.max(counts.total, 1) * 100}%` }}/ >}{counts.warning > 0 && <i className="is-warning" style={{ width: `${counts.warning / Math.max(counts.total, 1) * 100}%` }}/ >}{counts.maintenance > 0 && <i className="is-maintenance" style={{ width: `${counts.maintenance / Math.max(counts.total, 1) * 100}%` }}/>}</div><div className="health-updated">Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}{autoRefresh && <span> · Auto refresh 30s</span>}</div></div>
    <section className="health-issues-section" aria-label="Problems requiring attention"><header><strong>Needs attention</strong><span>{issues.length} {issues.length === 1 ? 'issue' : 'issues'}</span>{issues.length > 3 && <button className="health-issues-toggle" onClick={() => setShowAllIssues(value => !value)}>{showAllIssues ? 'Show fewer' : `Show ${issues.length - 3} more`}</button>}</header>{issues.length ? <><div className="health-issues-columns" aria-hidden="true"><span>Device name</span><span>Device ID</span><span>Type</span><span>Location</span><span>Problem</span><span>Severity</span><span>Last detected</span></div><div className="health-issues-list">{issues.slice(0, showAllIssues ? 6 : 3).map(issue => <button key={issue.id} className={`health-issue-row${issue.severity === 'Critical' ? ' is-critical' : ''}`} onClick={() => setSelected(issue.id)}><span className="health-issue-name" title={issue.name}>{issue.name}</span><span className="health-issue-id">{issue.id}</span><span>{issue.deviceType}</span><span className="health-issue-location" title={issue.location}>{issue.building ?? issue.location}</span><span className="health-issue-problem" title={issue.problem}>{issue.problem}</span><span className={`health-issue-severity ${issue.severity.toLowerCase()}`}>{issue.severity}</span><small className="health-issue-time">{issue.detected ?? 'Time unavailable'}</small></button>)}</div></> : <div className="health-no-issues">No reported issues in the current device data.</div>}</section>
    {filtersOpen && <div className="system-health-filters"><SearchField value={search} onChange={setSearch} placeholder="Find a device"/><select aria-label="Device type" value={typeFilter} onChange={event => setTypeFilter(event.target.value)}>{['All types', 'Camera', 'Recorder'].map(value => <option key={value}>{value}</option>)}</select><select aria-label="Location" value={locationFilter} onChange={event => setLocationFilter(event.target.value)}><option>All locations</option>{locations.map(value => <option key={value}>{value}</option>)}</select><select aria-label="Health status" value={filter} onChange={event => setFilter(event.target.value)}>{['All', 'Online', 'Offline', 'Warning', 'Maintenance'].map(value => <option key={value}>{value}</option>)}</select><span>{rows.length} devices</span></div>}
    <div className="health-table-heading"><strong>Device diagnostics</strong><span>Choose a device to inspect its status and available telemetry.</span></div>
    <DataTable columns={columns} rows={rows} selected={selected} onSelect={row => setSelected(row.id)} className="health-diagnostics-table"/>
    {device && <aside className="health-detail-drawer" aria-label={`${device.name} diagnostics`}><header><span>Device details</span><button aria-label="Close device details" onClick={() => setSelected(null)}>×</button></header><div className="health-detail-title"><div><strong>{device.name}</strong><small>{device.id} · {device.deviceType}</small></div><Status value={device.status}/></div><button className="health-run-device" onClick={openDiagnostics}>Run diagnostics</button><details className="health-detail-section" open><summary>Connection</summary><PropertyRows rows={[["State", device.status], ['IP address', device.ip ?? 'Unavailable'], ['Last seen', device.lastSeen ?? 'Unavailable'], ['Last successful communication', device.status === 'Online' ? device.lastSeen ?? 'Unavailable' : 'Unavailable'], ['Location', device.location ?? 'Unavailable']]}/></details><details className="health-detail-section"><summary>Streaming performance</summary><PropertyRows rows={[["Frame rate", device.fps == null ? 'Unavailable' : `${device.fps} FPS`], ['Bitrate', device.bitrate == null ? 'Unavailable' : `${Number(device.bitrate).toFixed(1)} Mbps`], ['Resolution', device.resolution ?? 'Unavailable'], ['Stream stability', device.status === 'Online' ? 'Online status reported' : 'Unavailable']]}/></details><details className="health-detail-section"><summary>Network performance</summary><PropertyRows rows={[["Latency", device.latency == null ? 'Unavailable' : `${device.latency} ms`], ['Packet loss', device.packetLoss == null ? 'Unavailable' : `${Number(device.packetLoss).toFixed(1)}%`], ['Historical telemetry', 'No history available']]}/></details><details className="health-detail-section"><summary>Device information</summary><PropertyRows rows={[["Manufacturer", device.manufacturer ?? 'Unavailable'], ['Model', device.deviceModel ?? 'Unavailable'], ['Firmware', device.firmware ?? 'Unavailable'], ['Uptime', device.uptime ?? 'Unavailable']]}/></details><details className="health-detail-section"><summary>Recent issues</summary>{issues.filter(item => item.id === device.id).length ? issues.filter(item => item.id === device.id).map(item => <div key={item.id} className="health-detail-issue"><Status value={item.severity}/><span>{item.problem}</span><small>{item.detected ?? 'Detection time unavailable'}</small></div>) : <p className="health-no-device-issues">No active issue is reported for this device.</p>}</details></aside>}
    {diagnosticOpen && <div className="dialog-shade"><div className="fluent-dialog health-diagnostic-dialog" role="dialog" aria-modal="true" aria-labelledby="health-diagnostic-title"><header id="health-diagnostic-title">Diagnostics unavailable</header><p>A CCTV device service isn’t connected in this preview, so live tests can’t run.</p><div className="health-diagnostic-note">Connection, network, stream and recording checks need a connected device.</div><footer><button className="primary-button" onClick={() => setDiagnosticOpen(false)}>Close</button></footer></div></div>}
    {thresholdOpen && <div className="dialog-shade"><div className="fluent-dialog health-threshold-dialog" role="dialog" aria-modal="true" aria-labelledby="health-threshold-title"><header id="health-threshold-title">Telemetry thresholds</header><p>Values below or above these limits are highlighted for cameras with available telemetry.</p>{[['minFps', 'Minimum frame rate', 'FPS'], ['minBitrate', 'Minimum bitrate', 'Mbps'], ['maxLatency', 'Maximum latency', 'ms'], ['maxPacketLoss', 'Maximum packet loss', '%']].map(([key, label, unit]) => <label key={key}><span>{label}</span><input type="number" min="0" step="0.1" value={thresholdDraft[key]} onChange={event => setThresholdDraft(current => ({ ...current, [key]: Number(event.target.value) }))}/><small>{unit}</small></label>)}<footer><button onClick={() => setThresholdOpen(false)}>Cancel</button><button className="primary-button" onClick={() => { setThresholds(thresholdDraft); localStorage.setItem('elv.cctv.health-thresholds', JSON.stringify(thresholdDraft)); setThresholdOpen(false); }}>Save thresholds</button></footer></div></div>}
  </div>;
}

function Playback({ onToast }) {
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(38);
  const [speed, setSpeed] = useState('1×');
  const [camera, setCamera] = useState(demoCameras[0]);
  const [explorerWidth, setExplorerWidth] = useState(() => {
    const saved = Number(localStorage.getItem('elv.cctv.playback-explorer-width'));
    return Number.isFinite(saved) && saved >= 180 && saved <= 440 ? saved : 280;
  });
  const [resizing, setResizing] = useState(false);
  const resizeStart = useRef(null);
  useEffect(() => localStorage.setItem('elv.cctv.playback-explorer-width', String(explorerWidth)), [explorerWidth]);
  const beginResize = event => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    resizeStart.current = { x: event.clientX, width: explorerWidth };
    setResizing(true);
  };
  const resize = event => {
    if (!resizeStart.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    setExplorerWidth(Math.max(180, Math.min(440, resizeStart.current.width + event.clientX - resizeStart.current.x)));
  };
  const stopResize = event => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    resizeStart.current = null;
    setResizing(false);
  };
  const adjustWidth = event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    setExplorerWidth(value => Math.max(180, Math.min(440, value + (event.key === 'ArrowRight' ? 16 : -16))));
  };
  return <div className="playback-layout"><CameraTree selectedId={camera.id} onChoose={setCamera} paneStyle={{ width: `${explorerWidth}px`, flexBasis: `${explorerWidth}px` }}/><div className={`playback-resize-handle${resizing ? ' is-resizing' : ''}`} role="separator" aria-label="Resize Camera Explorer" aria-orientation="vertical" aria-valuemin={180} aria-valuemax={440} aria-valuenow={explorerWidth} tabIndex={0} onPointerDown={beginResize} onPointerMove={resize} onPointerUp={stopResize} onPointerCancel={stopResize} onKeyDown={adjustWidth} onDoubleClick={() => setExplorerWidth(280)}/><section className="playback-center"><div className="playback-feed"><DemoFeed camera={camera}/></div><Pane title="Recording Timeline" className="timeline-pane"><div className="timeline-date">2026-12-29 <button>‹ Previous day</button><button>Next day ›</button></div><div className="timeline-ruler">{Array.from({ length: 13 }, (_, index) => <span key={index}>{String(index * 2).padStart(2, '0')}:00</span>)}</div>{[camera, demoCameras[1], demoCameras[2]].map((item, row) => <div className="timeline-track" key={item.id}><span>{item.name}</span><div className="track-bars"><i className="segment continuous" style={{ left: '3%', width: '31%' }}/><i className="segment motion" style={{ left: `${38 + row * 4}%`, width: '12%' }}/><i className="segment event" style={{ left: '69%', width: '8%' }}/><i className="segment gap" style={{ left: '82%', width: '7%' }}/></div></div>)}<input aria-label="Playback timeline" className="playback-range" type="range" min="0" max="100" value={position} onChange={event => setPosition(Number(event.target.value))}/><div className="playback-controls"><button onClick={() => setPosition(Math.max(0, position - 1))}>|◀</button><button onClick={() => setPosition(Math.max(0, position - 12))}>◀◀</button><button className="play-main" onClick={() => setPlaying(value => !value)}>{playing ? 'Pause' : 'Play'}</button><button onClick={() => setPosition(Math.min(100, position + 12))}>▶▶</button><button onClick={() => setPosition(Math.min(100, position + 1))}>▶|</button><select value={speed} onChange={event => setSpeed(event.target.value)}>{['0.25×', '0.5×', '1×', '2×', '4×', '8×', '16×'].map(value => <option key={value}>{value}</option>)}</select><span>09:42:{String(Math.round(position * 0.6)).padStart(2, '0')}</span></div></Pane></section></div>;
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

function Cameras({ onToast, onSelectionChange, onNavigate }) {
  const [rows, setRows] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem('elv.cctv.cameras')); return Array.isArray(saved) ? saved : demoCameras; }
    catch { return demoCameras; }
  });
  const [selectedIds, setSelectedIds] = useState([]);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('All locations');
  const [manufacturer, setManufacturer] = useState('All manufacturers');
  const [connection, setConnection] = useState('All statuses');
  const [recording, setRecording] = useState('All recording');
  const [advancedType, setAdvancedType] = useState('All types');
  const [density, setDensity] = useState('Compact');
  const [contextMenu, setContextMenu] = useState(null);
  const [name, setName] = useState('');
  const [ip, setIp] = useState('10.24.30.90');
  const [importInput, setImportInput] = useState(null);
  const unique = key => [...new Set(rows.map(camera => camera[key]).filter(Boolean))].sort();
  useEffect(() => { localStorage.setItem('elv.cctv.cameras', JSON.stringify(rows)); }, [rows]);
  useEffect(() => { onSelectionChange?.(selectedIds.length > 0); }, [selectedIds, onSelectionChange]);
  useEffect(() => {
    const handleCommand = event => {
      const command = event.detail;
      const active = rows.find(camera => camera.id === selectedIds[0]);
      if (command === 'Add Camera') { setName(''); setIp('10.24.30.90'); setDialog('Add Camera'); }
      else if (command === 'Discover Devices') setDialog('Discover Devices');
      else if (command === 'Edit' && active) setDialog('Camera Configuration');
      else if (command === 'Enable / Disable' && selectedIds.length) {
        setRows(current => current.map(camera => selectedIds.includes(camera.id) ? { ...camera, enabled: camera.enabled === false } : camera));
        onToast(`Updated enabled state for ${selectedIds.length} camera${selectedIds.length === 1 ? '' : 's'}.`);
      } else if (command === 'Test Connection' && active) onToast(`Connection test completed for ${active.name} in Demo Mode.`);
      else if (command === 'Refresh') onToast('Camera inventory refreshed from local demo data.');
      else if (command === 'Export') exportDemoCsv('cameras', onToast, rows);
      else if (command === 'Import') importInput?.click();
    };
    window.addEventListener('cctv-camera-command', handleCommand);
    return () => window.removeEventListener('cctv-camera-command', handleCommand);
  }, [rows, selectedIds, onToast, importInput]);
  const active = rows.find(camera => camera.id === selectedIds[0]);
  const filtered = rows.filter(camera =>
    (!search || `${camera.name} ${camera.id} ${camera.ip} ${camera.location} ${camera.manufacturer} ${camera.model}`.toLowerCase().includes(search.toLowerCase()))
    && (location === 'All locations' || camera.building === location)
    && (manufacturer === 'All manufacturers' || camera.manufacturer === manufacturer)
    && (connection === 'All statuses' || camera.status === connection)
    && (recording === 'All recording' || camera.recording === recording)
    && (advancedType === 'All types' || camera.type === advancedType));
  const summary = { total: rows.length, online: rows.filter(camera => camera.status === 'Online').length, offline: rows.filter(camera => camera.status === 'Offline').length, warning: rows.filter(camera => camera.status === 'Warning').length };
  const filters = [
    ['Location', location, 'All locations', setLocation], ['Manufacturer', manufacturer, 'All manufacturers', setManufacturer],
    ['Status', connection, 'All statuses', setConnection], ['Recording', recording, 'All recording', setRecording], ['Type', advancedType, 'All types', setAdvancedType],
  ];
  const activeFilters = filters.filter(([, value, initial]) => value !== initial);
  const columns = [
    { key: 'status', label: 'Status', width: '8.5%', render: value => <Status value={value}/> },
    { key: 'name', label: 'Camera name', width: '18%', render: (value, row) => <span className="camera-name-cell"><strong>{value}</strong><small>{row.id}</small></span> },
    { key: 'manufacturer', label: 'Manufacturer / model', width: '16%', render: (value, row) => `${value} · ${row.model}` },
    { key: 'ip', label: 'IP address', width: '12%' },
    { key: 'location', label: 'Location', width: '22%', render: (value, row) => <span title={value}>{row.building} · {row.floor} · {value.split(' · ').at(-1)}</span> },
    { key: 'recording', label: 'Recording', width: '12%', render: value => <span className={`camera-recording recording-${value.toLowerCase()}`}>{value}</span> },
    { key: 'actions', label: 'Actions', sortable: false, width: '5%', render: (_, row) => <div className="camera-row-action-wrap"><button className="camera-row-action" aria-label={`Actions for ${row.name}`} title="Camera actions" onClick={event => { event.stopPropagation(); setContextMenu(current => current?.id === row.id ? null : { id: row.id, x: event.clientX, y: event.clientY }); }}>···</button></div> },
  ];
  const chooseRow = row => { setSelectedIds([row.id]); setInspectorOpen(true); };
  const toggleOne = (id, checked) => setSelectedIds(current => checked ? [...new Set([...current, id])] : current.filter(value => value !== id));
  const visibleSelected = filtered.length > 0 && filtered.every(camera => selectedIds.includes(camera.id));
  const selectionColumn = { key: '__select', sortable: false, label: <input type="checkbox" aria-label="Select visible cameras" checked={visibleSelected} onClick={event => event.stopPropagation()} onChange={event => setSelectedIds(current => event.target.checked ? [...new Set([...current, ...filtered.map(camera => camera.id)])] : current.filter(id => !filtered.some(camera => camera.id === id)))}/>, width: '3.5%', render: (_, row) => <input type="checkbox" aria-label={`Select ${row.name}`} checked={selectedIds.includes(row.id)} onClick={event => event.stopPropagation()} onChange={event => toggleOne(row.id, event.target.checked)}/> };
  const saveCamera = updates => {
    if (dialog === 'Add Camera') {
      if (!name.trim() || !/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) { onToast('Enter a camera name and a valid IPv4 address.'); return; }
      const nextId = `CAM-${String(Math.max(0, ...rows.map(camera => Number(camera.id.replace('CAM-', '')))) + 1).padStart(3, '0')}`;
      const camera = { ...demoCameras[0], id: nextId, name: name.trim(), ip, status: 'Online', enabled: true };
      setRows(current => [...current, camera]); setSelectedIds([nextId]); setInspectorOpen(true);
    } else if (active) setRows(current => current.map(camera => camera.id === active.id ? { ...camera, ...updates } : camera));
    setDialog(null); onToast(`${dialog} saved locally in Demo Mode.`);
  };
  const importCsv = async file => {
    if (!file) return;
    const text = await file.text();
    const lines = text.trim().split(/\r?\n/);
    const headers = (lines.shift() ?? '').split(',').map(value => value.trim().replace(/^"|"$/g, '').toLowerCase());
    const idIndex = headers.indexOf('id'); const nameIndex = headers.indexOf('name'); const ipIndex = headers.indexOf('ip');
    if (nameIndex < 0 || ipIndex < 0) { onToast('CSV needs name and ip columns.'); return; }
    const added = lines.map(line => line.split(',').map(value => value.trim().replace(/^"|"$/g, ''))).filter(values => values[nameIndex] && values[ipIndex] && /^\d{1,3}(\.\d{1,3}){3}$/.test(values[ipIndex])).map(values => ({ ...demoCameras[0], id: values[idIndex] || '', name: values[nameIndex], ip: values[ipIndex], status: 'Online' }));
    setRows(current => { const existing = new Set(current.map(camera => camera.id)); const uniqueRows = added.filter(camera => !camera.id || !existing.has(camera.id)); return [...current, ...uniqueRows.map((camera, index) => camera.id ? camera : { ...camera, id: `CAM-${String(current.length + index + 1).padStart(3, '0')}` })]; });
    onToast(`Imported ${added.length} camera row${added.length === 1 ? '' : 's'} into local demo data.`);
  };
  return <div className={`device-workspace camera-inventory${inspectorOpen && active ? ' has-inspector' : ''}`} onClick={() => contextMenu && setContextMenu(null)}>
    <div className="camera-inventory-toolbar">
      <SearchField value={search} onChange={setSearch} placeholder="Search cameras by name, ID, IP or location"/>
      <select aria-label="Location filter" value={location} onChange={event => setLocation(event.target.value)}><option>All locations</option>{unique('building').map(value => <option key={value}>{value}</option>)}</select>
      <select aria-label="Manufacturer filter" value={manufacturer} onChange={event => setManufacturer(event.target.value)}><option>All manufacturers</option>{unique('manufacturer').map(value => <option key={value}>{value}</option>)}</select>
      <select aria-label="Connection status filter" value={connection} onChange={event => setConnection(event.target.value)}><option>All statuses</option>{['Online', 'Offline', 'Warning', 'Maintenance'].map(value => <option key={value}>{value}</option>)}</select>
      <select aria-label="Recording status filter" value={recording} onChange={event => setRecording(event.target.value)}><option>All recording</option>{['Continuous', 'Motion', 'Stopped'].map(value => <option key={value}>{value}</option>)}</select>
      <select className="camera-advanced-filter" aria-label="Camera type filter" value={advancedType} onChange={event => setAdvancedType(event.target.value)}><option>All types</option>{unique('type').map(value => <option key={value}>{value}</option>)}</select>
      <div className="camera-density" role="group" aria-label="Row density">{['Compact', 'Comfortable'].map(value => <button key={value} className={density === value ? 'is-selected' : ''} onClick={() => setDensity(value)}>{value}</button>)}</div>
    </div>
    {activeFilters.length > 0 && <div className="camera-active-filters">{activeFilters.map(([label, value, initial, setter]) => <button key={label} onClick={() => setter(initial)}>{label} · {value}<span>×</span></button>)}<button className="camera-clear-filters" onClick={() => filters.forEach(([, , initial, setter]) => setter(initial))}>Clear filters</button></div>}
    <div className="camera-health-summary" aria-label="Camera health summary"><span className="camera-health-total">{summary.total} cameras</span><span><i className="health-dot is-online"/>{summary.online} online</span><span><i className="health-dot is-offline"/>{summary.offline} offline</span><span><i className="health-dot is-warning"/>{summary.warning} warning</span><span className="camera-visible-count">Showing {filtered.length}</span></div>
    <DataTable columns={[selectionColumn, ...columns]} rows={filtered} selectedIds={selectedIds} onSelect={chooseRow} onContextMenu={(event, row) => { event.preventDefault(); setSelectedIds([row.id]); setInspectorOpen(true); setContextMenu({ id: row.id, x: event.clientX, y: event.clientY }); }} className={`camera-inventory-table density-${density.toLowerCase()}`}/>
    {inspectorOpen && active && <CameraDetailsDrawer camera={active} onClose={() => { setInspectorOpen(false); setSelectedIds([]); }} onEdit={() => setDialog('Camera Configuration')} onTest={() => onToast(`Connection test completed for ${active.name} in Demo Mode.`)} onToggle={() => { setRows(current => current.map(camera => camera.id === active.id ? { ...camera, enabled: camera.enabled === false } : camera)); onToast(`${active.name} ${active.enabled === false ? 'enabled' : 'disabled'} locally.`); }} onView={() => onNavigate?.('/cctv/live-view')}/>}
    {contextMenu && <div className="camera-context-menu" style={{ left: `${Math.min(contextMenu.x, window.innerWidth - 200)}px`, top: `${Math.min(contextMenu.y, window.innerHeight - 170)}px` }} role="menu"><button role="menuitem" onClick={() => { setSelectedIds([contextMenu.id]); setDialog('Camera Configuration'); setContextMenu(null); }}>Edit configuration</button><button role="menuitem" onClick={() => { const camera = rows.find(item => item.id === contextMenu.id); onToast(`Connection test completed for ${camera?.name} in Demo Mode.`); setContextMenu(null); }}>Test connection</button><button role="menuitem" onClick={() => { setRows(current => current.map(camera => camera.id === contextMenu.id ? { ...camera, enabled: camera.enabled === false } : camera)); setContextMenu(null); }}>Enable / Disable</button></div>}
    <input ref={setImportInput} type="file" accept=".csv,text/csv" hidden onChange={event => { importCsv(event.target.files?.[0]); event.target.value = ''; }}/>
    {dialog === 'Add Camera' && <CameraDialog mode="Add Camera" name={name} setName={setName} ip={ip} setIp={setIp} onClose={() => setDialog(null)} onSave={() => saveCamera({})}/>}
    {dialog === 'Camera Configuration' && active && <CameraConfigurationDialog camera={active} onClose={() => setDialog(null)} onSave={updates => saveCamera(updates)}/>}
    {dialog === 'Discover Devices' && <CameraDiscoveryDialog rows={rows} onClose={() => setDialog(null)} onAdd={devices => { setRows(current => [...current, ...devices]); setDialog(null); onToast(`${devices.length} device${devices.length === 1 ? '' : 's'} added to local demo inventory.`); }}/>}
  </div>;
}

function CameraDetailsDrawer({ camera, onClose, onEdit, onTest, onToggle, onView }) {
  const enabled = camera.enabled !== false;
  return <aside className="camera-details-drawer" aria-label={`${camera.name} details`}>
    <header className="camera-drawer-header"><div><span>Camera details</span><strong>{camera.name}</strong><small>{camera.id} · {camera.status}</small></div><button aria-label="Close camera details" onClick={onClose}>×</button></header>
    <div className="camera-drawer-preview"><DemoFeed camera={camera} active={false}/></div>
    <div className="camera-drawer-actions"><button onClick={onTest}>Test connection</button><button onClick={onToggle}>{enabled ? 'Disable' : 'Enable'}</button><button className="primary-button" onClick={onEdit}>Edit configuration</button></div>
    <section className="camera-drawer-section"><h3>Device identity</h3><PropertyRows rows={[["Camera name", camera.name], ['Camera ID', camera.id], ['Manufacturer / model', `${camera.manufacturer} ${camera.model}`], ['Connection status', camera.status], ['Enabled', enabled ? 'Yes' : 'No']]}/></section>
    <section className="camera-drawer-section"><h3>Technical information</h3><PropertyRows rows={[["IP address", camera.ip], ['Protocol', camera.protocol], ['Resolution', camera.resolution], ['Firmware', camera.firmware], ['Assigned NVR', camera.nvr], ['Recording mode', camera.recording], ['Location', camera.location]]}/></section>
    <footer><button className="primary-button" onClick={onView}>View Live Camera</button></footer>
  </aside>;
}

function CameraConfigurationDialog({ camera, onClose, onSave }) {
  const [section, setSection] = useState('General');
  const [values, setValues] = useState(() => ({ ...camera }));
  const groups = [{ name: 'Device', tabs: ['General', 'Network'] }, { name: 'Media', tabs: ['Video', 'Audio'] }, { name: 'Operations', tabs: ['Recording', 'PTZ'] }, { name: 'Intelligence', tabs: ['Events'] }, { name: 'System', tabs: ['Advanced'] }];
  const fields = {
    General: [['name', 'Camera name', 'text'], ['id', 'Camera ID', 'readonly'], ['manufacturer', 'Manufacturer', 'readonly'], ['model', 'Model', 'readonly'], ['location', 'Location', 'text']],
    Network: [['ip', 'IP address', 'text'], ['protocol', 'Protocol', 'select', ['ONVIF', 'RTSP']], ['nvr', 'Assigned NVR', 'select', nvrs.map(item => item.id)]],
    Video: [['resolution', 'Resolution', 'select', ['1920 × 1080', '2560 × 1440', '3840 × 2160']], ['fps', 'Frame rate', 'number'], ['bitrate', 'Bitrate (Mbps)', 'number']],
    Audio: [['audioEnabled', 'Audio input enabled', 'checkbox'], ['audioCodec', 'Audio codec', 'select', ['AAC', 'G.711', 'Disabled']]],
    Recording: [['recording', 'Recording mode', 'select', ['Continuous', 'Motion', 'Stopped']], ['nvr', 'Assigned recorder', 'select', nvrs.map(item => item.id)]],
    PTZ: [['ptzEnabled', 'PTZ controls enabled', 'checkbox'], ['ptzPreset', 'Default preset', 'select', ['Home', 'Entrance', 'Parking']]],
    Events: [['personDetection', 'Person detection', 'checkbox'], ['vehicleDetection', 'Vehicle detection', 'checkbox'], ['motionDetection', 'Motion detection', 'checkbox']],
    Advanced: [['firmware', 'Firmware version', 'text'], ['enabled', 'Device enabled', 'checkbox'], ['retentionDays', 'Recording retention (days)', 'number']],
  };
  const update = (key, value) => setValues(current => ({ ...current, [key]: value }));
  return <div className="dialog-shade"><div className="camera-config-dialog" role="dialog" aria-modal="true" aria-labelledby="camera-config-title"><header><div><span>Camera configuration</span><strong id="camera-config-title">{camera.name}</strong></div><button aria-label="Close configuration" onClick={onClose}>×</button></header><div className="camera-config-body"><nav aria-label="Configuration sections">{groups.map(group => <div key={group.name}><strong>{group.name}</strong>{group.tabs.map(tab => <button key={tab} className={section === tab ? 'is-selected' : ''} onClick={() => setSection(tab)}>{tab}</button>)}</div>)}</nav><section className="camera-config-fields"><h2>{section}</h2>{fields[section].map(([key, label, type, options]) => <label key={key}><span>{label}</span>{type === 'checkbox' ? <input type="checkbox" checked={Boolean(values[key])} onChange={event => update(key, event.target.checked)}/> : type === 'select' ? <select value={values[key] ?? options[0]} onChange={event => update(key, event.target.value)}>{options.map(option => <option key={option}>{option}</option>)}</select> : <input type={type === 'readonly' ? 'text' : type} readOnly={type === 'readonly'} value={values[key] ?? ''} onChange={event => update(key, type === 'number' ? Number(event.target.value) : event.target.value)}/>}</label>)}</section></div><footer><small>Settings are stored locally in Demo Mode.</small><button onClick={onClose}>Cancel</button><button className="primary-button" onClick={() => onSave(values)}>Save changes</button></footer></div></div>;
}

function CameraDiscoveryDialog({ rows, onClose, onAdd }) {
  const candidates = demoCameras.slice(0, 8).map(camera => ({ ...camera, duplicate: rows.some(row => row.id === camera.id || row.ip === camera.ip) }));
  const [selected, setSelected] = useState([]);
  const [range, setRange] = useState('10.24.30.1 - 10.24.34.254');
  return <div className="dialog-shade"><div className="camera-discovery-dialog" role="dialog" aria-modal="true" aria-labelledby="camera-discovery-title"><header><div><span>Device discovery</span><strong id="camera-discovery-title">Discover cameras on the network</strong></div><button aria-label="Close device discovery" onClick={onClose}>×</button></header><p>Discovery is limited to the current local demo inventory. No network scan is performed.</p><label className="discovery-range">Network range<input value={range} onChange={event => setRange(event.target.value)}/></label><div className="discovery-results-heading"><strong>Demo discovery results</strong><span>{candidates.length} devices</span></div><div className="discovery-device-list">{candidates.map(camera => <label key={camera.id} className={camera.duplicate ? 'is-duplicate' : ''}><input type="checkbox" disabled={camera.duplicate} checked={selected.includes(camera.id)} onChange={event => setSelected(current => event.target.checked ? [...current, camera.id] : current.filter(id => id !== camera.id))}/><span><strong>{camera.manufacturer} {camera.model}</strong><small>{camera.id} · {camera.ip} · {camera.name}</small></span><em>{camera.duplicate ? 'Already added' : 'Ready to add'}</em></label>)}</div><footer><small>Duplicate devices are disabled and will be skipped.</small><button onClick={onClose}>Close</button><button className="primary-button" disabled={!selected.length} onClick={() => onAdd(candidates.filter(camera => selected.includes(camera.id)).map(({ duplicate, ...camera }) => camera))}>Add selected ({selected.length})</button></footer></div></div>;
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

function NvrDvr({ onToast, onSelectionChange }) {
  const [recorders, setRecorders] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem('elv.cctv.recorders')); return Array.isArray(saved) ? saved : nvrs; }
    catch { return nvrs; }
  });
  const [cameraRows, setCameraRows] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem('elv.cctv.cameras')); return Array.isArray(saved) ? saved : demoCameras; }
    catch { return demoCameras; }
  });
  const [selectedId, setSelectedId] = useState(nvrs[0]?.id ?? '');
  const [tab, setTab] = useState('Channels');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [typeFilter, setTypeFilter] = useState('All types');
  const [makerFilter, setMakerFilter] = useState('All manufacturers');
  const [dialog, setDialog] = useState(null);
  const [inventoryHeight, setInventoryHeight] = useState(null);
  const [resizeState, setResizeState] = useState(null);
  const inventoryRef = useRef(null);
  const selected = recorders.find(item => item.id === selectedId) ?? null;
  const recorderCameras = selected ? cameraRows.filter(camera => camera.nvr === selected.id) : [];
  const activeChannels = recorderCameras.filter(camera => camera.status !== 'Offline').length;
  const assignedChannels = recorderCameras.length;
  const matches = recorders.filter(recorder =>
    (!search || `${recorder.name} ${recorder.id} ${recorder.ip} ${recorder.manufacturer} ${recorder.model}`.toLowerCase().includes(search.toLowerCase()))
    && (statusFilter === 'All statuses' || recorder.status === statusFilter)
    && (typeFilter === 'All types' || recorder.type === typeFilter)
    && (makerFilter === 'All manufacturers' || recorder.manufacturer === makerFilter));
  const totalChannels = recorders.reduce((sum, recorder) => sum + (Number(recorder.channels) || 0), 0);
  const onlineCount = recorders.filter(recorder => recorder.status === 'Online').length;
  const usedCapacity = recorders.reduce((sum, recorder) => sum + (Number(recorder.used) || 0), 0);
  const totalCapacity = recorders.reduce((sum, recorder) => sum + (Number(recorder.capacity) || 0), 0);
  const utilization = totalCapacity ? Math.round(usedCapacity / totalCapacity * 100) : 0;
  useEffect(() => { localStorage.setItem('elv.cctv.recorders', JSON.stringify(recorders)); }, [recorders]);
  useEffect(() => { localStorage.setItem('elv.cctv.cameras', JSON.stringify(cameraRows)); }, [cameraRows]);
  useEffect(() => { onSelectionChange?.(Boolean(selected)); }, [selected, onSelectionChange]);
  useEffect(() => {
    const handleCommand = event => {
      const command = event.detail;
      if (command === 'Add Recorder') setDialog('Add Recorder');
      else if (command === 'Discover') setDialog('Discover');
      else if (command === 'Edit' && selected) setDialog('Edit Recorder');
      else if (command === 'Test Connection' && selected) onToast(`Connection test completed for ${selected.name} in Demo Mode.`);
      else if (command === 'Restart' && selected) setDialog('Restart Recorder');
      else if (command === 'Refresh') onToast('Recorder inventory refreshed from local demo data.');
      else if (command === 'Export') exportDemoCsv('recorders', onToast, recorders);
    };
    window.addEventListener('cctv-recorder-command', handleCommand);
    return () => window.removeEventListener('cctv-recorder-command', handleCommand);
  }, [recorders, selected, onToast]);
  const channels = selected ? Array.from({ length: Math.max(0, Number(selected.channels) || 0) }, (_, index) => {
    const camera = recorderCameras[index];
    return camera ? { id: `CH-${String(index + 1).padStart(2, '0')}`, camera: camera.name, cameraId: camera.id, status: camera.status, recording: camera.recording, recordingStatus: camera.status === 'Offline' ? 'Stopped' : camera.recording === 'Stopped' ? 'Stopped' : 'Recording', cameraRef: camera } : { id: `CH-${String(index + 1).padStart(2, '0')}`, camera: 'Unassigned', cameraId: '', status: 'Unassigned', recording: '—', recordingStatus: '—', cameraRef: null };
  }) : [];
  const inventorySize = Math.min(360, Math.max(218, 138 + matches.length * 39));
  const currentInventoryHeight = Math.max(inventorySize, inventoryHeight ?? 0);
  useEffect(() => { if (!resizeState) return undefined; const move = event => setInventoryHeight(Math.min(window.innerHeight * .62, Math.max(210, resizeState.height + event.clientY - resizeState.y))); const up = () => setResizeState(null); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up, { once: true }); return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); }; }, [resizeState]);
  const inventoryColumns = [
    { key: 'status', label: 'Status', width: '8%', render: value => <Status value={value}/> },
    { key: 'name', label: 'Recorder', width: '18%', render: value => <strong className="nvr-recorder-name">{value}</strong> },
    { key: 'id', label: 'Recorder ID', width: '8%' },
    { key: 'type', label: 'Type', width: '6%' },
    { key: 'manufacturer', label: 'Manufacturer / model', width: '16%', render: (value, row) => `${value} · ${row.model}` },
    { key: 'ip', label: 'IP address', width: '11%' },
    { key: 'channels', label: 'Channels', width: '11%', render: (value, row) => { const cameras = cameraRows.filter(camera => camera.nvr === row.id); const online = cameras.filter(camera => camera.status !== 'Offline').length; return <span className="nvr-channel-summary"><strong>{online} / {value}</strong></span>; } },
    { key: 'used', label: 'Storage', width: '15%', render: (value, row) => <span className="nvr-storage-cell"><span className={`nvr-storage-track${value / row.capacity >= .9 ? ' is-critical' : value / row.capacity >= .8 ? ' is-warning' : ''}`}><i style={{ width: `${Math.min(100, Math.round(value / row.capacity * 100))}%` }}/></span><small>{value.toFixed(1)} / {row.capacity} TB · {Math.round(value / row.capacity * 100)}%</small></span> },
    { key: 'firmware', label: 'Firmware', width: '7%' },
  ];
  const updateCamera = (id, updates) => setCameraRows(current => current.map(camera => camera.id === id ? { ...camera, ...updates } : camera));
  const channelColumns = [
    { key: 'id', label: 'Channel', width: '12%' },
    { key: 'camera', label: 'Camera', width: '38%', render: (value, row) => row.cameraRef ? <strong className="nvr-camera-name">{value}</strong> : <label className="nvr-assign-select"><span className="sr-only">Assign camera to {row.id}</span><select defaultValue="" onChange={event => event.target.value && updateCamera(event.target.value, { nvr: selected.id })}><option value="">Assign camera…</option>{cameraRows.filter(camera => camera.nvr !== selected.id).map(camera => <option key={camera.id} value={camera.id}>{camera.name} · {camera.id}</option>)}</select></label> },
    { key: 'status', label: 'Connection', width: '18%', render: value => <Status value={value}/> },
    { key: 'recording', label: 'Recording', width: '24%' },
    { key: 'actions', label: '', width: '8%', sortable: false, render: (_, row) => row.cameraRef ? <button className="nvr-row-action" aria-label={`Unassign ${row.camera}`} title="Unassign camera" onClick={() => updateCamera(row.cameraId, { nvr: '' })}>×</button> : null },
  ];
  const renderOperationalTab = () => {
    if (tab === 'Channels') return <div className="nvr-channel-workspace"><div className="nvr-subheading"><span>{assignedChannels} assigned · {activeChannels} online · {channels.length - assignedChannels} free</span></div><DataTable columns={channelColumns} rows={channels} className="nvr-channel-table"/></div>;
    if (tab === 'Storage') {
      const percent = selected.capacity ? Math.round(selected.used / selected.capacity * 100) : 0;
      return <div className="nvr-tab-content nvr-storage-view"><div className="nvr-storage-overview"><div><span>Storage</span><strong>{selected.used.toFixed(1)} TB <small>/ {selected.capacity} TB</small></strong><div className={`nvr-storage-track nvr-storage-large${percent >= 90 ? ' is-critical' : percent >= 80 ? ' is-warning' : ''}`}><i style={{ width: `${percent}%` }}/></div><small>{(selected.capacity - selected.used).toFixed(1)} TB free · {percent}% used</small></div></div><p className="nvr-data-note">Disk health and RAID data are unavailable.</p></div>;
    }
    if (tab === 'Recording') {
      const modes = ['Continuous', 'Motion', 'Stopped'];
      const counts = Object.fromEntries(modes.map(mode => [mode, recorderCameras.filter(camera => camera.recording === mode).length]));
      return <div className="nvr-tab-content nvr-recording-view"><section><h3>Recording mode</h3><div className="nvr-mode-list">{modes.map(mode => <div key={mode}><span>{mode}</span><strong>{counts[mode]}</strong></div>)}</div></section><section><h3>Apply to all assigned cameras</h3><div className="nvr-recording-actions">{modes.slice(0, 2).map(mode => <button key={mode} onClick={() => { setCameraRows(current => current.map(camera => camera.nvr === selected.id ? { ...camera, recording: mode } : camera)); onToast(`${mode} recording applied to cameras assigned to ${selected.name}.`); }}>{mode}</button>)}</div></section><p className="nvr-data-note">Schedules are in Recording &amp; Storage.</p></div>;
    }
    if (tab === 'Network') return <div className="nvr-tab-content nvr-network-view"><div className="nvr-property-grid"><PropertyRows rows={[["IP address", selected.ip], ['Connection', selected.status], ['Type', selected.type], ['Manufacturer / model', `${selected.manufacturer} ${selected.model}`], ['Camera protocols', [...new Set(recorderCameras.map(camera => camera.protocol))].join(', ') || 'No assigned cameras']]}/></div></div>;
    const connected = recorderCameras.filter(camera => camera.status !== 'Offline').length;
    return <div className="nvr-tab-content nvr-health-view"><div className="nvr-health-grid"><div><span>Status</span><Status value={selected.status}/></div><div><span>Channels</span><strong>{connected} / {recorderCameras.length} connected</strong></div><div><span>Storage</span><strong>{selected.capacity ? `${Math.round(selected.used / selected.capacity * 100)}% used` : '—'}</strong></div><div><span>Firmware</span><strong>{selected.firmware}</strong></div></div></div>;
  };
  return <div className="nvr-operations-console">
    <section className="nvr-inventory-section" ref={inventoryRef} style={{ height: `${currentInventoryHeight}px` }}>
      <header className="nvr-inventory-heading"><div><h2>Recorder inventory</h2><span>{matches.length} recorders</span></div></header>
      <div className="nvr-inventory-toolbar"><label className="nvr-search"><Search20Regular aria-hidden="true"/><input type="search" aria-label="Search recorders" placeholder="Search name, ID or IP address" value={search} onChange={event => setSearch(event.target.value)}/></label><select aria-label="Recorder status filter" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}><option>All statuses</option>{['Online', 'Offline', 'Warning'].map(value => <option key={value}>{value}</option>)}</select><select aria-label="Recorder type filter" value={typeFilter} onChange={event => setTypeFilter(event.target.value)}><option>All types</option>{[...new Set(recorders.map(recorder => recorder.type))].map(value => <option key={value}>{value}</option>)}</select><select aria-label="Manufacturer filter" value={makerFilter} onChange={event => setMakerFilter(event.target.value)}><option>All manufacturers</option>{[...new Set(recorders.map(recorder => recorder.manufacturer))].map(value => <option key={value}>{value}</option>)}</select></div>
      <div className="nvr-health-summary"><strong>{recorders.length} recorders</strong><span><i className="health-dot is-online"/>{onlineCount} online</span><span>Channels <b>{recorders.reduce((sum, item) => sum + cameraRows.filter(camera => camera.nvr === item.id && camera.status !== 'Offline').length, 0)} / {totalChannels}</b> active</span><span>Storage <b>{usedCapacity.toFixed(1)} / {totalCapacity} TB</b> · {utilization}% used</span></div>
      <DataTable columns={inventoryColumns} rows={matches} selected={selectedId} onSelect={row => setSelectedId(row.id)} className="nvr-inventory-table"/>
    </section>
    <div className={`nvr-horizontal-splitter${resizeState ? ' is-active' : ''}`} role="separator" aria-label="Resize recorder inventory and operations" aria-orientation="horizontal" aria-valuemin={210} aria-valuemax={Math.round(window.innerHeight * .62)} aria-valuenow={Math.round(currentInventoryHeight)} tabIndex={0} onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); setResizeState({ y: event.clientY, height: currentInventoryHeight }); }} onPointerMove={event => { if (resizeState && event.currentTarget.hasPointerCapture(event.pointerId)) setInventoryHeight(Math.min(window.innerHeight * .62, Math.max(210, resizeState.height + event.clientY - resizeState.y))); }} onPointerUp={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); setResizeState(null); }} onKeyDown={event => { if (event.key === 'ArrowUp') setInventoryHeight(value => Math.max(inventorySize, (value ?? inventorySize) - 16)); if (event.key === 'ArrowDown') setInventoryHeight(value => Math.min(window.innerHeight * .62, (value ?? inventorySize) + 16)); }}/>
    {selected ? <section className="nvr-operational-section"><header className="nvr-operational-heading"><div><h2>{selected.name}</h2><small>{selected.id} · {selected.status}</small></div><div className="nvr-operational-actions"><button onClick={() => onToast(`Connection test completed for ${selected.name} in Demo Mode.`)}>Test</button><button onClick={() => setDialog('Restart Recorder')}>Restart</button></div></header><nav className="nvr-operational-tabs" role="tablist" aria-label="Recorder operational views">{['Channels', 'Storage', 'Recording', 'Network', 'Health'].map(value => <button key={value} role="tab" aria-selected={tab === value} className={tab === value ? 'is-selected' : ''} onClick={() => setTab(value)}>{value}</button>)}</nav><div className="nvr-operational-content">{renderOperationalTab()}</div></section> : <div className="nvr-empty-selection">Select a recorder to view its operations.</div>}
    {['Add Recorder', 'Edit Recorder'].includes(dialog) && <RecorderDialog mode={dialog} recorder={selected} onClose={() => setDialog(null)} onSave={values => { if (dialog === 'Add Recorder') { const next = { ...values, id: `NVR-${String(recorders.length + 1).padStart(2, '0')}`, type: 'NVR', status: 'Online', channels: Number(values.channels), activeChannels: 0, used: 0, firmware: 'Not reported' }; setRecorders(current => [...current, next]); setSelectedId(next.id); } else if (dialog === 'Edit Recorder' && selected) setRecorders(current => current.map(item => item.id === selected.id ? { ...item, ...values, channels: Number(values.channels), capacity: Number(values.capacity), used: Math.min(item.used, Number(values.capacity)) } : item)); setDialog(null); onToast(`${dialog} saved locally in Demo Mode.`); }}/>}
    {dialog === 'Restart Recorder' && <RecorderRestartDialog recorder={selected} onClose={() => setDialog(null)} onConfirm={() => { onToast(`${selected?.name ?? 'Recorder'} restart simulated in Demo Mode.`); setDialog(null); }}/>}
    {dialog === 'Discover' && <RecorderDiscoveryDialog recorders={recorders} onClose={() => setDialog(null)}/>}
  </div>;
}

function StorageBar({ used, total }) { return <div className="storage-inline"><span style={{ width: `${Math.round((used / total) * 100)}%` }}/><small>{used} TB</small></div>; }

function RecorderDialog({ mode, recorder, onClose, onSave }) {
  const [name, setName] = useState(recorder?.name ?? '');
  const [ip, setIp] = useState(recorder?.ip ?? '10.24.10.20');
  const [manufacturer, setManufacturer] = useState(recorder?.manufacturer ?? 'Axis');
  const [model, setModel] = useState(recorder?.model ?? 'NVR-64');
  const [channels, setChannels] = useState(recorder?.channels ?? 16);
  const [capacity, setCapacity] = useState(recorder?.capacity ?? 16);
  const validIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(ip) && ip.split('.').every(part => Number(part) <= 255);
  return <div className="dialog-shade"><div className="fluent-dialog nvr-dialog" role="dialog" aria-modal="true" aria-labelledby="nvr-dialog-title"><header id="nvr-dialog-title">{mode}</header><label>Recorder name<input autoFocus value={name} onChange={event => setName(event.target.value)}/></label><label>IP address<input value={ip} onChange={event => setIp(event.target.value)}/></label><label>Manufacturer<input value={manufacturer} onChange={event => setManufacturer(event.target.value)}/></label><label>Model<input value={model} onChange={event => setModel(event.target.value)}/></label><div className="nvr-dialog-numbers"><label>Total channels<input type="number" min="1" max="256" value={channels} onChange={event => setChannels(Number(event.target.value))}/></label><label>Storage capacity (TB)<input type="number" min="1" value={capacity} onChange={event => setCapacity(Number(event.target.value))}/></label></div><small>Recorder details are stored locally in Demo Mode.</small><footer><button onClick={onClose}>Cancel</button><button className="primary-button" disabled={!name.trim() || !validIp || channels < 1 || capacity < 1} onClick={() => onSave({ name: name.trim(), ip, manufacturer, model, channels: Number(channels), capacity: Number(capacity) })}>Save</button></footer></div></div>;
}

function RecorderDiscoveryDialog({ recorders, onClose }) {
  const known = nvrs.slice(0, 4).map(item => ({ ...item, duplicate: recorders.some(recorder => recorder.id === item.id || recorder.ip === item.ip) }));
  return <div className="dialog-shade"><div className="fluent-dialog nvr-discovery-dialog" role="dialog" aria-modal="true" aria-labelledby="nvr-discovery-title"><header id="nvr-discovery-title">Discover recorders</header><p>Network discovery is not connected in this demo. The list below checks the existing demo records for duplicate handling.</p><label>Network range<input defaultValue="10.24.10.1 - 10.24.10.254"/></label><div className="nvr-discovery-list">{known.map(item => <div key={item.id}><span className="nvr-discovery-icon"><Video20Regular/></span><span><strong>{item.name}</strong><small>{item.id} · {item.ip} · {item.manufacturer} {item.model}</small></span><em>{item.duplicate ? 'Already in inventory' : 'Ready to add'}</em></div>)}</div><small>Duplicate recorders will be skipped. No live network scan is performed.</small><footer><button className="primary-button" onClick={onClose}>Done</button></footer></div></div>;
}

function RecorderRestartDialog({ recorder, onClose, onConfirm }) {
  return <div className="dialog-shade"><div className="fluent-dialog nvr-restart-dialog" role="dialog" aria-modal="true" aria-labelledby="nvr-restart-title"><header id="nvr-restart-title">Restart recorder?</header><p>This will restart <strong>{recorder?.name}</strong>. In this demo, the action is simulated and will not disconnect a device.</p><footer><button onClick={onClose}>Cancel</button><button className="primary-button" onClick={onConfirm}>Restart</button></footer></div></div>;
}

function MultiFilter({ label, options, selected, onChange }) {
  const toggle = value => onChange(current => current.includes(value) ? current.filter(item => item !== value) : [...current, value]);
  return <details className="analytics-multi-filter">
    <summary>{label}{selected.length > 0 && <span className="filter-count">{selected.length}</span>}</summary>
    <div className="analytics-filter-popover" role="group" aria-label={`${label} options`}>
      {options.map(option => <label key={option.value}><input type="checkbox" aria-label={option.label} checked={selected.includes(option.value)} onChange={() => toggle(option.value)}/><span>{option.label}</span></label>)}
      {options.length === 0 && <span className="analytics-filter-empty">No options available</span>}
    </div>
  </details>;
}

function Analytics({ onToast }) {
  const eventTypes = [...new Set(analyticsEvents.map(item => item.type))];
  const cameraOptions = [...new Map(analyticsEvents.map(item => [item.cameraId, { value: item.cameraId, label: item.camera }])).values()];
  const [initialDate] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  });
  const [selected, setSelected] = useState(analyticsEvents[0]?.id ?? null);
  const [rows, setRows] = useState(() => analyticsEvents.map(item => ({ ...item, timestamp: `${initialDate}${item.timestamp.slice(10)}` })));
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState(initialDate);
  const [toDate, setToDate] = useState(initialDate);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedCameras, setSelectedCameras] = useState([]);
  const [severity, setSeverity] = useState('All');
  const [review, setReview] = useState('All');
  const [confirmFalsePositive, setConfirmFalsePositive] = useState(false);
  const normalizedSearch = search.trim().toLowerCase();
  const filtered = rows.filter(item => {
    const searchText = `${item.id} ${item.type} ${item.timestamp} ${item.camera} ${item.location} ${item.severity} ${item.review}`.toLowerCase();
    const eventDate = item.timestamp.slice(0, 10);
    return (!normalizedSearch || searchText.includes(normalizedSearch))
      && (!fromDate || eventDate >= fromDate)
      && (!toDate || eventDate <= toDate)
      && (selectedTypes.length === 0 || selectedTypes.includes(item.type))
      && (selectedCameras.length === 0 || selectedCameras.includes(item.cameraId))
      && (severity === 'All' || item.severity === severity)
      && (review === 'All' || item.review === review);
  });
  const event = filtered.find(item => item.id === selected) ?? filtered[0] ?? null;
  useEffect(() => {
    if (filtered.length && !filtered.some(item => item.id === selected)) setSelected(filtered[0].id);
    if (!filtered.length && selected !== null) setSelected(null);
  }, [filtered, selected]);
  const selectedIndex = event ? filtered.findIndex(item => item.id === event.id) : -1;
  const summary = [
    { label: 'Total events', value: rows.length, tone: 'neutral' },
    { label: 'High priority', value: rows.filter(item => item.severity === 'High').length, tone: 'high' },
    { label: 'Unreviewed', value: rows.filter(item => item.review === 'Needs review').length, tone: 'warning' },
    { label: 'Acknowledged', value: rows.filter(item => item.review === 'Acknowledged' || item.review === 'Reviewed').length, tone: 'positive' },
  ];
  const clearFilters = () => { setSearch(''); setFromDate(''); setToDate(''); setSelectedTypes([]); setSelectedCameras([]); setSeverity('All'); setReview('All'); };
  const updateReview = (id, nextReview, nextSeverity) => setRows(current => current.map(item => item.id === id ? { ...item, review: nextReview, ...(nextSeverity ? { severity: nextSeverity } : {}) } : item));
  const moveSelection = step => {
    if (!filtered.length) return;
    const nextIndex = Math.max(0, Math.min(filtered.length - 1, selectedIndex + step));
    setSelected(filtered[nextIndex].id);
  };
  const activeFilterCount = selectedTypes.length + selectedCameras.length + Number(Boolean(search)) + Number(Boolean(fromDate)) + Number(Boolean(toDate)) + Number(severity !== 'All') + Number(review !== 'All');
  const advancedFilterCount = Number(severity !== 'All') + Number(review !== 'All');
  const camera = event ? demoCameras.find(item => item.id === event.cameraId) : null;
  const formatEventTime = value => {
    const [date, time = ''] = value.split(' ');
    const [year, month, day] = date.split('-');
    const monthName = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(month) - 1] ?? month;
    return `${day} ${monthName} · ${time.slice(0, 5)}`;
  };
  const columns = [
    { key: 'type', label: 'Event', width: '34%', render: value => <strong className="analytics-queue-primary">{value}</strong> },
    { key: 'camera', label: 'Camera', width: '34%', render: value => <span className="analytics-queue-camera" title={value}>{value}</span> },
    { key: 'timestamp', label: 'Time', width: '18%', render: value => formatEventTime(value) },
    { key: 'severity', label: 'Priority', width: '14%', render: value => <Status value={value}/> },
  ];
  return <div className="analytics-workspace">
    <div className="analytics-filter-toolbar" aria-label="Search and filter events">
      <label className="analytics-search"><Search20Regular aria-hidden="true"/><input type="search" aria-label="Search events" placeholder="Search events, cameras, locations" value={search} onChange={event => setSearch(event.target.value)}/></label>
      <div className="analytics-date-range" aria-label="Date range filters"><label><span>From</span><input type="date" aria-label="From date" value={fromDate} onChange={event => setFromDate(event.target.value)}/></label><span className="date-range-separator">to</span><label><span>To</span><input type="date" aria-label="To date" value={toDate} onChange={event => setToDate(event.target.value)}/></label></div>
      <MultiFilter label="Camera" options={cameraOptions} selected={selectedCameras} onChange={setSelectedCameras}/>
      <MultiFilter label="Event type" options={eventTypes.map(value => ({ value, label: value }))} selected={selectedTypes} onChange={setSelectedTypes}/>
      <details className="analytics-advanced-filter"><summary>Advanced{advancedFilterCount > 0 && <span className="filter-count">{advancedFilterCount}</span>}</summary><div className="analytics-filter-popover analytics-advanced-popover"><label>Severity<select value={severity} onChange={event => setSeverity(event.target.value)}>{['All', 'High', 'Medium', 'Low'].map(value => <option key={value}>{value}</option>)}</select></label><label>Review status<select value={review} onChange={event => setReview(event.target.value)}>{['All', ...new Set(rows.map(item => item.review))].map(value => <option key={value}>{value}</option>)}</select></label></div></details>
      <button className="analytics-export" onClick={() => exportDemoCsv('smart-search', onToast, filtered)}><DocumentArrowDown20Regular aria-hidden="true"/>Export</button>
    </div>
    {activeFilterCount > 0 && <div className="analytics-filter-chips" aria-label="Active filters">
      {search && <button onClick={() => setSearch('')}>Search · {search} <span aria-hidden="true">×</span></button>}
      {fromDate && <button onClick={() => setFromDate('')}>From · {fromDate} <span aria-hidden="true">×</span></button>}
      {toDate && <button onClick={() => setToDate('')}>To · {toDate} <span aria-hidden="true">×</span></button>}
      {selectedTypes.map(value => <button key={`type-${value}`} onClick={() => setSelectedTypes(current => current.filter(item => item !== value))}>{value} <span aria-hidden="true">×</span></button>)}
      {selectedCameras.map(value => <button key={`camera-${value}`} onClick={() => setSelectedCameras(current => current.filter(item => item !== value))}>{cameraOptions.find(item => item.value === value)?.label ?? value} <span aria-hidden="true">×</span></button>)}
      {severity !== 'All' && <button onClick={() => setSeverity('All')}>Severity · {severity} <span aria-hidden="true">×</span></button>}
      {review !== 'All' && <button onClick={() => setReview('All')}>Review · {review} <span aria-hidden="true">×</span></button>}
      <button className="analytics-clear-filters" onClick={clearFilters}>Clear all</button>
    </div>}
    <div className="analytics-summary-strip" aria-label="Event summary">{summary.map(item => <div className={`analytics-summary-item tone-${item.tone}`} key={item.label}><span>{item.label}</span><strong>{item.value}</strong></div>)}</div>
    <div className="analytics-investigation-workspace">
      <section className="analytics-queue-panel" aria-label="Event queue">
        <header className="analytics-panel-heading"><h2>Event queue</h2><span>{filtered.length} {filtered.length === 1 ? 'event' : 'events'}</span></header>
        {filtered.length ? <DataTable columns={columns} rows={filtered} selected={event?.id} onSelect={item => setSelected(item.id)} className="analytics-event-table"/> : <div className="analytics-empty-state"><strong>No events match these filters</strong><span>Adjust the search or clear filters to see more events.</span><button onClick={clearFilters}>Clear filters</button></div>}
      </section>
      <aside className="analytics-evidence-panel" aria-label="Selected event evidence">
        {event ? <>
          <header className="analytics-evidence-heading"><div><span>Event evidence</span><strong>{event.type}</strong></div><div className="analytics-event-navigation"><button aria-label="Previous event" disabled={selectedIndex <= 0} onClick={() => moveSelection(-1)}>‹</button><button aria-label="Next event" disabled={selectedIndex >= filtered.length - 1} onClick={() => moveSelection(1)}>›</button></div></header>
          <div className="analytics-evidence-preview"><DemoFeed camera={camera}/></div>
          <div className="analytics-event-status"><Status value={event.severity}/><span className={`analytics-review-status review-${event.review.toLowerCase().replaceAll(' ', '-')}`}>{event.review}</span></div>
          <dl className="analytics-event-details"><div><dt>Camera</dt><dd>{event.camera}</dd></div><div><dt>Location</dt><dd>{event.location}</dd></div><div><dt>Time</dt><dd>{event.timestamp}</dd></div><div><dt>Confidence</dt><dd>{event.confidence}</dd></div><div><dt>Event ID</dt><dd>{event.id}</dd></div></dl>
          <div className="analytics-investigation-actions"><button className="analytics-acknowledge" disabled={event.review === 'Acknowledged' || event.review === 'Reviewed' || event.review === 'False positive'} onClick={() => { updateReview(event.id, 'Acknowledged'); onToast('Event acknowledged.'); }}>Acknowledge</button><button onClick={() => setConfirmFalsePositive(true)} disabled={event.review === 'False positive'}>False positive</button><button onClick={() => { updateReview(event.id, 'Escalated', 'High'); onToast('Event escalated as high priority.'); }}>Escalate</button></div>
        </> : <div className="analytics-empty-evidence"><strong>No event selected</strong><span>Select an event from the queue to inspect its evidence.</span></div>}
      </aside>
    </div>
    {confirmFalsePositive && event && <div className="dialog-shade"><div className="fluent-dialog" role="dialog" aria-modal="true" aria-labelledby="false-positive-title"><header id="false-positive-title">Mark event as false positive?</header><p>This removes the event from the unreviewed count and records the review status.</p><footer><button onClick={() => setConfirmFalsePositive(false)}>Cancel</button><button className="primary-button" onClick={() => { updateReview(event.id, 'False positive'); setConfirmFalsePositive(false); onToast('Marked as false positive.'); }}>Mark false positive</button></footer></div></div>}
  </div>;
}

function MotionDetection({ onToast }) {
  const [regions, setRegions] = useState([{ x: 35, y: 55, width: 28, height: 25 }]);
  const [drawing, setDrawing] = useState(null);
  const [camera, setCamera] = useState(demoCameras[0]);
  const point = event => { const rect = event.currentTarget.getBoundingClientRect(); return { x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 }; };
  return <div className="motion-layout"><CameraTree selectedId={camera.id} onChoose={setCamera}/><section className="motion-editor"><div className="motion-canvas" onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); setDrawing({ start: point(event), end: point(event) }); }} onPointerMove={event => { if (drawing) setDrawing(current => ({ ...current, end: point(event) })); }} onPointerUp={() => { if (drawing && Math.abs(drawing.start.x - drawing.end.x) > 3) setRegions([...regions, { x: Math.min(drawing.start.x, drawing.end.x), y: Math.min(drawing.start.y, drawing.end.y), width: Math.abs(drawing.start.x - drawing.end.x), height: Math.abs(drawing.start.y - drawing.end.y) }]); setDrawing(null); }}><div className="motion-scene"><span>{camera.name} · SIMULATED VIEW</span></div>{regions.map((region, index) => <div key={index} className="motion-region" style={{ left: `${region.x}%`, top: `${region.y}%`, width: `${region.width}%`, height: `${region.height}%` }}>Region {index + 1}</div>)}</div><div className="motion-help">Drag on the preview to draw a motion region. Detection is simulated.</div></section><Pane title="Detection Settings" className="inspector-pane"><label className="settings-toggle"><input type="checkbox" defaultChecked/> Enable Motion Detection</label>{[['Sensitivity', 68], ['Detection Threshold', 45], ['Minimum Object Size', 20], ['Detection Interval', 30]].map(([name, value]) => <label className="range-setting" key={name}>{name}<input type="range" defaultValue={value}/></label>)}<label className="form-row">Active Schedule<select><option>Business Hours</option><option>Always</option></select></label><label className="settings-toggle"><input type="checkbox" defaultChecked/> Recording Action</label><label className="settings-toggle"><input type="checkbox"/> Alert Action</label><button className="panel-button" onClick={() => onToast('Motion settings saved locally.')}>Save settings</button></Pane></div>;
}

const scheduleDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const scheduleModes = ['Continuous', 'Motion', 'Event', 'Disabled'];
const scheduleKey = 'elv.cctv.recording-schedules';
const scheduleDraftKey = 'elv.cctv.recording-schedule-draft';
const scheduleDefaults = () => {
  const create = (id, name, description, cell) => ({ id, name, description, timeZone: 'Facility local time', activeDays: scheduleDays.map((_, index) => index < 5 || id !== 'business'), assignedCameraIds: [], blocks: scheduleDays.map((_, day) => Array.from({ length: 24 }, (_, hour) => cell(day, hour))) });
  return [
    create('business', 'Business Hours', 'Continuous recording during staffed hours', (day, hour) => day < 5 && hour >= 7 && hour < 19 ? 'Continuous' : 'Disabled'),
    create('always', '24 Hour Security', 'Continuous recording every day', () => 'Continuous'),
    create('parking', 'Parking Overnight', 'Motion recording by day, continuous overnight', (_, hour) => hour >= 18 || hour < 7 ? 'Continuous' : 'Motion'),
  ];
};
const readSchedules = key => { try { const value = JSON.parse(localStorage.getItem(key)); return Array.isArray(value) && value.length ? value : null; } catch { return null; } };

function ScheduleEditor({ onToast, onStateChange }) {
  const [policies, setPolicies] = useState(() => readSchedules(scheduleDraftKey) ?? readSchedules(scheduleKey) ?? scheduleDefaults());
  const [selectedId, setSelectedId] = useState(() => (readSchedules(scheduleDraftKey) ?? readSchedules(scheduleKey) ?? scheduleDefaults())[0].id);
  const [saved, setSaved] = useState(() => JSON.stringify(readSchedules(scheduleKey) ?? scheduleDefaults()));
  const [mode, setMode] = useState('Continuous');
  const [assignmentOpen, setAssignmentOpen] = useState(false);
  const [assignmentSearch, setAssignmentSearch] = useState('');
  const [assignmentIds, setAssignmentIds] = useState([]);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const dragStart = useRef(null);
  const dragValue = useRef(false);
  const policy = policies.find(item => item.id === selectedId) ?? policies[0];
  const dirty = JSON.stringify(policies) !== saved;
  const update = (transform, undoable = true) => {
    if (undoable) { setUndoStack(stack => [...stack.slice(-29), policies]); setRedoStack([]); }
    setPolicies(current => transform(current));
  };
  const updateCurrent = transform => update(current => current.map(item => item.id === selectedId ? transform(item) : item));
  useEffect(() => { localStorage.setItem(scheduleDraftKey, JSON.stringify(policies)); }, [policies]);
  useEffect(() => { if (policies.length && !policies.some(item => item.id === selectedId)) setSelectedId(policies[0].id); }, [policies, selectedId]);
  useEffect(() => { onStateChange?.({ dirty, canUndo: undoStack.length > 0, canRedo: redoStack.length > 0, section: 'Schedules' }); }, [dirty, undoStack.length, redoStack.length, onStateChange]);
  const summary = useMemo(() => {
    const counts = Object.fromEntries(scheduleModes.map(value => [value, 0]));
    policy?.blocks?.forEach((row, day) => row.forEach(value => { if (policy.activeDays?.[day]) counts[value] = (counts[value] ?? 0) + 1; }));
    return counts;
  }, [policy]);
  const setCellRange = (day, start, end) => updateCurrent(item => {
    const blocks = item.blocks.map(row => [...row]);
    const nextMode = mode === 'Disabled' ? 'Disabled' : mode;
    for (let hour = Math.min(start, end); hour <= Math.max(start, end); hour++) blocks[day][hour] = nextMode;
    return { ...item, blocks, activeDays: item.activeDays.map((active, index) => index === day ? true : active) };
  });
  const applyCommand = label => {
    if (label === 'New Schedule') {
      const next = { id: `schedule-${Date.now()}`, name: 'New Schedule', description: '', timeZone: 'Facility local time', activeDays: [...Array(7)].map(() => true), assignedCameraIds: [], blocks: scheduleDays.map(() => Array(24).fill('Disabled')) };
      update(current => [...current, next]); setSelectedId(next.id);
    } else if (label === 'Copy Schedule') {
      const copy = { ...policy, id: `schedule-${Date.now()}`, name: `${policy.name} copy`, assignedCameraIds: [...(policy.assignedCameraIds ?? [])], blocks: policy.blocks.map(row => [...row]), activeDays: [...policy.activeDays] };
      update(current => [...current, copy]); setSelectedId(copy.id);
    } else if (label === 'Apply to Cameras') { setAssignmentIds([...(policy.assignedCameraIds ?? [])]); setAssignmentSearch(''); setAssignmentOpen(true); }
    else if (label === 'Save') { localStorage.setItem(scheduleKey, JSON.stringify(policies)); localStorage.removeItem(scheduleDraftKey); setSaved(JSON.stringify(policies)); onToast('Recording policies saved in this browser.'); }
    else if (label === 'Undo' && undoStack.length) { const prior = undoStack.at(-1); setUndoStack(stack => stack.slice(0, -1)); setRedoStack(stack => [...stack, policies]); setPolicies(prior); }
    else if (label === 'Redo' && redoStack.length) { const next = redoStack.at(-1); setRedoStack(stack => stack.slice(0, -1)); setUndoStack(stack => [...stack, policies]); setPolicies(next); }
    else if (label === 'Refresh') { onToast('Schedule data is stored locally in this demo.'); }
  };
  useEffect(() => {
    const onCommand = event => applyCommand(event.detail);
    const onUtility = event => {
      if (event.detail === 'Clear schedule') updateCurrent(item => ({ ...item, blocks: item.blocks.map(() => Array(24).fill('Disabled')) }));
      if (event.detail === 'Copy Monday to weekdays') updateCurrent(item => ({ ...item, blocks: item.blocks.map((row, index) => index > 0 && index < 5 ? [...item.blocks[0]] : [...row]) }));
      if (event.detail === 'Apply to weekends') updateCurrent(item => ({ ...item, blocks: item.blocks.map((row, index) => index >= 5 ? [...item.blocks[0]] : [...row]) }));
    };
    window.addEventListener('cctv-recording-storage-command', onCommand); window.addEventListener('cctv-schedule-utility', onUtility);
    return () => { window.removeEventListener('cctv-recording-storage-command', onCommand); window.removeEventListener('cctv-schedule-utility', onUtility); };
  });
  const filteredCameras = demoCameras.filter(camera => `${camera.name} ${camera.location} ${camera.id}`.toLowerCase().includes(assignmentSearch.toLowerCase()));
  const toggleAssignment = id => setAssignmentIds(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]);
  return <div className="schedule-layout schedule-designer">
    <Pane title="Saved schedules" className="schedule-navigation"><div className="schedule-policy-list">{policies.map(item => {
      const count = item.blocks.flat().filter(value => value !== 'Disabled').length;
      return <button key={item.id} className={`schedule-policy${item.id === selectedId ? ' is-selected' : ''}`} onClick={() => setSelectedId(item.id)}><strong>{item.name}{dirty && item.id === selectedId && <i aria-label="Unsaved changes"/>}</strong><span>{item.id === 'business' ? 'Weekdays · 07:00–19:00' : item.id === 'always' ? 'Every day · 24 hours' : item.id === 'parking' ? 'Overnight · Continuous' : `${count} active hours per week`}</span><small>{item.assignedCameraIds?.length ?? 0} cameras</small></button>;
    })}</div></Pane>
    <section className="schedule-main">
      <div className="schedule-properties"><label className="policy-name">Name<input value={policy.name} onChange={event => updateCurrent(item => ({ ...item, name: event.target.value }))}/></label><label className="policy-description">Description<input value={policy.description ?? ''} onChange={event => updateCurrent(item => ({ ...item, description: event.target.value }))}/></label><label className="policy-timezone">Time zone<select value={policy.timeZone ?? 'Facility local time'} onChange={event => updateCurrent(item => ({ ...item, timeZone: event.target.value }))}><option>Facility local time</option><option>UTC</option></select></label><button className="policy-assignment" onClick={() => applyCommand('Apply to Cameras')}>Cameras <strong>{policy.assignedCameraIds?.length ?? 0} assigned</strong></button></div>
      <div className="schedule-editor-toolbar"><div className="schedule-mode-picker" role="group" aria-label="Recording mode">{scheduleModes.map(value => <button key={value} className={`mode-chip mode-${value.toLowerCase()}${mode === value ? ' is-active' : ''}`} aria-pressed={mode === value} onClick={() => setMode(value)}><i/>{value}</button>)}</div><span className="schedule-instruction">Select a mode, then click or drag across hours</span>{dirty && <span className="schedule-unsaved">Unsaved changes</span>}</div>
      <div className="schedule-summary-strip">{[['Active days', `${policy.activeDays.filter(Boolean).length} of 7`], ...scheduleModes.map(value => [value, `${summary[value] ?? 0}h`]), ['Assigned cameras', `${policy.assignedCameraIds?.length ?? 0}`]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
      <div className="schedule-timeline-wrap"><div className="schedule-grid schedule-grid-enhanced"><div className="schedule-corner">Day</div>{Array.from({ length: 24 }, (_, hour) => <div className={`schedule-hour${hour % 3 === 0 ? ' major-hour' : ''}`} key={hour}>{hour % 3 === 0 ? String(hour).padStart(2, '0') : ''}</div>)}{scheduleDays.flatMap((day, index) => [<div className={`schedule-day${policy.activeDays[index] ? '' : ' is-inactive'}`} key={`${day}-label`}><button aria-label={`${policy.activeDays[index] ? 'Deactivate' : 'Activate'} ${day}`} onClick={() => updateCurrent(item => ({ ...item, activeDays: item.activeDays.map((active, dayIndex) => dayIndex === index ? !active : active) }))}>{day.slice(0, 3)}</button></div>, ...policy.blocks[index].map((value, hour) => <button key={`${day}-${hour}`} aria-label={`${day} ${String(hour).padStart(2, '0')}:00–${String(hour + 1).padStart(2, '0')}:00 ${value}`} title={`${day} · ${String(hour).padStart(2, '0')}:00–${String(hour + 1).padStart(2, '0')}:00 · ${value}`} className={`schedule-cell mode-${value.toLowerCase()}${!policy.activeDays[index] ? ' day-inactive' : ''}`} onPointerDown={() => { dragStart.current = { day: index, hour }; dragValue.current = false; }} onPointerEnter={() => { if (dragStart.current?.day === index && dragStart.current.hour !== hour) dragValue.current = true; }} onPointerUp={() => { if (dragStart.current?.day === index && dragValue.current) { setCellRange(index, dragStart.current.hour, hour); dragValue.current = true; } dragStart.current = null; }} onClick={() => { if (!dragValue.current) setCellRange(index, hour, hour); dragValue.current = false; }}/>)])}</div></div>
      <div className="schedule-legend"><span>00:00</span><span>Blue · Continuous</span><span>Green · Motion</span><span>Amber · Event</span><span>Grey · Disabled</span><span>24:00</span></div>
    </section>
    {assignmentOpen && <div className="dialog-shade"><div className="fluent-dialog schedule-assignment-dialog" role="dialog" aria-modal="true" aria-labelledby="assignment-title"><header id="assignment-title">Apply “{policy.name}” to cameras</header><p>Choose cameras or add a saved camera group to this schedule. Assignments are saved in this browser.</p><SearchField value={assignmentSearch} onChange={setAssignmentSearch} placeholder="Search cameras or locations"/><div className="assignment-group-row"><label>Add camera group<select defaultValue="" onChange={event => { const group = cameraGroups.find(item => item.id === event.target.value); if (group) setAssignmentIds(current => [...new Set([...current, ...group.cameras])]); event.target.value = ''; }}><option value="">Choose a group…</option>{cameraGroups.map(group => <option key={group.id} value={group.id}>{group.name} · {group.cameras.length}</option>)}</select></label><span>Individual cameras can still be adjusted below.</span></div><div className="assignment-camera-list">{filteredCameras.map(camera => <label key={camera.id}><input type="checkbox" checked={assignmentIds.includes(camera.id)} onChange={() => toggleAssignment(camera.id)}/><span><strong>{camera.name}</strong><small>{camera.location}</small></span><Status value={camera.status}/></label>)}</div><footer><span>{assignmentIds.length} selected</span><button onClick={() => setAssignmentOpen(false)}>Cancel</button><button className="primary-button" onClick={() => { updateCurrent(item => ({ ...item, assignedCameraIds: assignmentIds })); setAssignmentOpen(false); onToast(`${assignmentIds.length} camera assignment${assignmentIds.length === 1 ? '' : 's'} updated locally.`); }}>Apply</button></footer></div></div>}
  </div>;
}

function StorageManagement({ onStateChange }) {
  const [selected, setSelected] = useState(nvrs[0].id);
  const [search, setSearch] = useState('');
  const volumes = useMemo(() => nvrs.map(nvr => {
    const assigned = demoCameras.filter(camera => camera.nvr === nvr.id);
    const total = Number(nvr.capacity) || 0; const used = Number(nvr.used) || 0; const free = Math.max(0, total - used);
    return { id: nvr.id, name: `${nvr.id} storage`, recorder: nvr.name, type: 'Not reported', capacity: `${total.toFixed(1)} TB`, used: `${used.toFixed(1)} TB`, free: `${free.toFixed(1)} TB`, health: nvr.status, totalNumber: total, usedNumber: used, cameraCount: assigned.length, activeCameras: assigned.filter(camera => camera.status !== 'Offline').length };
  }), []);
  const rows = volumes.filter(item => `${item.id} ${item.name} ${item.recorder}`.toLowerCase().includes(search.toLowerCase()));
  const current = volumes.find(item => item.id === selected) ?? volumes[0];
  const total = volumes.reduce((sum, item) => sum + item.totalNumber, 0); const used = volumes.reduce((sum, item) => sum + item.usedNumber, 0); const free = total - used; const percent = total ? Math.round(used / total * 100) : 0;
  useEffect(() => { onStateChange?.({ dirty: false, canUndo: false, canRedo: false, section: 'Storage' }); }, [onStateChange]);
  return <div className="storage-workspace storage-management-workspace"><div className="storage-overview"><div><span>Total capacity</span><strong>{total.toFixed(1)} TB</strong></div><div><span>Used</span><strong>{used.toFixed(1)} TB</strong></div><div><span>Available</span><strong>{free.toFixed(1)} TB</strong></div><div className="storage-utilization"><span>Utilization <b>{percent}%</b></span><div className="storage-util-track"><i style={{ width: `${percent}%` }}/></div></div></div><div className="storage-inventory-toolbar"><strong>Recorder storage</strong><SearchField value={search} onChange={setSearch} placeholder="Find recorder"/><span>{rows.length} recorders</span></div><div className="storage-inventory-layout"><div className="storage-inventory-table"><DataTable className="storage-inventory-grid" columns={[{ key: 'name', label: 'Storage', width: '17%', render: value => <strong title={value}>{value}</strong> }, { key: 'recorder', label: 'Assigned recorder', width: '22%' }, { key: 'type', label: 'Type', width: '10%' }, { key: 'capacity', label: 'Capacity', width: '12%' }, { key: 'used', label: 'Used', width: '10%' }, { key: 'free', label: 'Available', width: '13%' }, { key: 'health', label: 'Status', width: '16%', render: value => <Status value={value}/> }]} rows={rows} selected={selected} onSelect={row => setSelected(row.id)}/></div><aside className="storage-detail"><header>Storage details</header>{current && <><h3>{current.name}</h3><div className="storage-detail-recorder">{current.recorder} · {current.id}</div><div className="storage-detail-bar"><div><span>Used</span><strong>{current.used}</strong></div><div className="storage-util-track"><i style={{ width: `${current.totalNumber ? current.usedNumber / current.totalNumber * 100 : 0}%` }}/></div><div className="storage-detail-capacity"><span>{current.free} available</span><span>{current.capacity} total</span></div></div><dl className="storage-detail-list"><div><dt>Recording cameras</dt><dd>{current.activeCameras} active of {current.cameraCount}</dd></div><div><dt>Storage type</dt><dd>Not reported</dd></div><div><dt>Disk health</dt><dd>Not reported</dd></div><div><dt>RAID configuration</dt><dd>Not reported</dd></div><div><dt>Retention policy</dt><dd>Not available in this demo data</dd></div><div><dt>Automatic overwrite</dt><dd>Not available in this demo data</dd></div><div><dt>Recorder status</dt><dd><Status value={current.health}/></dd></div></dl></>}</aside></div></div>;
}

function RecordingStorage({ onToast, onScheduleStateChange }) {
  const [section, setSection] = useState('Schedules');
  useEffect(() => { if (section === 'Storage') onScheduleStateChange?.({ dirty: false, canUndo: false, canRedo: false, section: 'Storage' }); }, [section, onScheduleStateChange]);
  return <div className="recording-storage-workspace">
    <div className="recording-storage-tabs" role="tablist" aria-label="Recording and storage views">
      {['Schedules', 'Storage'].map(value => <button key={value} role="tab" aria-selected={section === value} className={section === value ? 'is-selected' : ''} onClick={() => setSection(value)}>{value}</button>)}
    </div>
    {section === 'Schedules' ? <ScheduleEditor onToast={onToast} onStateChange={onScheduleStateChange}/> : <StorageManagement onStateChange={onScheduleStateChange}/>}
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
  const [liveCameraAssignments, setLiveCameraAssignments] = useState(demoCameras.slice(0, 16).map(camera => camera.id));
  const [selectedLiveCamera, setSelectedLiveCamera] = useState(demoCameras[0].id);
  const [liveFeedsActive, setLiveFeedsActive] = useState(true);
  const [liveInspectorOpen, setLiveInspectorOpen] = useState(true);
  const [contextualSelection, setContextualSelection] = useState(false);
  const [scheduleCommandState, setScheduleCommandState] = useState({ dirty: false, canUndo: false, canRedo: false, section: 'Schedules' });
  const [healthAutoRefresh, setHealthAutoRefresh] = useState(false);
  const showToast = message => { setToast(message); onToast?.(message); window.setTimeout(() => setToast(''), 2600); };
  const screenContent = {
    'live-view': <LiveView onToast={showToast} layout={liveLayout} setLayout={setLiveLayout} feedsActive={liveFeedsActive} showInspector={liveInspectorOpen} setShowInspector={setLiveInspectorOpen} selectedCameraId={selectedLiveCamera} setSelectedCameraId={setSelectedLiveCamera} assignments={liveCameraAssignments} setAssignments={setLiveCameraAssignments}/>,
    'video-wall': <ControlRoomDisplays layout={liveLayout} setLayout={setLiveLayout} assignments={liveCameraAssignments} setAssignments={setLiveCameraAssignments} selectedCameraId={selectedLiveCamera} setSelectedCameraId={setSelectedLiveCamera}/>,
    'system-health': <CameraHealth onToast={showToast} autoRefresh={healthAutoRefresh}/>,
    playback: <Playback onToast={showToast}/>,
    'smart-search': <Analytics onToast={showToast}/>,
    recordings: <Recordings onToast={showToast}/>,
    snapshots: <Snapshots/>,
    cameras: <Cameras onToast={showToast} onSelectionChange={setContextualSelection} onNavigate={onNavigate}/>,
    'camera-groups': <CameraGroups onToast={showToast}/>,
    recorders: <NvrDvr onToast={showToast} onSelectionChange={setContextualSelection}/>,
    'recording-and-storage': <RecordingStorage onToast={showToast} onScheduleStateChange={setScheduleCommandState}/>,
    'analytics-rules': <Analytics onToast={showToast}/>,
    'motion-detection': <MotionDetection onToast={showToast}/>,
    'recording-schedules': <ScheduleEditor onToast={showToast} onStateChange={setScheduleCommandState}/>,
    'storage-management': <StorageManagement/>,
    settings: <SettingsScreen onToast={showToast}/>,
    'event-logs': <EventLogs/>,
  }[screen];
  return <section className={`cctv-workspace${screen === 'smart-search' ? ' smart-search-page' : ''}`} aria-label={`${activeItem.label} CCTV workspace`}>
    <CommandBar screen={screen} onToast={showToast} onProperties={onProperties} onNavigate={onNavigate} liveLayout={liveLayout} setLiveLayout={setLiveLayout} liveFeedsActive={liveFeedsActive} setLiveFeedsActive={setLiveFeedsActive} liveInspectorOpen={liveInspectorOpen} setLiveInspectorOpen={setLiveInspectorOpen} contextualSelection={contextualSelection} scheduleCommandState={scheduleCommandState} healthAutoRefresh={healthAutoRefresh} setHealthAutoRefresh={setHealthAutoRefresh}/>
    <ScreenTab label={activeItem.label}/>
    <div className="cctv-screen-content">{screenContent ?? <div className="empty-workspace">This destination is unavailable in Demo Mode.</div>}</div>
    {toast && <div className="cctv-toast" role="status">{toast}</div>}
  </section>;
}
