const strokes={
  sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  sunset:'<path d="M2 17h20M5 21h14M6.5 17a5.5 5.5 0 1 1 11 0M12 4v3m-7 2-2-2m16 2 2-2"/>',
  night:'<path d="M20.7 14.8A9 9 0 0 1 9.2 3.3a9 9 0 1 0 11.5 11.5z"/>',
  tag:'<path d="M3 4a1 1 0 0 1 1-1h8l9 9a1 1 0 0 1 0 1L13 21a1 1 0 0 1-1 0l-9-9Z"/><circle cx="8" cy="8" r="1.35"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M11 11h1v5m-1.4 0h2.8M12 7.6V8"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
  play:'<path fill="currentColor" d="M7 4.8v14.4L19 12z"/>',
  pause:'<path stroke-width="3.5" d="M8.5 5v14m7-14v14"/>',
  close:'<path d="M5 5l14 14M19 5L5 19"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/>'
}
export function icon(name){
  return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+strokes[name]+'</svg>'
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
