// An empty URL keeps contact disabled. The value is public and contains no secret.
export function parseContactUrl(value) {
  if (!value) return '';
  let u; try { u = new URL(value); } catch { throw new Error('PUBLIC_CONTACT_API_URL invalide'); }
  if (u.protocol !== 'https:' || u.username || u.password || u.search || u.hash || u.pathname !== '/v1/contact/' || u.href !== value) throw new Error('PUBLIC_CONTACT_API_URL doit être une URL HTTPS exacte se terminant par /v1/contact/');
  return u.href;
}

export function parseContributionUrl(value) {
  if (!value) return '';
  let u; try { u = new URL(value); } catch { throw new Error('PUBLIC_CONTRIBUTION_API_URL invalide'); }
  if (u.protocol !== 'https:' || u.username || u.password || u.search || u.hash || u.pathname !== '/v1/contribution/' || u.href !== value) throw new Error('PUBLIC_CONTRIBUTION_API_URL doit être une URL HTTPS exacte se terminant par /v1/contribution/');
  return u.href;
}
