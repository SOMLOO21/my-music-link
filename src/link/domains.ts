// Domaines personnels de smart links : tout hôte qui n'est pas celui du site principal (APP_HOST).

// APP_HOST : domaine principal du site (ex. mymusiclink.fr), sans « www. ».
const MAIN_HOSTS = new Set([process.env.APP_HOST || 'mymusiclink.fr', 'localhost', '127.0.0.1']);

/** Hôte personnel normalisé (sans port ni « www. »), ou null pour le site principal. */
export function customHost(header: string | null | undefined): string | null {
  const host = (header || '').toLowerCase().replace(/:\d+$/, '').replace(/^www\./, '');
  if (!host || MAIN_HOSTS.has(host) || host.endsWith('.vercel.app') || host.endsWith('.localhost')) return null;
  return host;
}

/** Page d'accueil d'un domaine personnel : redirige vers le dernier lien de l'artiste. */
export const HOME_SLUG = '_accueil';
