const buildings = [
  { name: 'Administration Building', floors: ['Ground Floor', 'First Floor'] },
  { name: 'Operations Building', floors: ['Control Room', 'First Floor'] },
  { name: 'Parking Complex', floors: ['Level P1', 'Level P2'] },
  { name: 'Warehouse', floors: ['Loading Bay', 'Storage'] },
  { name: 'Perimeter', floors: ['North Gate', 'South Gate'] },
];

const cameraTypes = ['Fixed Dome', 'Bullet', 'PTZ', 'Fisheye', 'ANPR'];
const locations = [
  'Main Lobby', 'Reception', 'North Entrance', 'South Entrance', 'Loading Bay', 'Lift Lobby',
  'Corridor A', 'Perimeter North', 'Perimeter South', 'Parking Entry', 'Parking Exit', 'Server Room',
];
const resolutions = ['1920 × 1080', '2560 × 1440', '3840 × 2160'];

export const cctvBuildings = buildings;

export const cameras = Array.from({ length: 48 }, (_, index) => {
  const idNumber = index + 1;
  const building = buildings[index % buildings.length];
  const floor = building.floors[Math.floor(index / buildings.length) % building.floors.length];
  const status = idNumber <= 42 ? 'Online' : idNumber <= 45 ? 'Offline' : idNumber <= 47 ? 'Warning' : 'Maintenance';
  const type = cameraTypes[index % cameraTypes.length];
  return {
    id: `CAM-${String(idNumber).padStart(3, '0')}`,
    name: `${building.name.split(' ')[0]} ${locations[index % locations.length]}`,
    type,
    building: building.name,
    floor,
    location: `${building.name} · ${floor} · ${locations[index % locations.length]}`,
    ip: `10.24.${20 + (index % 5)}.${30 + idNumber}`,
    manufacturer: ['Axis', 'Hanwha Vision', 'Bosch', 'Hikvision'][index % 4],
    model: ['Q3536-LVE', 'XNV-8080R', 'NBE-5704-AL', 'DS-2CD'][index % 4],
    protocol: index % 3 === 0 ? 'ONVIF' : 'RTSP',
    resolution: resolutions[index % resolutions.length],
    fps: status === 'Offline' ? 0 : [25, 30, 20][index % 3],
    bitrate: status === 'Offline' ? 0 : 2.1 + (index % 8) * 0.42,
    latency: status === 'Offline' ? null : 18 + (index % 9) * 7,
    packetLoss: status === 'Warning' ? 1.4 + (index % 2) * 0.8 : 0,
    uptime: status === 'Offline' ? '—' : `${12 + (index % 29)}d ${String(index % 24).padStart(2, '0')}h`,
    status,
    recording: status === 'Online' || status === 'Warning' ? (index % 4 === 0 ? 'Motion' : 'Continuous') : 'Stopped',
    firmware: `v${5 + (index % 3)}.${(index % 7) + 1}.${(index % 4) + 2}`,
    nvr: `NVR-${String((index % 4) + 1).padStart(2, '0')}`,
    lastSeen: status === 'Offline' ? `2026-12-29 0${index % 8}:42:18` : '2026-12-29 09:42:18',
    connectedAt: '2026-12-29 06:00:00',
  };
});

export const nvrs = Array.from({ length: 4 }, (_, index) => ({
  id: `NVR-${String(index + 1).padStart(2, '0')}`,
  name: ['Administration Recorder', 'Operations Recorder', 'Parking Recorder', 'Warehouse Recorder'][index],
  type: 'NVR', manufacturer: ['Milestone', 'Hanwha Vision', 'Axis', 'Bosch'][index],
  model: ['R5-64', 'XRN-3210B2', 'S3008', 'DIVAR IP'][index],
  ip: `10.24.10.${10 + index}`, channels: 16,
  activeChannels: cameras.filter(camera => camera.nvr === `NVR-${String(index + 1).padStart(2, '0')}` && camera.status !== 'Offline').length,
  capacity: 16, used: [11.8, 9.4, 13.2, 8.7][index], firmware: `4.${index + 2}.18`, status: 'Online',
}));

