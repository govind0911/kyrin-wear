import {configured} from '@/lib/supabase';
import {listCatalogue} from '@/lib/catalogue';
import {stories} from '@/lib/editorial';
import type {MetadataRoute} from 'next';
import {SITE} from '@/lib/seo';
import {launchSettings} from '@/lib/launch';
import {catalogueSections,catalogueHref} from '@/lib/catalogue-navigation';

export const dynamic='force-dynamic';

export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  const launch=await launchSettings();
  const paths=[
    '/',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    '/returns',
    '/shipping',
    '/services',
    ...(launch.open?[
      '/catalogue',
      '/edits',
      ...catalogueSections.filter(s=>s.slug!=='all').map(s=>catalogueHref(s.slug)),
    ]:[]),
  ];

  if(launch.open&&configured()){
    try{
      const seen=new Set<string>();
      for(let page=0;page<50;page++){
        const result=await listCatalogue('','',page,'newest');
        for(const product of result.products)seen.add(product.slug);
        if(result.products.length===0||seen.size>=result.count)break;
      }
      paths.push(...[...seen].map(slug=>'/product/'+slug));
      const editorial=(await stories()).filter(s=>['collection','journal','look'].includes(s.kind));
      paths.push(...editorial.map(story=>'/edits/'+story.slug));
    }catch(error){
      console.error('[sitemap] Optional catalogue URLs could not be loaded:',error instanceof Error?error.message:'Unknown error');
    }
  }

  return [...new Set(paths)].map(path=>({
    url:new URL(path,SITE).href,
  }));
}
