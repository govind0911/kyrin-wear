export type StoreIconName='home'|'catalogue'|'story'|'contact'|'bag'|'saved'|'account'|'edit'|'menu'|'close'|'chevron'|'arrow';

export function StoreIcon({name}:{name:StoreIconName}){
 const paths:Record<StoreIconName,React.ReactNode>={
  home:<><path d="m3 10 9-7 9 7"/><path d="M5 9v12h14V9M9 21v-7h6v7"/></>,
  catalogue:<><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  story:<><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  contact:<><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></>,
  bag:<><path d="M5 8h14l2 13H3L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
  saved:<path d="M6 3h12v18l-6-4-6 4V3Z"/>,
  account:<><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
  edit:<><path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/></>,
  menu:<><path d="M3 8h18M7 16h14"/></>,
  close:<path d="m6 6 12 12M18 6 6 18"/>,
  chevron:<path d="m6 9 6 6 6-6"/>,
  arrow:<path d="M5 12h14m-6-6 6 6-6 6"/>,
 };
 return <svg data-glass-skip="" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
