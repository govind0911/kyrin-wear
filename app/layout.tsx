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
  openGraph:OG,
  twitter:{card:'summary_large_image'},
  title: { default:'KYRIN WEAR — Independent Streetwear', template:'%s — KYRIN WEAR' },
  description:'Kyrin Wear is an upcoming independent streetwear label. Follow the first drop.',
};
async function StoreFrame({children}:{children:React.ReactNode}){
  const launch=await launchSettings();
  return <StoreShell launch={launch}>{children}</StoreShell>;
}
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body><Suspense fallback={<div className="kw-delayed-loader"><BrandLoading/></div>}>
   <StoreFrame>{children}</StoreFrame>
  </Suspense></body></html>;
}
