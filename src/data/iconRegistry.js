const base = '/assets/icons/modules';

export const iconRegistry = {
  cctv: { file: 'cctv', label: 'CCTV Management' },
  access: { file: 'access-control', label: 'Access Control' },
  parking: { file: 'parking', label: 'Parking Management' },
  visitor: { file: 'visitor', label: 'Visitor Management' },
  facility: { file: 'facility-dashboard', label: 'Facility Dashboard' },
  incident: { file: 'incident', label: 'Incident Management' },
  asset: { file: 'maintenance', label: 'Asset and Maintenance' },
  reports: { file: 'reports', label: 'Reports and Analytics' },
  automation: { file: 'automation', label: 'Automation and Alerts' },
  system: { file: 'configuration', label: 'System Configuration' },
  building: { file: 'building', label: 'ELV Facility Management' },
};

export const iconAssetPath = (id, size) => `${base}/${size}/${iconRegistry[id].file}.png`;
