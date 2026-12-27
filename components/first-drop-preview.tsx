import {BrandMark} from './brand';

const plates=[
  {tag:'01 / SILHOUETTE',title:'Relaxed proportions',dark:false},
  {tag:'KYRIN WEAR',title:'First Drop',dark:true,mark:true},
  {tag:'02 / DIRECTION',title:'Clean lines',dark:false},
  {tag:'03 / MATERIAL',title:'Everyday comfort',dark:false},
  {tag:'INDEPENDENT',title:'Built quietly',dark:true,mark:true},
];

export function FirstDropPreview({imageSrc,imageAlt}:{imageSrc?:string|null;imageAlt?:string}){
  if(imageSrc){
    return <div className="kw-drop-card-image-wrap">
      <img className="launch-collection-image" src={imageSrc} alt={imageAlt||'First collection campaign'} loading="lazy" decoding="async"/>
    </div>;
  }
  return <div className="kw-first-drop-rail-wrap" aria-hidden="true">
    <div className="kw-first-drop-track">
      {plates.map((plate)=><article key={plate.tag+plate.title} className={'kw-drop-card'+(plate.dark?' is-dark':'')}>
        <div className="kw-drop-card-top"><span>{plate.tag}</span><span>—</span></div>
        {plate.mark&&<div className="kw-drop-card-mark"><BrandMark/></div>}
        <div className="kw-drop-card-title">{plate.title}</div>
      </article>)}
    </div>
  </div>;
}
