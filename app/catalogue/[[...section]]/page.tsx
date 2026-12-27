import {GlassLink} from '@/components/glass-link';
import {Breadcrumbs} from '@/components/json-ld';
import {seo} from '@/lib/seo';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {catalogueSections,categoryInSection,catalogueHref} from '@/lib/catalogue-navigation';
import {catalogueCategories,listCatalogue,pageSize} from '@/lib/catalogue';
import {launchSettings} from '@/lib/launch';
import {CatalogueSections} from '@/components/catalogue-sections';
import {ProductCard} from '@/components/catalogue';

export const dynamic='force-dynamic';
export async function generateMetadata({params}:{params:Promise<{section?:string[]}>}){
 const {section}=await params;
 const found=catalogueSections.find(x=>x.slug===(section?.[0]||'all'));
 if(!found)return {robots:{index:false,follow:false}};
 const launch=await launchSettings();
 if(!launch.open)return {title:found.label,description:'The Kyrin Wear collection is being prepared.',robots:{index:false,follow:false}};
 return seo(found.label,found.label+' from Kyrin Wear. '+found.description,catalogueHref(found.slug));
}
export default async function CataloguePage({params,searchParams}:{ 
 params:Promise<{section?:string[]}>;
 searchParams:Promise<{q?:string;page?:string;sort?:string}>;
}){
 const {section:parts}=await params;
 if(parts&&parts.length!==1)notFound();
 const section=catalogueSections.find(s=>s.slug===(parts?.[0]||'all'));
 if(!section)notFound();
 const input=await searchParams;
 const q=typeof input.q==='string'?input.q.trim().slice(0,80):'';
 const page=Math.min(100000,Math.max(0,Math.floor(Number(input.page)||0)));
 const sort=input.sort==='price-asc'||input.sort==='price-desc'?input.sort:'newest';
 const launch=await launchSettings();
 const categories=launch.open?await catalogueCategories():[];
 const isCategory=section.slug!=='all'&&section.slug!=='new';
 const result=launch.open?await listCatalogue(q,'',page,sort,{
  ...(isCategory?{categories:categories.filter(c=>categoryInSection(c,section.slug))}:{}),
  ...(section.slug==='new'?{newSince:new Date(Date.now()-30*24*60*60*1000).toISOString()}:{})
 }):{products:[],count:0};
 const href=(p:number)=>{const query=new URLSearchParams();if(q)query.set('q',q);if(sort!=='newest')query.set('sort',sort);if(p)query.set('page',String(p));return catalogueHref(section.slug)+(query.size?'?'+query.toString():'')+'#catalogue-results';};
 return <main className="kw-catalogue-page"><Breadcrumbs trail={[[ 'Catalogue','/catalogue'],...(section.slug==='all'?[]:[[section.label,catalogueHref(section.slug)]])]}/>
  <div className="kw-catalogue-page-head"><div className="launch-eyebrow">Kyrin Wear / Catalogue</div>
   <h1>{section.label}</h1><p>{section.description}</p></div>
  <CatalogueSections active={section.slug}/>
  <section id="catalogue-results" className="kw-catalogue-results">
   {launch.open&&<form className="kw-catalogue-search" action={catalogueHref(section.slug)} method="get">
    <input type="search" name="q" maxLength={80} defaultValue={q} placeholder="Search this collection" aria-label="Search this collection"/>
    <select name="sort" defaultValue={sort} aria-label="Sort products"><option value="newest">Newest</option><option value="price-asc">Price low to high</option><option value="price-desc">Price high to low</option></select>
    <button type="submit">Apply</button>
   </form>}
   {result.products.length?<div className="es-grid">{result.products.map(p=><ProductCard key={p.id} p={p}/>)}</div>:
    <div className="kw-catalogue-empty"><h2>{launch.open?'No pieces found.':'The collection is coming.'}</h2>
     <p>{launch.open?'Try another search or browse a different section.':'This section will fill with pieces when the first drop opens.'}</p>
     {!launch.open&&<GlassLink href="/#notify">Get launch updates</GlassLink>}</div>}
   {result.count>pageSize&&<nav className="kw-catalogue-pages" aria-label="Catalogue pagination">
    {page>0&&<Link href={href(page-1)}>Previous</Link>}<span>Page {page+1} of {Math.ceil(result.count/pageSize)}</span>
    {(page+1)*pageSize<result.count&&<Link href={href(page+1)}>Next</Link>}</nav>}
  </section>
 </main>;
}
