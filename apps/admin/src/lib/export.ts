/**
 * The packaged Android build is a static export, so each detail page is exported once, under this placeholder id,
 * and the app serves that copy for every record (see apps/admin-android).
 */
export const EXPORT_ID = '_';

/** The detail pages to export. On the hosted panel this is empty and pages render on request. */
export const exportedIds = () => (process.env.ADMIN_EXPORT ? [{ id: EXPORT_ID }] : []);
