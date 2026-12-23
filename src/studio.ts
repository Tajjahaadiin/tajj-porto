// Shared by the two lazy-loaded scenes for the lifetime of this page.
export const lighting = ['Day', 'Sunset', 'Night'] as const;
export const studio = { booth:'Expo', color:'#185293', decor:'Clean', character:'Scout', light:'Day' };
export const studioEvents = new EventTarget();
export let souvenir: {name:string; color:string} | undefined;
export function carry(item?: typeof souvenir) {
  souvenir=item;
  studioEvents.dispatchEvent(new Event('change'));
}
let previous:typeof studio | undefined;
const presets = [
  {booth:'Market',color:'#287459',decor:'Plants',character:'Artist',light:'Day'},
  {booth:'Expo',color:'#862e69',decor:'Balloons',character:'DJ',light:'Night'},
  {booth:'Market',color:'#e65527',decor:'Clean',character:'Scout',light:'Sunset'},
];
export function customize(changes:Partial<typeof studio>) {
  if(!Object.entries(changes).some(([key,value])=>studio[key as keyof typeof studio]!==value)) return;
  previous={...studio};
  Object.assign(studio,changes);
  studioEvents.dispatchEvent(new Event('change'));
}
export function surprise() {
  const choices=presets.filter(p=>p.color!==studio.color);
  customize(choices[Math.floor(Math.random()*choices.length)]);
}
export function canUndo() { return !!previous; }
export function undo() {
  if(!previous) return;
  Object.assign(studio,previous);
  previous=undefined;
  studioEvents.dispatchEvent(new Event('change'));
}
