import { modules } from '../records/projectModules.js';

export const dashboard = 'overview';
export const rolesPage = 'roles';
export const rolesTitle = 'Roles and Permissions';
export const timeFinanceModules = ['time', 'costs', 'billing', 'close'];

export function pageFromHash() {
  const key = window.location.hash.slice(1);
  return key === rolesPage || Object.hasOwn(modules, key) ? key : dashboard;
}
