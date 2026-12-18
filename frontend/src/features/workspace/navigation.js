import { modules } from '../records/projectModules.js';

export const dashboard = 'overview';

export function pageFromHash() {
  const key = window.location.hash.slice(1);
  return Object.hasOwn(modules, key) ? key : dashboard;
}
