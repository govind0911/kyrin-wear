import {GlassLink} from '@/components/glass-link';
import {listCatalogue,pageSize,productsByIds} from '@/lib/catalogue';
import {stories,imageUrl} from '@/lib/editorial';
import {Catalogue,ProductCard} from '@/components/catalogue';
import Link from 'next/link';
import {BrandMark} from './brand';
import {BrandArtwork} from './brand-artwork';
import {HomeCollection} from './home-collection';

export async function OpenHome({searchParams}:{searchParams:Promise<{q?:string;category?:string;page?:string;sort?:string;collection?:string}>}) {
 const params=await searchParams;
 const q=typeof params.q==='string'?params.q.trim().slice(0,80):'';
 const category=typeof params.category==='string'?params.category.slice(0,100):'';
 const page=Math.min(100000,Math.max(0,Math.floor(Number(params.page)||0)));
 const sort=['price-asc','price-desc'].includes(params.sort||'')?params.sort!:'newest';
 const legacyQuery=!!(q||category||params.page);
 const [result,editorial]=await Promise.all([legacyQuery?listCatalogue(q,category,page,sort):Promise.resolve(null),stories()]);
 const banner=editorial.find(s=>s.kind==='banner');
 const collection=editorial.find(s=>s.kind==='collection');
 const featured=collection?await productsByIds(collection.product_ids):[];
 return <><section className="es-hero"><div className="es-hero-copy"><div className="es-eyebrow">Kyrin Wear / Collection</div>
 <h1>{banner?.title||<>Everyday.<br/>Reconsidered.</>}</h1><p>{banner?.body||'A considered edit of contemporary pieces. Clean lines, individual style, everyday wear.'}</p>
 <GlassLink href="#home-collection">Shop New Arrivals</GlassLink></div>
 <div className="es-hero-visual">{banner?.image_path?<img src={imageUrl(banner.image_path)!} alt="Kyrin Wear campaign"/>:<BrandArtwork/>}<div className="hero-caption"><span className="kw-art-brand"><BrandMark/> KYRIN WEAR</span><span>Collection / 01</span></div></div></section>
 <HomeCollection selection={params.collection}/>
 {featured.length>0&&<section className="es-section"><div className="es-sechead"><h2>{collection?.title}</h2><GlassLink href={'/edits/'+collection?.slug}>Explore collection</GlassLink></div><div className="es-grid">{featured.map(p=><ProductCard key={p.id} p={p}/>)}</div></section>}
 {result&&<Catalogue {...result} q={q} category={category} page={page} pageSize={pageSize} sort={sort}/>}
 <section className="es-statement"><div className="es-eyebrow">Our approach</div><h2>Less noise.<br/>More character.</h2><p>Kyrin Wear is an independent streetwear label built around personal style, considered details and pieces to make your own.</p><Link className="text-link" href="/about">Our story</Link></section>
 <section className="es-section edit-preview"><div className="es-sechead"><div><div className="es-eyebrow">Editorial</div><h2>The Edit</h2></div><Link href="/edits">Explore stories</Link></div>
 {editorial.filter(s=>s.kind==='journal'||s.kind==='look').slice(0,3).map(s=><Link className="edit-preview-link" key={s.id} href={'/edits/'+s.slug}>{s.title}</Link>)}
 {!editorial.some(s=>s.kind==='journal'||s.kind==='look')&&<p>Collection stories and styling notes will appear here.</p>}</section></>;
}
