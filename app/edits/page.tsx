import Link from 'next/link';
import {stories,imageUrl} from '@/lib/editorial';
import {launchSettings} from '@/lib/launch';
import {ComingSoon} from '@/components/coming-soon';
import {seo} from '@/lib/seo';
import type {Metadata} from 'next';

export const dynamic='force-dynamic';
export async function generateMetadata():Promise<Metadata>{
  if(!(await launchSettings()).open){
    return {
      title:'The Edit',
      description:'Stories and styling notes from Kyrin Wear will be published with the first collection.',
      robots:{index:false,follow:false},
    };
  }
  return seo('The Edit','Stories and styling notes from Kyrin Wear, an independent streetwear label.','/edits');
}
export default async function Edit(){
 if(!(await launchSettings()).open)return <ComingSoon/>;
 const items=(await stories()).filter(x=>['collection','journal','look'].includes(x.kind));
 return <main className="edit-page"><div className="edit-heading"><span className="eyebrow">KYRIN WEAR / Editorial</span><h1>The Edit</h1><p>Collections, styling and stories from Kyrin Wear.</p></div>
 {items.length?<div className="edit-grid">{items.map(s=><Link key={s.id} href={'/edits/'+s.slug} className="edit-tile">
 {s.image_path&&<img src={imageUrl(s.image_path)!} alt="" loading="lazy"/>}<small>{s.kind}</small><h2>{s.title}</h2></Link>)}</div>:<p>New stories will appear here.</p>}</main>;
}
