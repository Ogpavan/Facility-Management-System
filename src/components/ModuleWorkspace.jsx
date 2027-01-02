import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Add20Regular, ArrowClockwise20Regular, ChevronDown12Regular, ChevronRight12Regular,
  Filter20Regular, MoreHorizontal20Regular, PanelRight20Regular,
} from '@fluentui/react-icons';
import FluentGlyph from './FluentGlyph';
import ModuleIcon from './ModuleIcon';
import CctvWorkspace from './CctvWorkspace';
import AccessWorkspace from './AccessWorkspace';
import ParkingWorkspace from './ParkingWorkspace';
import VisitorWorkspace from './VisitorWorkspace';
import FacilityWorkspace from './FacilityWorkspace';
import IncidentWorkspace from './IncidentWorkspace';
import AssetWorkspace from './AssetWorkspace';
import ReportsWorkspace from './ReportsWorkspace';
import AutomationWorkspace from './AutomationWorkspace';
import SystemWorkspace from './SystemWorkspace';
import './SharedTableDesign.css';
import useRevealHighlight from '../hooks/useRevealHighlight';
import { moduleNavigation, routeForItem } from '../data/moduleNavigation';

const sidebarWidthKey = 'elv.navigation.sidebar-width';
const sidebarCollapsedKey = 'elv.navigation.sidebar-collapsed';

function IconButton({ label, icon: Icon, onClick, active = false }) {
  const ref = useRevealHighlight();
  return <button ref={ref} className={`workspace-icon-button reveal-surface${active ? ' is-active' : ''}`} title={label} aria-label={label} onClick={onClick}>
    <Icon className="reveal-content" aria-hidden="true"/>
  </button>;
}

function NavigationCategory({ category, expanded, activeRoute, moduleId, onToggle, onNavigate, collapsed }) {
  const ref = useRevealHighlight();
  const categoryHasActive = category.items.some(item => routeForItem(moduleId, item) === activeRoute);
  const childId = `nav-${moduleId}-${category.id}`;
  return <div className={`navigation-category${categoryHasActive ? ' contains-active' : ''}`}>
    <button ref={ref} className="navigation-category-button reveal-surface" title={category.label} aria-expanded={collapsed ? false : expanded} aria-controls={!collapsed && expanded ? childId : undefined} onClick={onToggle} onKeyDown={event => {
      if ((event.key === 'ArrowRight' && !expanded) || (event.key === 'ArrowLeft' && expanded)) {
        event.preventDefault();
        onToggle();
      }
    }}>
      <NavigationChevron expanded={expanded}/>
      <FluentGlyph name={category.icon} size={18} className="navigation-category-icon reveal-content" style={{ color: category.color }} active={categoryHasActive}/>
      {!collapsed && <span className="navigation-category-label reveal-content">{category.label}</span>}
    </button>
    {!collapsed && expanded && <div className="navigation-children" id={childId}>
      {category.items.map(item => <NavigationItem key={item.id} item={item} active={routeForItem(moduleId, item) === activeRoute} onClick={() => onNavigate(routeForItem(moduleId, item))}/>)}
    </div>}
  </div>;
}

function NavigationChevron({ expanded }) {
  return <span className="navigation-chevron reveal-content">{expanded ? <ChevronDown12Regular/> : <ChevronRight12Regular/>}</span>;
}

function NavigationItem({ item, active, onClick }) {
  const ref = useRevealHighlight();
  return <button ref={ref} className="navigation-item reveal-surface" title={item.label} aria-current={active ? 'page' : undefined} onClick={onClick}>
    <span className="navigation-item-label reveal-content">{item.label}</span>
  </button>;
}

