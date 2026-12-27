import type { Metadata } from 'next';
import {SITE,OG} from '@/lib/seo';
import './glass-utilities.css';
import './globals.css';
import './storefront.css';
import './admin.css';
import './motion.css';
import './identity.css';
import './polish.css';
import './launch.css';
import './glass-design.css';
import './monochrome.css';
import './catalogue-glass.css';
import './glass-controls.css';
import './store-refinement.css';
import './brand-finish.css';
import './navigation-finish.css';
import './liquid-system.css';
import { StoreShell } from '@/components/store-shell';
import {launchSettings} from '@/lib/launch';
import {Suspense} from 'react';
import {BrandLoading} from '@/components/brand-loading';

export const dynamic='force-dynamic';
export const metadata: Metadata = {
  metadataBase:new URL(SITE),
  title: { default:'KYRIN WEAR — Independent Streetwear', template:'%s — KYRIN WEAR' },
  description:'Discover Kyrin Wear, an independent streetwear label focused on clean silhouettes, everyday clothing and individual style. Explore the first drop and launch updates.',
  applicationName:'Kyrin Wear',
  creator:'Kyrin Wear',
  publisher:'Kyrin Wear',
  keywords:[
    'Kyrin Wear',
    'independent streetwear',
    'streetwear clothing',
    'everyday streetwear',
    'contemporary clothing',
    'Indian streetwear',
  ],
  alternates:{canonical:'/'},
  openGraph:{
    ...OG,
    title:'KYRIN WEAR — Independent Streetwear',
    description:'Independent streetwear focused on clean silhouettes, everyday clothing and individual style.',
    url:'/',
    locale:'en_IN',
  },
  twitter:{
    card:'summary_large_image',
    title:'KYRIN WEAR — Independent Streetwear',
    description:'Independent streetwear focused on clean silhouettes, everyday clothing and individual style.',
    images:['/brand/og.png'],
  },
  robots:{
    index:true,
    follow:true,
    googleBot:{
      index:true,
      follow:true,
      'max-image-preview':'large',
      'max-snippet':-1,
      'max-video-preview':-1,
    },
  },
};

async function StoreFrame({children}:{children:React.ReactNode}){
  const launch=await launchSettings();
  return <StoreShell launch={launch}>{children}</StoreShell>;
}
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en-IN"><body><Suspense fallback={<div className="kw-delayed-loader"><BrandLoading/></div>}>
   <StoreFrame>{children}</StoreFrame>
  </Suspense></body></html>;
}
