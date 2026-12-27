import {configured} from '@/lib/supabase';
import {listCatalogue} from '@/lib/catalogue';
import {stories} from '@/lib/editorial';
import type {MetadataRoute} from 'next';
import {SITE} from '@/lib/seo';
import {launchSettings} from '@/lib/launch';
import {catalogueSections,catalogueHref} from '@/lib/catalogue-navigation';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  const open=(await launchSettings()).open;
  const paths=['/','/about','/contact','/services','/privacy','/terms','/returns','/shipping','/catalogue',
    ...(open?['/edits',...catalogueSections.filter(s=>s.slug!=='all').map(s=>catalogueHref(s.slug))]:[])];
  if(open&&configured()){
    const seen=new Set<string>();
    for(let i=0;i<50;i++){
      const found=(await listCatalogue('','',i,'newest')).products.filter(p=>!seen.has(p.slug));
      if(!found.length)break;
      for(const p of found)seen.add(p.slug);
    }
    paths.push(...[...seen].map(s=>'/product/'+s),...(await stories()).filter(s=>['collection','journal','look'].includes(s.kind)).map(s=>'/edits/'+s.slug));
  }
  return paths.map(p=>({url:new URL(p,SITE).href}));
}
