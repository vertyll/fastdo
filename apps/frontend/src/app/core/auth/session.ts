import { RoleEnum } from '../../shared/role';

export interface Session {
  user: { id: string; email: string };
  roles: RoleEnum[];
}

export interface AuthState {
  session: Session | null;
  resolved: boolean;
}
