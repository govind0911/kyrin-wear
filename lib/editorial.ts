import 'server-only';
import {configured,service} from './supabase';
export type Story={id:string;kind:'collection'|'journal'|'look'|'banner'|'brand';slug:string;title:string;body:string;image_path:string|null;product_ids:string[];starts_at:string|null};
export function imageUrl(path:string|null) {
 if(!path)return null;
 return path.startsWith('/')?path:process.env.NEXT_PUBLIC_SUPABASE_URL+'/storage/v1/object/public/product-images/'+path;
}
export async function stories(kind?:Story['kind'],slug?:string,productId?:string):Promise<Story[]> {
 if(!configured())return [];
 let q=service().from('store_content').select('id,kind,slug,title,body,image_path,product_ids,starts_at')
  .eq('published',true).or('starts_at.is.null,starts_at.lte.'+new Date().toISOString())
  .order('created_at',{ascending:false}).limit(50);
 if(kind)q=q.eq('kind',kind);
 if(slug)q=q.eq('slug',slug);
 if(productId)q=q.contains('product_ids',[productId]);
 const {data,error}=await q;
 if(error)throw new Error('Editorial content unavailable');
 return (data||[]) as Story[];
}
