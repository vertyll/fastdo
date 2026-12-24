import { AdminUser } from '../defs/role.defs';

/** What a person is called, or their email while they gave no name. */
export function nameOf({ firstName, lastName, email }: AdminUser): string {
  return [firstName, lastName].filter(Boolean).join(' ') || email;
}
