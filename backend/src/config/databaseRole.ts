interface DatabaseRole {
  role: string;
  db: string;
}

const clusterRoles = new Set([
  'atlasAdmin', 'root', 'readAnyDatabase', 'readWriteAnyDatabase',
  'dbAdminAnyDatabase', 'userAdminAnyDatabase', 'clusterAdmin',
  'clusterManager', 'hostManager', 'backup', 'restore',
]);
const databaseRoles = new Set(['read', 'readWrite', 'dbAdmin', 'userAdmin', 'dbOwner']);

export function hasOverbroadDatabaseRole(roles: readonly DatabaseRole[], database: string): boolean {
  return roles.some(({ role, db }) => clusterRoles.has(role)
    || role === 'dbOwner' || role === 'userAdmin'
    || (databaseRoles.has(role) && db !== database));
}

export class UnsafeDatabaseRoleError extends Error {
  constructor() {
    super('Configure an authenticated database user with privileges limited to the application database');
    this.name = 'UnsafeDatabaseRoleError';
  }
}
