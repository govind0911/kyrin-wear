export function BrandMark({className=''}:{className?:string}){
 return <span className={'kw-brand-mark '+className} aria-hidden="true"/>;
}

export function BrandLockup(){
 return <span className="kw-brand-lockup"><BrandMark/> <span>KYRIN WEAR</span></span>;
}

export const BRAND_YEAR=2027;
