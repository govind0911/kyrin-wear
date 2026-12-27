import {SITE} from '@/lib/seo';
export function JsonLd({data}:{data:object}){
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/>;
}
export function Breadcrumbs({trail}:{trail:string[][]}){
  return <JsonLd data={{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[['Home','/'],...trail].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:new URL(path,SITE).href}))}}/>;
}
