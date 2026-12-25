/** The version of the data the site shows, as text: the sync loads a new one beside it, then switches. */
export const ACTIVE_VERSION_VALUE = "(SELECT value FROM meta WHERE key = 'active_version')";

/** Filter fragment selecting the active data version, for the sync and the Worker's queries. */
export const activeVersionSql = (column = 'version'): string => `${column} = CAST(${ACTIVE_VERSION_VALUE} AS INTEGER)`;
export const ACTIVE_VERSION_SQL = activeVersionSql();
