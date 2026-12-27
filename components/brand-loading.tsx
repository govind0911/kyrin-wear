import {BrandLockup} from './brand';

export function BrandLoading({leaving=false}:{leaving?:boolean}){
 return <div className={'kw-brand-loader'+(leaving?' is-leaving':'')} role="status" aria-label="Loading Kyrin Wear">
  <div className="kw-loader-stage">
   <div className="kw-loader-lockup"><BrandLockup/></div>
   <div className="kw-loader-bar" aria-hidden="true"><span/></div>
  </div>
 </div>;
}
