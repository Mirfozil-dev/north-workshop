/**
 * Public origin of the deployed site, without a trailing slash.
 * Set NEXT_PUBLIC_SITE_URL in production (see .env.example).
 */
export function getSiteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");
}
