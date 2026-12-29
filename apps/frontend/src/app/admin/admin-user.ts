export interface AdminUser {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  roles: string[];
  version: number | null;
}
