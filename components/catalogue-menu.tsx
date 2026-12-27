'use client';
import {usePathname,useRouter} from 'next/navigation';
import {StoreIcon} from './store-icon';
import {catalogueHref,catalogueSections} from '@/lib/catalogue-navigation';
import {GlassDropdownMenu,GlassDropdownMenuTrigger,GlassDropdownMenuContent,GlassDropdownMenuItem} from './liquid-glass/glass-dropdown-menu';

export function CatalogueMenu({compact=false}:{compact?:boolean}){
 const path=usePathname();
 const router=useRouter();
 // over="edge": the button unfolds into the menu downwards, so it stays on screen under the top bar.
 return <GlassDropdownMenu over="edge">
  <GlassDropdownMenuTrigger className={(compact?'h-12 px-3!':'h-12 px-6')+' gap-2 text-[15px]'+(path.startsWith('/catalogue')?' ring-1 ring-black/25':'')}><StoreIcon name="catalogue"/>Catalogue</GlassDropdownMenuTrigger>
  <GlassDropdownMenuContent align={compact?'end':'center'}>
   {catalogueSections.map(s=><GlassDropdownMenuItem key={s.slug} aria-current={path===catalogueHref(s.slug)?'page':undefined} onSelect={()=>router.push(catalogueHref(s.slug))}>{s.label}</GlassDropdownMenuItem>)}
  </GlassDropdownMenuContent>
 </GlassDropdownMenu>;
}
