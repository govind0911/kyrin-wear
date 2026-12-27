import {GlassLink} from '@/components/glass-link';
import {catalogueHref,catalogueSections,categoryInSection} from '@/lib/catalogue-navigation';
import {catalogueCategories,listCatalogue} from '@/lib/catalogue';
import {ProductCard} from './catalogue';
import {CategoryTabs} from './category-tabs';

export async function HomeCollection({selection}:{selection?:string}){
 const section=catalogueSections.find(s=>s.slug===selection)||catalogueSections[1];
 const categories=section.slug!=='all'&&section.slug!=='new'?await catalogueCategories():[];
 const result=await listCatalogue('','',0,'newest',{
  ...(section.slug!=='all'&&section.slug!=='new'?{categories:categories.filter(c=>categoryInSection(c,section.slug))}:{}),
  ...(section.slug==='new'?{newSince:new Date(Date.now()-30*24*60*60*1000).toISOString()}:{})
 });
 return <section className="kw-home-collection" id="home-collection">
  <div className="kw-home-collection-head"><div><div className="launch-eyebrow">The collection</div><h2>{section.label}</h2></div>
   <GlassLink href={catalogueHref(section.slug)}>View collection</GlassLink></div>
  <CategoryTabs active={section.slug} home/>
  {result.products.length?<div className="es-grid">{result.products.slice(0,8).map(p=><ProductCard key={p.id} p={p}/>)}</div>:
   <div className="kw-home-empty"><span>No pieces in this section yet.</span></div>}
 </section>;
}
