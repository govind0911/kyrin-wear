type VerifiedUser={id:string};
export async function authorizeOwner(
  auth:{user:VerifiedUser|null;error:unknown},
  findActiveOwner:(id:string)=>Promise<boolean>
) {
  if(auth.error||!auth.user) throw new Error('UNAUTHORIZED');
  if(!await findActiveOwner(auth.user.id)) throw new Error('FORBIDDEN');
  return auth.user;
}