function NavigationTree({ module, activeRoute, onNavigate, collapsed, onExpand }) {
  const treeRef = useRef(null);
  const config = moduleNavigation[module.id];
  const activeCategory = config.categories.find(category => category.items.some(item => routeForItem(module.id, item) === activeRoute))?.id;
  const storageKey = `elv.navigation.expanded.${module.id}`;
  const [expanded, setExpanded] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(saved)) return saved;
    } catch { /* use module defaults */ }
    return config.categories[0] ? [config.categories[0].id] : [];
  });
  const [marker, setMarker] = useState({ top: 0, visible: false });

  useLayoutEffect(() => {
    const tree = treeRef.current;
    const activeItem = tree?.querySelector('.navigation-item[aria-current="page"]');
    if (!tree || !activeItem) {
      setMarker(current => ({ ...current, visible: false }));
      return;
    }
    const treeRect = tree.getBoundingClientRect();
    const itemRect = activeItem.getBoundingClientRect();
    setMarker({ top: itemRect.top - treeRect.top + tree.scrollTop + (itemRect.height - 16) / 2, visible: true });
  }, [activeRoute, expanded, collapsed]);

  useEffect(() => {
    if (activeCategory && !expanded.includes(activeCategory)) setExpanded(current => [...current, activeCategory]);
  }, [activeCategory]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(expanded));
  }, [expanded, storageKey]);

  const toggle = id => setExpanded(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]);
  const handleKeys = event => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    const items = [...event.currentTarget.querySelectorAll('button:not([hidden])')];
    const index = items.indexOf(document.activeElement);
    if (index < 0) return;
    event.preventDefault();
    items[(index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
  };

  return <nav ref={treeRef} className={`navigation-tree${collapsed ? ' is-collapsed' : ''}`} aria-label={`${module.lines.join(' ')} navigation`} onKeyDown={handleKeys}>
    {!collapsed && <span className="navigation-selection-indicator" style={{ transform: `translateY(${marker.top}px)`, opacity: marker.visible ? 1 : 0 }} aria-hidden="true"/>}
    {config.categories.map(category => <NavigationCategory key={category.id} category={category} expanded={expanded.includes(category.id)} activeRoute={activeRoute} moduleId={module.id} collapsed={collapsed} onToggle={() => { if (collapsed) onExpand(); toggle(category.id); }} onNavigate={onNavigate}/>) }
  </nav>;
}

function ResizableSidebar({ module, activeRoute, onNavigate, collapsed, onToggleCollapsed, width, setWidth }) {
  const sideRef = useRef(null);
  const collapseRef = useRevealHighlight();
  const [resizing, setResizing] = useState(false);
  const startResize = event => {
    if (collapsed) return;
    event.preventDefault();
    setResizing(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const resize = event => {
    if (!resizing || !sideRef.current) return;
    const left = sideRef.current.getBoundingClientRect().left;
    setWidth(Math.max(200, Math.min(320, event.clientX - left)));
  };
  const stopResize = () => setResizing(false);

  return <>
    <aside ref={sideRef} className={`secondary-sidebar${collapsed ? ' is-collapsed' : ''}`} style={{ width: collapsed ? 52 : width }}>
      <div className="secondary-sidebar-heading">
        {!collapsed && <span title={module.lines.join(' ')}>{module.lines.join(' ')}</span>}
        <button ref={collapseRef} className="sidebar-collapse-button reveal-surface" title={collapsed ? 'Expand navigation' : 'Collapse navigation'} aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'} onClick={onToggleCollapsed}>
          <PanelRight20Regular className="reveal-content" aria-hidden="true"/>
        </button>
      </div>
      <NavigationTree module={module} activeRoute={activeRoute} onNavigate={onNavigate} collapsed={collapsed} onExpand={() => onToggleCollapsed(false)}/>
    </aside>
    {!collapsed && <div className={`sidebar-resize-handle${resizing ? ' is-resizing' : ''}`} role="separator" aria-label="Resize navigation sidebar" aria-orientation="vertical" aria-valuemin={200} aria-valuemax={320} aria-valuenow={width} tabIndex={0} onPointerDown={startResize} onPointerMove={resize} onPointerUp={stopResize} onPointerCancel={stopResize} onKeyDown={event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        setWidth(value => Math.max(200, Math.min(320, value + (event.key === 'ArrowRight' ? 8 : -8))));
      }
    }}/>} 
  </>;
}

function WorkspaceTabs({ item, module }) {
  const ref = useRevealHighlight();
  return <div className="workspace-tabs" role="tablist" aria-label="Open workspace">
    <button ref={ref} className="workspace-tab reveal-surface" role="tab" aria-selected="true" title={item.label}>
      <ModuleIcon moduleId={module.id} size={18} label="" className="reveal-content"/>
      <span className="reveal-content">{item.label}</span>
    </button>
  </div>;
}

function CommandBarButton({ label, icon: Icon, onClick }) {
  const ref = useRevealHighlight();
  return <button ref={ref} className="command-button reveal-surface" title={label} onClick={onClick}><Icon className="reveal-content"/><span className="reveal-content">{label}</span></button>;
}

function CommandBar({ onToggleProperties, propertiesOpen }) {
  return <div className="command-bar" role="toolbar" aria-label="Workspace commands">
    <CommandBarButton label="New" icon={Add20Regular}/>
    <span className="command-divider"/>
    <IconButton label="Refresh workspace" icon={ArrowClockwise20Regular}/>
    <IconButton label="Filter" icon={Filter20Regular}/>
    <span className="command-spacer"/>
    <IconButton label="More commands" icon={MoreHorizontal20Regular}/>
    <span className="command-divider"/>
    <IconButton label="Toggle properties" icon={PanelRight20Regular} onClick={onToggleProperties} active={propertiesOpen}/>
  </div>;
}

function PropertiesPanel() {
  return <aside className="properties-panel" aria-label="Properties"><div className="properties-heading">Properties</div><div className="properties-empty">Select an item to view its properties.</div></aside>;
}

