import { AdminUser } from '../admin-user';

/** What a person is called, or their email while they gave no name. */
export function nameOf({ first_name, last_name, email }: AdminUser): string {
  return [first_name, last_name].filter(Boolean).join(' ') || email;
}
