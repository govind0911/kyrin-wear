import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import {authorizeOwner} from './owner-authorization';

export const configured = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY);
export function service() {
  if (!configured()) throw new Error('Store database is not configured');
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: {persistSession:false,autoRefreshToken:false}
  });
}
export async function authClient() {
  if (!configured()) throw new Error('Authentication is not configured');
  const jar = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => { try { values.forEach(({name,value,options})=>jar.set(name,value,options)); } catch { /* Server components cannot write cookies */ } },
    }
  });
}
export async function requireAdmin() {
  const client = await authClient();
  const {data,error} = await client.auth.getUser();
  await authorizeOwner({user:data.user,error},async id=>{
    const {data:profile,error:pe}=await service().from('admin_profiles').select('user_id').eq('user_id',id).eq('active',true).maybeSingle();
    return !pe && Boolean(profile);
  });
  return {client, user:data.user!};
}
