import { useState } from 'react';
import { MoreHorizontal20Regular } from '@fluentui/react-icons';
import { moduleNavigation } from '../data/moduleNavigation';

export default function WorkspaceMoreOptions({ moduleId, onNavigate, actions = [] }) {
  const [open, setOpen] = useState(false);
  const module = moduleNavigation[moduleId];
  const routes = module?.categories.flatMap(category => category.items.map(item => ({ ...item, group: category.label }))) ?? [];
  return <div className="workspace-more-options">
    <button className="cctv-command-button" aria-label="More Options" aria-expanded={open} onClick={() => setOpen(value => !value)}><MoreHorizontal20Regular aria-hidden="true"/><span>More Options</span></button>
    {open && <div className="cctv-tools-menu" role="menu" aria-label="More workspace options">
      {actions.map(action => <button key={action.label} role="menuitem" onClick={() => { action.onSelect?.(); setOpen(false); }}>{action.label}</button>)}
      {actions.length > 0 && routes.length > 0 && <hr/>}
      {routes.map(item => <button key={item.route} role="menuitem" onClick={() => { onNavigate?.(`/${moduleId}/${item.route}`); setOpen(false); }}>{item.label}</button>)}
    </div>}
  </div>;
}
