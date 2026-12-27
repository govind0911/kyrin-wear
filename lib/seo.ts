import type {Metadata} from 'next';

const configuredOrigin=process.env.APP_ORIGIN||process.env.NEXT_PUBLIC_SITE_URL;
export const SITE=(configuredOrigin||'https://kyrin-wear.vercel.app').replace(/\/+$/,'');
export const OG={
  siteName:'KYRIN WEAR',
  type:'website' as const,
  images:[{url:'/brand/og.png',width:1200,height:630,alt:'Kyrin Wear — Independent Streetwear'}],
};

export function seo(title:string,description:string,path:string,image?:string):Metadata{
  const cleanDescription=description.replace(/\s+/g,' ').trim().slice(0,160);
  const imageUrl=image||'/brand/og.png';
  return {
    title,
    description:cleanDescription,
    alternates:{canonical:path},
    openGraph:{
      ...OG,
      title,
      description:cleanDescription,
      url:path,
      images:[{url:imageUrl,alt:title}],
    },
    twitter:{
      card:'summary_large_image',
      title,
      description:cleanDescription,
      images:[imageUrl],
    },
  };
}
