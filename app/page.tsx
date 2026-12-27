import {GlassLink} from '@/components/glass-link';
import {launchSettings} from '@/lib/launch';
import {stories,imageUrl} from '@/lib/editorial';
import {OpenHome} from '@/components/open-home';
import {LaunchSignup} from '@/components/launch-signup';
import {seo,SITE} from '@/lib/seo';
import {BrandMark} from '@/components/brand';
import {BrandArtwork} from '@/components/brand-artwork';
import {FirstDropPreview} from '@/components/first-drop-preview';
export const dynamic='force-dynamic';
export const metadata={...seo('Independent Streetwear','Kyrin Wear is an upcoming independent streetwear label. Follow the first drop.','/'),title:{absolute:'KYRIN WEAR — Independent Streetwear'}};
export default async function Home(props:{searchParams:Promise<{q?:string;category?:string;page?:string;sort?:string;collection?:string}>}){
 const launch=await launchSettings();
 if(launch.open)return <OpenHome {...props}/>;
 const editorial=await stories();
 const banner=editorial.find(s=>s.kind==='banner');
 const collection=editorial.find(s=>s.kind==='collection');
 const brand=editorial.find(s=>s.kind==='brand');
 const image=imageUrl(banner?.image_path||null);
 const social=/instagram\.com\/[^/?#]+/.test(launch.instagram||'')?[launch.instagram]:undefined;
 const ld={'@context':'https://schema.org','@graph':[{'@type':'Organization',name:'Kyrin Wear',url:SITE,logo:SITE+'/icon.png',sameAs:social},{'@type':'WebSite',name:'Kyrin Wear',url:SITE}]};
 return <main className="launch-home">
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld).replace(/</g,'\\u003c')}}/>
  <section className="launch-hero">
   <div className="launch-copy"><div className="launch-eyebrow"><span className="launch-dot"/> Independent streetwear</div>
    <h1>{banner?.title||<>A quieter<br/>kind of bold.</>}</h1>
    <p>{banner?.body||'Kyrin Wear is an upcoming streetwear label exploring clean lines, everyday comfort and personal style.'}</p>
    <div className="launch-actions"><GlassLink href="#notify">Get launch updates</GlassLink><GlassLink href="#first-drop">See the first drop</GlassLink></div>
   </div>
   <div className="launch-art">{image?<img src={image} alt="Kyrin Wear campaign" fetchPriority="high" decoding="async"/>:<BrandArtwork/>}
    <div className="kw-art-caption"><div className="art-label"><span className="kw-art-brand"><BrandMark/> KYRIN WEAR</span><span>{image?'Campaign':'Brand mark / 01'}</span></div></div>
   </div>
  </section>
  <section className="launch-intro kw-first-drop-section" id="first-drop"><div className="launch-eyebrow">01 / First drop</div>
   <div className="kw-first-drop-copy"><h2>{collection?.title||'The first drop is coming.'}</h2>
    <p>{collection?.body||'We’re building a collection around relaxed proportions and versatile pieces. The store will open when the collection is ready.'}</p>
   </div>
   <FirstDropPreview imageSrc={collection?.image_path?imageUrl(collection.image_path):null} imageAlt="First collection campaign"/>
  </section>
  <section className="launch-philosophy"><div className="launch-eyebrow">02 / Our approach</div><h2>{brand?.title||'Made for the everyday.'}</h2>
   <p>{brand?.body||'Quiet details. Easy silhouettes. A way of dressing that leaves room for your own identity.'}</p><GlassLink href="/about">Read our story</GlassLink>
  </section>
  <section className="launch-notify" id="notify"><div><div className="launch-eyebrow">03 / Stay in the loop</div><h2>Be there for the first drop.</h2>
   <p>{launch.date?'Planned launch: '+launch.date+'.':'Launch timing will be shared when it’s confirmed.'} Purchases are currently closed.</p></div><LaunchSignup/></section>
 </main>;
}
