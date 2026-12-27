'use client';
import Link from 'next/link';
import type {ReactNode} from 'react';
import {GlassButton} from './liquid-glass/glass-button';

export function GlassLink({href,children,current,className='',onClick}:{href:string;children:ReactNode;current?:boolean;className?:string;onClick?:()=>void}){
 const props={href,onClick,'aria-current':current?('page' as const):undefined};
 return <GlassButton asChild size="lg" className={(current?'ring-1 ring-black/25 ':'')+className}>
  {/^(https?:|mailto:|#)/.test(href)?<a {...props}>{children}</a>:<Link prefetch={false} {...props}>{children}</Link>}
 </GlassButton>;
}
