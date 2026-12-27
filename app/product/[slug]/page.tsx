import {seo,SITE} from '@/lib/seo';
import {Breadcrumbs,JsonLd} from '@/components/json-ld';
import {notFound} from 'next/navigation';
import {getProduct,relatedProducts} from '@/lib/catalogue';
import {configured} from '@/lib/supabase';
import {ProductDetail} from '@/components/catalogue';
import {stories} from '@/lib/editorial';
import {launchSettings} from '@/lib/launch';
import {ComingSoon} from '@/components/coming-soon';
export const dynamic='force-dynamic';
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params; const p=await getProduct(slug);
  if(!p)return {title:'Product',robots:{index:false,follow:false}};
  const description=p.description.replace(/\s+/g,' ').trim().slice(0,160)||'Explore this piece from Kyrin Wear, an independent streetwear label.';
  return seo(p.name,description,'/product/'+p.slug,p.images[0]);
}
export default async function ProductPage({params}:{params:Promise<{slug:string}>}) {
  if(!(await launchSettings()).open)return <ComingSoon/>;
  const {slug}=await params; const p=await getProduct(slug);
  if(!p) notFound();
  const [others,looks]=await Promise.all([relatedProducts(p),stories('look',undefined,p.id)]);
  return <>
    <Breadcrumbs trail={[[ 'Catalogue','/catalogue'],[p.name,'/product/'+p.slug]]}/>
    {configured()&&<JsonLd data={{'@context':'https://schema.org','@type':'Product',name:p.name,description:p.description,image:p.images.filter(x=>x.startsWith('http')),offers:{'@type':'Offer',price:(p.price_paise/100).toFixed(2),priceCurrency:'INR',url:SITE+'/product/'+p.slug}}}/>}
    <ProductDetail p={p} others={others} looks={looks} preview={!configured()}/>
  </>;
}