export const recordings = Array.from({ length: 36 }, (_, index) => {
  const camera = cameras[(index * 7) % cameras.length];
  const startHour = 6 + (index % 14);
  const minute = (index * 7) % 60;
  const duration = 60 + (index * 13) % 540;
  const type = ['Continuous', 'Motion', 'Event', 'Manual'][index % 4];
  return {
    id: `REC-${String(4820 + index).padStart(6, '0')}`,
    cameraId: camera.id,
    camera: camera.name,
    start: `2026-12-${String(29 - (index % 3)).padStart(2, '0')} ${String(startHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00`,
    end: `2026-12-${String(29 - (index % 3)).padStart(2, '0')} ${String(Math.min(23, startHour + Math.floor((minute + duration) / 60))).padStart(2, '0')}:${String((minute + duration) % 60).padStart(2, '0')}:00`,
    duration: `${Math.floor(duration / 60)}m ${duration % 60}s`, type,
    size: `${(0.14 + (index % 8) * 0.09).toFixed(2)} GB`, storage: camera.nvr,
    protected: index % 9 === 0,
  };
});

export const snapshots = Array.from({ length: 30 }, (_, index) => {
  const camera = cameras[(index * 5) % cameras.length];
  return {
    id: `IMG-${String(9200 + index).padStart(5, '0')}`, cameraId: camera.id, camera: camera.name,
    captured: `2026-12-${String(29 - (index % 3)).padStart(2, '0')} ${String(7 + (index % 12)).padStart(2, '0')}:${String((index * 11) % 60).padStart(2, '0')}:12`,
    resolution: camera.resolution, size: `${(1.2 + (index % 6) * 0.4).toFixed(1)} MB`,
    source: index % 3 === 0 ? 'Event' : 'Manual',
  };
});

export const analyticsEvents = Array.from({ length: 24 }, (_, index) => {
  const camera = cameras[(index * 3) % cameras.length];
  return {
    id: `AI-${String(6100 + index).padStart(5, '0')}`,
    type: ['Person Detection', 'Vehicle Detection', 'Line Crossing', 'Intrusion Detection', 'Loitering', 'Object Left Behind'][index % 6],
    timestamp: `2026-12-29 ${String(7 + (index % 12)).padStart(2, '0')}:${String((index * 9) % 60).padStart(2, '0')}:06`,
    cameraId: camera.id, camera: camera.name, location: camera.location,
    confidence: `${82 + (index * 7) % 18}%`, severity: index % 8 === 0 ? 'High' : index % 3 === 0 ? 'Medium' : 'Low',
    review: index % 5 === 0 ? 'Reviewed' : 'Needs review',
  };
});

export const eventLogs = Array.from({ length: 40 }, (_, index) => {
  const camera = cameras[(index * 11) % cameras.length];
  const type = ['Camera Online', 'Motion Detected', 'Recording Started', 'Connection Warning', 'Storage Check', 'User Snapshot'][index % 6];
  const level = type.includes('Warning') ? 'Warning' : type.includes('Detected') ? 'Information' : index % 11 === 0 ? 'Error' : 'Information';
  return {
    id: 104820 + index, level,
    timestamp: `2026-12-29 ${String(7 + (index % 12)).padStart(2, '0')}:${String((index * 3) % 60).padStart(2, '0')}:${String((index * 13) % 60).padStart(2, '0')}`,
    source: type, device: camera.id, category: type.split(' ')[0],
    description: `${type} · ${camera.name}`,
  };
});

export const cameraGroups = [
  { id: 'group-entrances', name: 'Building Entrances', cameras: cameras.filter(camera => /Entrance|Lobby|Reception/.test(camera.name)).slice(0, 8).map(camera => camera.id) },
  { id: 'group-reception', name: 'Reception Areas', cameras: cameras.filter(camera => /Reception|Lobby/.test(camera.name)).slice(0, 5).map(camera => camera.id) },
  { id: 'group-parking', name: 'Parking Cameras', cameras: cameras.filter(camera => camera.building === 'Parking Complex').map(camera => camera.id) },
  { id: 'group-perimeter', name: 'Perimeter Security', cameras: cameras.filter(camera => camera.building === 'Perimeter').map(camera => camera.id) },
  { id: 'group-critical', name: 'Critical Areas', cameras: cameras.filter(camera => camera.status !== 'Online').map(camera => camera.id) },
  { id: 'group-ptz', name: 'PTZ Cameras', cameras: cameras.filter(camera => camera.type === 'PTZ').map(camera => camera.id) },
];
