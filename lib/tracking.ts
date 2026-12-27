import 'server-only';
import {createHmac,timingSafeEqual} from 'node:crypto';
export function trackingToken(id:string,version=1) {
  const secret=process.env.ORDER_TRACKING_SECRET;
  if(!secret || secret.length<32) throw new Error('CONFIG');
  return id+'.'+version+'.'+createHmac('sha256',secret).update('order-track:'+id+':'+version).digest('hex');
}
export function trackingId(token:string) {
  const legacy=/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.([0-9a-f]{64})$/.exec(token);
  if(legacy) {
    const secret=process.env.ORDER_TRACKING_SECRET;
    if(!secret||secret.length<32) return null;
    const expected=createHmac('sha256',secret).update('order-track:'+legacy[1]).digest();
    return timingSafeEqual(expected,Buffer.from(legacy[2],'hex'))?{id:legacy[1],version:1}:null;
  }
  const match=/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.([1-9][0-9]{0,8})\.([0-9a-f]{64})$/.exec(token);
  if(!match) return null;
  const version=Number(match[2]);
  const expected=trackingToken(match[1],version).split('.')[2];
  return timingSafeEqual(Buffer.from(expected,'hex'),Buffer.from(match[3],'hex'))?{id:match[1],version}:null;
}
