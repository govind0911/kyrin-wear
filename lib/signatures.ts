import {createHmac,timingSafeEqual} from 'node:crypto';
export function signature(body:string|Buffer,secret:string,provided:string) {
  if (!secret || !/^[a-f0-9]{64}$/i.test(provided)) return false;
  const expected=createHmac('sha256',secret).update(body).digest();
  return timingSafeEqual(expected,Buffer.from(provided,'hex'));
}
