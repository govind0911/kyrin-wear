'use client';
import {GlassButton} from '@/components/liquid-glass/glass-button';
import {GlassLink} from '@/components/glass-link';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {createContext,useContext,useEffect,useRef,useState} from 'react';
import type {CartLine} from '@/lib/types';
import {addCartLine,changeCartLine} from '@/lib/cart-ui';
import type {Launch} from '@/lib/launch';
import {Newsletter} from './saved';
import {ComingSoon} from './coming-soon';
import {BrandLockup,BRAND_YEAR} from './brand';
import {CatalogueMenu} from './catalogue-menu';
import {StoreIcon,type StoreIconName} from './store-icon';
import {BrandIntro} from './brand-intro';
import {AnnouncementBar} from './announcement-bar';
import {catalogueHref,catalogueSections} from '@/lib/catalogue-navigation';
const CartContext=createContext<{lines:CartLine[];add:(x:CartLine)=>boolean;change:(id:string,qty:number)=>void;clear:()=>void}>({lines:[],add:()=>false,change:()=>{},clear:()=>{}});
export const useCart=()=>useContext(CartContext);
export function StoreShell({children,launch}:{children:React.ReactNode;launch:Launch}){
 const pathname=usePathname();
 const [lines,setLines]=useState<CartLine[]>([]),[ready,setReady]=useState(false),[menu,setMenu]=useState(false);
 const cart=useRef<CartLine[]>([]);
 const nav=useRef<HTMLElement>(null);
 const updateCart=(next:CartLine[])=>{cart.current=next;setLines(next);};
 useEffect(()=>{try{const x=JSON.parse(localStorage.getItem('kh-cart')||'[]');if(Array.isArray(x))updateCart(x);}catch{}setReady(true);},[]);
 useEffect(()=>{if(ready){try{localStorage.setItem('kh-cart',JSON.stringify(lines));}catch{/* Cart remains available for this session. */}}},[lines,ready]);
 useEffect(()=>setMenu(false),[pathname]);
 useEffect(()=>{
  if(!menu)return;
  const previousOverflow=document.body.style.overflow;
  document.body.style.overflow='hidden';
  const close=(event:KeyboardEvent)=>{if(event.key==='Escape')setMenu(false);};
  const outside=(event:PointerEvent)=>{if(nav.current&&!nav.current.contains(event.target as Node))setMenu(false);};
  window.addEventListener('keydown',close);
  document.addEventListener('pointerdown',outside);
  return ()=>{
   document.body.style.overflow=previousOverflow;
   window.removeEventListener('keydown',close);
   document.removeEventListener('pointerdown',outside);
  };
 },[menu]);
 const add=(x:CartLine)=>{const result=addCartLine(cart.current,x);if(result.added)updateCart(result.lines);return result.added;};
 const change=(id:string,qty:number)=>updateCart(changeCartLine(cart.current,id,qty));
 const context={lines,add,change,clear:()=>updateCart([])};
 if(pathname.startsWith('/admin'))return <CartContext.Provider value={context}>{children}</CartContext.Provider>;
 const links=launch.open?[['/edits','The Edit'],['/about','Our Story'],['/contact','Contact']]:[['/about','Our Story'],['/contact','Contact']];
 const navLink=(url:string,label:string,icon:StoreIconName)=> <GlassLink key={url} href={url} current={pathname===url} className="kw-glass-nav"><StoreIcon name={icon}/>{label}</GlassLink>;
 return <CartContext.Provider value={context}><BrandIntro/>
 <AnnouncementBar open={launch.open}/>
 <nav ref={nav} className="es-nav" aria-label="Store navigation"><Link className="es-logo" href="/" onClick={()=>setMenu(false)}><BrandLockup/></Link>
  <div className="es-links">{navLink('/','Home','home')}<CatalogueMenu/>{links.map(([url,label])=>navLink(url,label,url==='/about'?'story':url==='/edits'?'edit':'contact'))}</div>
  <div className="es-nav-right">{launch.open?<>{navLink('/account','Account','account')}{navLink('/wishlist','Saved','saved')}{navLink('/cart','Bag ('+lines.reduce((n,i)=>n+i.qty,0)+')','bag')}</>:navLink('/#notify','Updates','contact')}
  <div className="kw-mobile-dropdown"><CatalogueMenu compact/></div>
  <GlassButton size="lg" className="kw-mobile-toggle max-md:px-3! max-md:gap-0!" onClick={()=>setMenu(open=>!open)} aria-expanded={menu} aria-controls="store-mobile-menu"><StoreIcon name={menu?'close':'menu'}/><span className="max-md:sr-only">{menu?'Close':'Menu'}</span></GlassButton></div>
 {menu&&<div id="store-mobile-menu" className="es-mobile open kw-mobile-menu">
  <Link href="/" onClick={()=>setMenu(false)}>Home</Link>
  <div className="kw-mobile-menu-label">Catalogue</div>
  <div className="kw-mobile-categories">{catalogueSections.map(s=><Link key={s.slug} href={catalogueHref(s.slug)} prefetch={false} aria-current={pathname===catalogueHref(s.slug)?'page':undefined} onClick={()=>setMenu(false)}>{s.label}</Link>)}</div>
  <div className="kw-mobile-menu-label">Information</div>
  {[...links,...(launch.open?[['/cart','Bag'],['/wishlist','Saved'],['/account','Account']]:[['/#notify','Launch updates']])].map(([url,label])=><Link key={url} href={url} prefetch={false} onClick={()=>setMenu(false)}>{label}</Link>)}</div>}
 </nav>
 {!launch.open&&/^\/(cart|checkout|wishlist|edits)(\/|$)/.test(pathname)?<ComingSoon/>:children}
 <footer className="es-foot"><div className="es-foot-grid">
  <div><div className="es-foot-brand"><BrandLockup/></div><p className="es-foot-desc">Independent streetwear for everyday expression.</p><div className="es-social">
    <GlassLink href={launch.instagram}>Instagram</GlassLink></div></div>
  <nav className="es-foot-links" aria-label="Explore"><h2>EXPLORE</h2><Link href="/">Home</Link><Link href="/catalogue">All drops</Link><Link href="/catalogue/new">New drops</Link><Link href="/about">Our Story</Link><Link href="/#notify">Launch updates</Link>{launch.open&&<Link href="/account">Account</Link>}</nav>
  <nav className="es-foot-links" aria-label="Policies"><h2>POLICIES</h2><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms & Conditions</Link><Link href="/returns">Return Policy</Link><Link href="/shipping">Shipping Policy</Link>{launch.open&&<Link href="/track">Track Order</Link>}</nav>
  <nav className="es-foot-links" aria-label="Contact"><h2>CONTACT</h2><Link href="/contact">Contact Us</Link><Link href="/services">Services & Support</Link></nav>
 </div>{launch.open&&<div id="notify" className="foot-newsletter"><Newsletter/></div>}<div className="es-foot-bottom">© {BRAND_YEAR} KYRIN WEAR</div></footer>
 </CartContext.Provider>;
}
