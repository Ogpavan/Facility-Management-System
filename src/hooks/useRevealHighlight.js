import { useEffect, useRef } from 'react';

const surfaces = new Map();
const REVEAL_RADIUS = 74;
let listening = false;
let animationFrame = 0;

function updateSurfaces(event) {
  if (event.pointerType === 'touch') return;

  for (const [element, state] of surfaces) {
    if (!element.isConnected) {
      surfaces.delete(element);
      continue;
    }

    const bounds = element.getBoundingClientRect();
    const x = Math.min(Math.max(event.clientX, bounds.left), bounds.right);
    const y = Math.min(Math.max(event.clientY, bounds.top), bounds.bottom);
    const distance = Math.hypot(event.clientX - x, event.clientY - y);
    const isInside = event.clientX >= bounds.left && event.clientX <= bounds.right && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
    const strength = isInside ? 1 : state.proximity ? Math.max(0, 1 - distance / REVEAL_RADIUS) : 0;

    if (strength > 0) {
      state.targetX = event.clientX - bounds.left;
      state.targetY = event.clientY - bounds.top;
      requestPositionFrame();
    }
    element.style.setProperty('--reveal-strength', strength.toFixed(3));
  }
}

function animatePositions() {
  let needsAnotherFrame = false;
  for (const [element, state] of surfaces) {
    const dx = state.targetX - state.x;
    const dy = state.targetY - state.y;
    if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
      state.x += dx * 0.18;
      state.y += dy * 0.18;
      element.style.setProperty('--reveal-x', `${state.x.toFixed(1)}px`);
      element.style.setProperty('--reveal-y', `${state.y.toFixed(1)}px`);
      needsAnotherFrame = true;
    } else {
      state.x = state.targetX;
      state.y = state.targetY;
    }
  }
  animationFrame = needsAnotherFrame ? window.requestAnimationFrame(animatePositions) : 0;
}

function requestPositionFrame() {
  if (!animationFrame) animationFrame = window.requestAnimationFrame(animatePositions);
}

function resetSurfaces() {
  for (const element of surfaces.keys()) element.style.setProperty('--reveal-strength', '0');
}

function handlePointerOut(event) {
  if (!event.relatedTarget) resetSurfaces();
}

function register(element, proximity) {
  if (!element) return () => {};
  const bounds = element.getBoundingClientRect();
  surfaces.set(element, {
    x: bounds.width / 2,
    y: bounds.height / 2,
    targetX: bounds.width / 2,
    targetY: bounds.height / 2,
    proximity,
  });
  element.style.setProperty('--reveal-x', `${bounds.width / 2}px`);
  element.style.setProperty('--reveal-y', `${bounds.height / 2}px`);
  if (!listening) {
    window.addEventListener('pointermove', updateSurfaces, { passive: true });
    window.addEventListener('pointerout', handlePointerOut);
    listening = true;
  }
  return () => {
    surfaces.delete(element);
    element.style.setProperty('--reveal-strength', '0');
    if (surfaces.size === 0 && listening) {
      window.removeEventListener('pointermove', updateSurfaces);
      window.removeEventListener('pointerout', handlePointerOut);
      listening = false;
    }
  };
}

export default function useRevealHighlight({ proximity = false } = {}) {
  const ref = useRef(null);
  useEffect(() => register(ref.current, proximity), [proximity]);
  return ref;
}
