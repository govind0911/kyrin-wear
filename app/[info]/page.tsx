import {GlassLink} from '@/components/glass-link';
import {Breadcrumbs} from '@/components/json-ld';
import {seo} from '@/lib/seo';
import {notFound} from 'next/navigation';
import content from '@/data/content.json';
import {stories,imageUrl} from '@/lib/editorial';
import {BrandMark} from '@/components/brand';

const pages:Record<string,{title:string;body:string;section:string}>={
  about:{title:'Our Story',section:'The brand',body:'Kyrin Wear is an upcoming independent streetwear label. We explore everyday clothing through clean lines, relaxed proportions and personal expression. Our starting point is simple. The pieces you reach for most should leave room for your own identity.\n\n## Our approach\n\nWe’re drawn to easy silhouettes and considered details. A strong shape can speak quietly, while the way you style it makes it personal. That balance guides the direction of our first collection.\n\n## The mark\n\nThe Kyrin Wear mark brings sharp lines and a sense of movement to our identity. Its bold silhouette captures the energy behind the label.\n\n## The first drop\n\nWe’re preparing our first collection. Join the launch list for updates as it takes shape.'},
  shipping:{title:'Shipping Policy',section:'Store policies',body:'Shipping rates, delivery regions and estimated timelines will be published when ordering opens. For questions, contact our team.'},
  privacy:{title:'Privacy Policy',section:'Store policies',body:'When you join the launch list, Kyrin Wear stores your email address and consent to send launch updates. You can contact us to request removal from the list.\n\nIf you place an order after launch, we use the details you provide to process and deliver it and support your order. Delivery partners and service providers may receive information needed to fulfil that request.\n\nFor privacy questions, use the contact page.'},
  terms:{title:'Terms of Service',section:'Store policies',body:content.terms},
  returns:{title:'Return & Replacement Policy',section:'Store policies',body:content.returns},
  services:{title:'Services & Support',section:'Customer care',body:'For questions about Kyrin Wear or the upcoming collection, visit our contact page. Shipping and payment options will be available when the store opens.'}
};
function inline(s:string) {
  return s.split(/(\*\*[^*]+\*\*)/g).map((part,i)=>part.startsWith('**')?<strong key={i}>{part.slice(2,-2)}</strong>:part);
}
function blocks(body:string) {
  return body.split(/\n\s*\n/).filter(Boolean).flatMap((block,i)=>{
    const lines=block.split('\n').filter(Boolean);
    const nodes:React.ReactNode[]=[];
    let list:string[]=[];
    function flush(){
      if(!list.length) return;
      nodes.push(<ul key={i+'-list-'+nodes.length}>{list.map((s,j)=><li key={j}>{inline(s)}</li>)}</ul>);
      list=[];
    }
    lines.forEach((line,j)=>{
      if(/^[-*] |^\d+\. /.test(line)){list.push(line.replace(/^[-*] |^\d+\. /,''));return;}
      flush();
      if(/^#{1,3} /.test(line)) nodes.push(<h2 key={i+'-'+j}>{inline(line.replace(/^#{1,3} /,''))}</h2>);
      else if(/^\*\*[^*]+\*\*$/.test(line)) nodes.push(<h2 key={i+'-'+j}>{inline(line)}</h2>);
      else nodes.push(<p key={i+'-'+j}>{inline(line)}</p>);
    });
    flush();return nodes;
  });
}
export async function generateMetadata({params}:{params:Promise<{info:string}>}){
 const {info}=await params;const p=pages[info];
 if(!p)return {};
 const text=p.body.replace(/\s+/g,' ');
 return seo(p.title,text.length>155?text.slice(0,text.lastIndexOf(' ',154))+'…':text,'/'+info);
}
export default async function Page({params}:{params:Promise<{info:string}>}) {
  const {info}=await params; const page=pages[info]; if(!page) notFound();
  const brand=info==='about'?(await stories('brand'))[0]:undefined;
  const storyImage=brand?.image_path?imageUrl(brand.image_path):null;
  if(info==='about')return <main className="story-page"><Breadcrumbs trail={[[page.title,'/'+info]]}/>
    <section className="story-hero"><div className="story-heading"><div className="eyebrow">KYRIN WEAR / THE BRAND</div>
      <h1>{page.title}</h1><p>Independent streetwear. Individual expression.</p>
    </div><figure className="story-mark-panel"><BrandMark className="story-mark"/><figcaption><span>KYRIN WEAR</span><span>Brand mark / 01</span></figcaption></figure></section>
    <section className="story-content"><div className="story-side-label">The perspective</div>
      <article className="prose">{blocks(brand?brand.title+'\n\n'+brand.body:page.body)}
       {storyImage&&<figure className="story-campaign"><img src={storyImage} alt="Kyrin Wear campaign"/><figcaption>From the Kyrin Wear collection</figcaption></figure>}
       <nav className="story-links" aria-label="Explore Kyrin Wear"><GlassLink href="/#notify">Launch updates</GlassLink><GlassLink href="/contact">Contact us</GlassLink></nav>
      </article>
    </section>
  </main>;
  return <main className="info-page"><Breadcrumbs trail={[[page.title,'/'+info]]}/><div className="info-header">
    <div className="info-heading"><div className="eyebrow">KYRIN WEAR / {page.section}</div><h1>{page.title}</h1></div>
  </div>
    <article className="prose">{blocks(brand?brand.title+'\n\n'+brand.body:page.body)}</article>
    <nav className="info-links" aria-label="More information"><GlassLink href="/contact">Contact us</GlassLink><GlassLink href="/services">Services & Support</GlassLink>{info!=='returns'&&<GlassLink href="/returns">Return Policy</GlassLink>}</nav>
  </main>;
}
