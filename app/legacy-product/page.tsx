import {redirect,notFound} from 'next/navigation';
import {getProduct} from '@/lib/catalogue';
import {launchSettings} from '@/lib/launch';
export const dynamic='force-dynamic';
export default async function Legacy({searchParams}:{searchParams:Promise<{id?:string}>}) {
  if(!(await launchSettings()).open)redirect('/');
  const {id}=await searchParams; const p=id?await getProduct(id,true):undefined;
  if(!p) notFound(); redirect('/product/'+p.slug);
}
