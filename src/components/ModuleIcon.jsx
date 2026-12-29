import { iconAssetPath, iconRegistry } from '../data/iconRegistry';

const availableSizes = [24, 32, 48, 64, 128, 256, 512];

export default function ModuleIcon({ moduleId, size = 32, label, className = '' }) {
  const entry = iconRegistry[moduleId];
  if (!entry) return null;
  const sourceSize = availableSizes.find(candidate => candidate >= size) ?? 512;
  const candidates = availableSizes.filter(candidate => candidate >= size);
  const srcSet = candidates.map(candidate => `${iconAssetPath(moduleId, candidate)} ${candidate / size}x`).join(', ');
  const accessibleLabel = label ?? entry.label;

  return <img
    className={`module-icon-image${className ? ` ${className}` : ''}`}
    src={iconAssetPath(moduleId, sourceSize)}
    srcSet={srcSet}
    width={size}
    height={size}
    alt={accessibleLabel}
    style={{ width: size, height: size, objectFit: 'contain' }}
  />;
}
