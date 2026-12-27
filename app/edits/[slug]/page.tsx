import {seo} from '@/lib/seo';
import {notFound} from 'next/navigation';
import {stories,imageUrl} from '@/lib/editorial';
import {productsByIds} from '@/lib/catalogue';
import {ProductCard} from '@/components/catalogue';
import {launchSettings} from '@/lib/launch';
import {ComingSoon} from '@/components/coming-soon';
export const dynamic='force-dynamic';
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const s=(await stories(undefined,slug))[0];
 return s?seo(s.title,s.body.replace(/\s+/g,' ').slice(0,155),'/edits/'+slug):{title:'The Edit',robots:{index:false}};
}
export default async function StoryPage({params}:{params:Promise<{slug:string}>}){
 if(!(await launchSettings()).open)return <ComingSoon/>;
 const {slug}=await params;const s=(await stories(undefined,slug)).find(x=>['collection','journal','look'].includes(x.kind));if(!s)notFound();
 const products=await productsByIds(s.product_ids);
 return <main className="edit-page"><div className="edit-heading"><span className="eyebrow">KYRIN WEAR / {s.kind}</span><h1>{s.title}</h1></div>
 {s.image_path&&<img className="edit-hero" src={imageUrl(s.image_path)!} alt={s.title}/>}
 <div className="edit-body">{s.body.split('\n').filter(Boolean).map((p,i)=><p key={i}>{p}</p>)}</div>
 {!!products.length&&<section className="es-section"><div className="es-sechead"><h2>{s.kind==='look'?'Shop the look':'Featured pieces'}</h2></div><div className="es-grid">{products.map(p=><ProductCard key={p.id} p={p}/>)}</div></section>}</main>;
}
