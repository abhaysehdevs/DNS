// Who counts as the store admin. database_scripts/secure_access.sql applies the same rule.
export const ADMIN_EMAIL = 'ajayabhay12872@gmail.com';

type MaybeUser = { email?: string; app_metadata?: { providers?: string[] } } | null | undefined;

export function isAdminUser(user: MaybeUser): boolean {
    return user?.email?.toLowerCase() === ADMIN_EMAIL && !!user.app_metadata?.providers?.includes('google');
}
