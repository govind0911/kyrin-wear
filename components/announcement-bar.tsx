import Link from 'next/link';

export function AnnouncementBar({open}:{open:boolean}){
 const message=open?'Kyrin Wear · The collection':'The first drop is coming';
 return <div className="kw-announcement">
  <Link href={open?'/#home-collection':'/#first-drop'} prefetch={false} className="kw-announcement-link" aria-label={message}>
   <span className="kw-announcement-message">{message}</span>
  </Link>
 </div>;
}
