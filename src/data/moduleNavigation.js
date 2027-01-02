const slug = value => value.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const group = (label, icon, color, names) => ({
  id: slug(label), label, icon, color,
  items: names.map(name => typeof name === 'string'
    ? ({ id: slug(name), label: name, route: slug(name) })
    : ({ id: name.id ?? slug(name.route ?? name.label), label: name.label, route: name.route ?? slug(name.label) })),
});
const nav = (defaultRoute, categories, contextualRoutes = []) => ({ defaultRoute, categories, contextualRoutes });

export const moduleNavigation = {
  cctv: nav('live-view', [
    group('Monitoring', 'Video20Regular', '#0078D4', ['Live View']),
    group('Investigation', 'Search20Regular', '#0078D4', ['Playback', 'Smart Search']),
    group('Devices', 'VideoSecurity20Regular', '#0078D4', ['Cameras', 'Recorders']),
    group('Configuration', 'Settings20Regular', '#616161', ['Recording & Storage', 'System Health']),
  ], [
    { id: 'video-wall', label: 'Control Room', route: 'video-wall', categoryId: 'contextual' },
    { id: 'camera-groups', label: 'Camera Groups', route: 'camera-groups', categoryId: 'contextual' },
    { id: 'snapshots', label: 'Snapshots', route: 'snapshots', categoryId: 'contextual' },
    { id: 'recordings', label: 'Recordings', route: 'recordings', categoryId: 'contextual' },
    { id: 'motion-detection', label: 'Motion Detection', route: 'motion-detection', categoryId: 'contextual' },
    { id: 'analytics-rules', label: 'Analytics Rules', route: 'analytics-rules', categoryId: 'contextual' },
    { id: 'event-logs', label: 'Event Logs', route: 'event-logs', categoryId: 'contextual' },
    { id: 'settings', label: 'CCTV Settings', route: 'settings', categoryId: 'contextual' },
  ]),
  access: nav('live-monitoring', [
    group('Monitoring', 'ShieldCheckmark20Regular', '#0078D4', ['Live Monitoring', 'Activity Logs']),
    group('Personnel', 'PeopleTeam20Regular', '#0078D4', ['Cardholders', 'Access Groups']),
    group('Access Management', 'ShieldLock20Regular', '#0078D4', ['Access Rules', 'Time Schedules']),
    group('Configuration', 'Settings20Regular', '#616161', ['Devices', 'Settings']),
  ]),
  parking: nav('live-parking', [
    group('Monitoring', 'VehicleCar20Regular', '#0078D4', ['Live Parking', 'Vehicle Activity']),
    group('Management', 'VehicleCarProfile20Regular', '#0078D4', ['Vehicles', 'Parking Allocation']),
    group('Operations', 'CalendarCheckmark20Regular', '#107C10', ['Reservations', 'Violations']),
    group('Configuration', 'Settings20Regular', '#616161', ['Parking Zones', 'Devices & Settings']),
  ]),
  visitor: nav('reception-desk', [
    group('Reception', 'PersonAdd20Regular', '#8764B8', ['Reception Desk', 'Expected Visitors']),
    group('Visits', 'CalendarPerson20Regular', '#0078D4', ['Active Visits', 'Visit History']),
    group('Directory', 'People20Regular', '#0078D4', ['Visitors', 'Hosts & Contractors']),
    group('Configuration', 'Settings20Regular', '#616161', ['Visitor Policies', 'Settings']),
  ]),
  facility: nav('command-center', [
    group('Overview', 'Board20Regular', '#0078D4', ['Command Center', 'Facility Overview']),
    group('Facility Explorer', 'BuildingMultiple20Regular', '#0078D4', ['Interactive Map', 'Floor Plans']),
    group('Monitoring', 'Pulse20Regular', '#0078D4', ['System Health', 'Live Events']),
  ]),
  incident: nav('incident-console', [
    group('Operations', 'AlertUrgent20Regular', '#D13438', ['Incident Console', 'All Incidents']),
    group('Investigation', 'Search20Regular', '#8764B8', ['Investigations', 'Evidence']),
    group('Response', 'ShieldTask20Regular', '#D13438', ['Response Plans', 'Escalations']),
    group('Configuration', 'Settings20Regular', '#616161', ['Incident Policies', 'Settings']),
  ]),
  asset: nav('asset-register', [
    group('Assets', 'Box20Regular', '#0078D4', ['Asset Register', 'Inventory']),
    group('Maintenance', 'Wrench20Regular', '#107C10', ['Work Orders', 'Maintenance Plans']),
    group('Planning', 'CalendarClock20Regular', '#0078D4', ['Calendar', 'Inspections']),
    group('Resources', 'PeopleTeam20Regular', '#8764B8', ['Technicians', 'Vendors & Contracts']),
    group('Configuration', 'Settings20Regular', '#616161', ['Settings']),
  ]),
  reports: nav('report-center', [
    group('Reports', 'DataBarVertical20Regular', '#0078D4', ['Report Center', 'Saved Reports']),
    group('Analytics', 'DataTrending20Regular', '#0078D4', ['Operational Analytics', 'Security Analytics']),
    group('Report Management', 'DocumentSettings20Regular', '#616161', ['Report Builder', 'Scheduled Reports']),
  ]),
  automation: nav('live-alerts', [
    group('Alerts', 'Alert20Regular', '#EAA300', ['Live Alerts', 'Alert History']),
    group('Automation', 'Flash20Regular', '#EAA300', ['Automation Rules', 'Workflows']),
    group('Notifications', 'Mail20Regular', '#0078D4', ['Channels', 'Templates']),
    group('Configuration', 'Settings20Regular', '#616161', ['Escalation Policies', 'Execution Logs']),
  ]),
  system: nav('organization', [
    group('General', 'Settings20Regular', '#616161', ['Organization', 'Preferences']),
    group('Facility', 'Building20Regular', '#0078D4', ['Facility Structure', 'Infrastructure']),
    group('Security', 'PersonLock20Regular', '#0078D4', ['Users', 'Roles & Permissions']),
    group('Integrations', 'PlugConnected20Regular', '#8764B8', ['System Integrations', 'API Management']),
    group('Administration', 'ShieldSettings20Regular', '#616161', ['Backup & Restore', 'Audit Logs', 'System Information']),
  ]),
};

export const navigationRoutes = Object.fromEntries(Object.entries(moduleNavigation).flatMap(([moduleId, config]) => {
  const visible = config.categories.flatMap(category => category.items.map(item => [`/${moduleId}/${item.route}`, { ...item, moduleId, categoryId: category.id }]));
  const contextual = config.contextualRoutes.map(item => [`/${moduleId}/${item.route}`, { ...item, moduleId }]);
  return [...visible, ...contextual];
}));

export const moduleDefaultRoute = moduleId => `/${moduleId}/${moduleNavigation[moduleId].defaultRoute}`;
export const routeForItem = (moduleId, item) => `/${moduleId}/${item.route}`;
