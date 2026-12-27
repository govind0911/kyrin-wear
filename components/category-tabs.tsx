'use client';
import Link from 'next/link';
import {useEffect,useRef} from 'react';
import {catalogueHref,catalogueSections,type CatalogueSection} from '@/lib/catalogue-navigation';

export function CategoryTabs({active,home=false}:{active:CatalogueSection;home?:boolean}){
 const rail=useRef<HTMLElement>(null);
 useEffect(()=>{
  const el=rail.current;
  const current=el?.querySelector<HTMLElement>('[aria-current="page"]');
  if(!el||!current||el.scrollWidth<=el.clientWidth)return;
  const offset=current.getBoundingClientRect().left-el.getBoundingClientRect().left;
  el.scrollLeft+=offset-(el.clientWidth-current.clientWidth)/2;
 },[active]);
 return <nav ref={rail} className="kw-horizontal-tabs" aria-label="Product categories">
  {catalogueSections.map(s=><Link key={s.slug}
   href={home?'/?collection='+s.slug+'#home-collection':catalogueHref(s.slug)}
   prefetch={false} aria-current={active===s.slug?'page':undefined}>{s.label}</Link>)}
 </nav>;
}
