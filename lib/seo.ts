import type {Metadata} from 'next';
export const SITE=process.env.APP_ORIGIN||'http://localhost:3000';
export const OG={siteName:'KYRIN WEAR',type:'website' as const,images:[{url:'/brand/og.png',width:1200,height:630,alt:'Kyrin Wear brand mark'}]};
export function seo(title:string,description:string,path:string):Metadata{
  return {title,description,alternates:{canonical:path},openGraph:{...OG,title,description,url:path},twitter:{card:'summary_large_image',title,description,images:['/brand/og.png']}};
}
