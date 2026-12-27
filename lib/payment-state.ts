export type ProviderPayment={id?:string;order_id?:string;currency?:string;amount?:number;status?:string};
export function classifyPayments(items:ProviderPayment[],order:string,amount:number) {
  const matching=items.filter(p=>p.order_id===order && p.currency==='INR' && p.amount===amount);
  const captured=matching.find(p=>p.status==='captured' && /^pay_[A-Za-z0-9]+$/.test(p.id||''));
  if(captured) return {state:'captured' as const,payment:captured.id!};
  return {state:matching.some(p=>p.status==='authorized')?'authorized' as const:'awaiting_payment' as const};
}
