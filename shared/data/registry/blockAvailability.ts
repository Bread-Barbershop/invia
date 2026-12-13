// Keep legacy settings and disabled block data out of the invitation body.
export function isBlockEnabled(component: string): boolean {
  return (
    component !== 'guestbook' &&
    component !== 'bgm' &&
    component !== 'visualEffects'
  );
}
