'use client';
import {GlassButton} from '@/components/liquid-glass/glass-button';
import Link from 'next/link';
import {useMarketingSubmission} from './use-marketing-submission';

export function LaunchSignup({variant='launch'}:{variant?:'launch'|'store'}){
 const {state,submit}=useMarketingSubmission();
 const emailId=variant==='launch'?'launch-email':'store-newsletter-email';
 return <form className="launch-signup" aria-busy={state==='busy'} onSubmit={e=>{e.preventDefault();submit(new FormData(e.currentTarget),'newsletter');}}>
  <div className="kw-newsletter-panel">
    <label htmlFor={emailId}>Email address</label>
    <div className="launch-input"><input id={emailId} type="email" name="email" autoComplete="email" placeholder="you@example.com" required/>
     <GlassButton type="submit" size="lg" material="tinted" className="kw-signup-button bg-white text-neutral-950" disabled={state==='busy'}>{state==='busy'?'Joining…':state==='success'?'Joined':state==='error'?'Try again':variant==='launch'?'Notify me':'Subscribe'}</GlassButton></div>
    <label className="launch-consent"><input type="checkbox" name="consent" required/> <span>I agree to receive {variant==='launch'?'launch updates':'updates'} from Kyrin Wear. <Link href="/privacy">Privacy policy</Link></span></label>
    {state==='success'&&<p role="status">You’re on the list. Thank you for signing up.</p>}
    {state==='error'&&<p role="alert">We couldn’t save your signup. Please try again later.</p>}
  </div>
 </form>;
}
