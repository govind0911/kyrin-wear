'use client';
import {GlassLink} from '@/components/glass-link';
export default function ErrorPage({reset}:{error:Error;reset:()=>void}){
 return <main className="coming-page"><div className="launch-eyebrow">KYRIN WEAR</div><h1>Something went wrong.</h1><p>We couldn’t load this page. Please try again.</p><div className="launch-actions"><button type="button" className="launch-button" onClick={reset}>Try again</button><GlassLink href="/">Return home</GlassLink></div></main>;
}