function ContextMenuButton({ label, onClick }) {
  const ref = useRevealHighlight();
  return <button ref={ref} className="context-menu-button reveal-surface" role="menuitem" onClick={onClick}><span className="reveal-content">{label}</span></button>;
}

function FluentContextMenu({ position, onClose, onProperties, onHome }) {
  const ref = useRef(null);
  useEffect(() => {
    const dismiss = event => { if (!ref.current?.contains(event.target)) onClose(); };
    const escape = event => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', dismiss); document.removeEventListener('keydown', escape); };
  }, [onClose]);
  return <div ref={ref} className="fluent-context-menu" role="menu" style={{ left: position.x, top: position.y }}>
    <ContextMenuButton label="Refresh view" onClick={onClose}/>
    <ContextMenuButton label="Properties" onClick={onProperties}/>
    <div className="context-menu-separator"/>
    <ContextMenuButton label="Return to Home" onClick={onHome}/>
  </div>;
}

function EmptyWorkspace({ item, onToggleProperties, onHome }) {
  const [contextMenu, setContextMenu] = useState(null);
  const closeMenu = () => setContextMenu(null);
  return <div className="empty-workspace" aria-label={`${item.label} workspace`} onContextMenu={event => {
    event.preventDefault();
    setContextMenu({
      x: Math.min(event.clientX, window.innerWidth - 204),
      y: Math.min(event.clientY, window.innerHeight - 132),
    });
  }}>
    <span>{item.label}</span>
    {contextMenu && <FluentContextMenu position={contextMenu} onClose={closeMenu} onProperties={() => { onToggleProperties(); closeMenu(); }} onHome={() => { onHome(); closeMenu(); }}/>}
  </div>;
}

function StatusBar({ module, item }) {
  return <footer className="module-status-bar">
    <span>UI preview · No hardware connected</span><span className="status-separator"/>
    <span>Main Campus</span><span className="status-spacer"/>
    <span>{module.lines.join(' ')}</span><span className="status-separator"/>
    <span>0 selected</span><span className="status-separator"/>
    <span>ELV FM · v1.0</span>
  </footer>;
}

export default function ModuleWorkspace({ module, activeRoute, activeItem, onNavigate, onHome }) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(sidebarCollapsedKey) === 'true');
  const [width, setWidth] = useState(() => {
    const saved = Number(localStorage.getItem(sidebarWidthKey));
    return saved >= 200 && saved <= 320 ? saved : 232;
  });
  const [propertiesOpen, setPropertiesOpen] = useState(false);

  useEffect(() => localStorage.setItem(sidebarCollapsedKey, String(collapsed)), [collapsed]);
  useEffect(() => localStorage.setItem(sidebarWidthKey, String(width)), [width]);
  const toggleProperties = () => setPropertiesOpen(value => !value);

  return <div className="module-frame">
    <div className="workspace-main">
      <ResizableSidebar module={module} activeRoute={activeRoute} onNavigate={onNavigate} collapsed={collapsed} onToggleCollapsed={() => setCollapsed(value => !value)} width={width} setWidth={setWidth}/>
      <section className="workspace-center" aria-label={`${module.lines.join(' ')} workspace`}>
        {module.id === 'cctv' ? <CctvWorkspace activeItem={activeItem} onNavigate={onNavigate} onProperties={toggleProperties}/> : module.id === 'access' ? <AccessWorkspace activeItem={activeItem} onNavigate={onNavigate}/> : module.id === 'parking' ? <ParkingWorkspace activeItem={activeItem} onNavigate={onNavigate}/> : module.id === 'visitor' ? <VisitorWorkspace activeItem={activeItem} onNavigate={onNavigate}/> : module.id === 'facility' ? <FacilityWorkspace activeItem={activeItem} onNavigate={onNavigate}/> : module.id === 'incident' ? <IncidentWorkspace activeItem={activeItem} onNavigate={onNavigate}/> : module.id === 'asset' ? <AssetWorkspace activeItem={activeItem} onNavigate={onNavigate}/> : module.id === 'reports' ? <ReportsWorkspace activeItem={activeItem} onNavigate={onNavigate}/> : module.id === 'automation' ? <AutomationWorkspace activeItem={activeItem} onNavigate={onNavigate}/> : module.id === 'system' ? <SystemWorkspace activeItem={activeItem} onNavigate={onNavigate}/> : <>
          <CommandBar onToggleProperties={toggleProperties} propertiesOpen={propertiesOpen}/>
          <WorkspaceTabs item={activeItem} module={module}/>
          <EmptyWorkspace item={activeItem} onToggleProperties={toggleProperties} onHome={onHome}/>
        </>}
      </section>
      {propertiesOpen && <PropertiesPanel/>}
    </div>
    <StatusBar module={module} item={activeItem}/>
  </div>;
}
