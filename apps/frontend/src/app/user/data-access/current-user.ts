import { effect, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthStore } from '../../core/auth/auth-store';
import { UpdateProfilePayload, User } from '../defs/user.defs';
import { UserApi } from './user-api';

/** The signed-in person's profile, shared by the top bar and the profile page. */
@Injectable({
  providedIn: 'root',
})
export class CurrentUser {
  private readonly api = inject(UserApi);
  private readonly authState = inject(AuthStore);

  private readonly current = signal<User | null>(null);
  private readonly loadFailed = signal(false);

  public readonly user = this.current.asReadonly();
  public readonly failed = this.loadFailed.asReadonly();

  constructor() {
    effect(() => (this.authState.isLoggedIn() ? this.load() : this.current.set(null)));
  }

  public load(): void {
    this.loadFailed.set(false);
    this.api.getCurrentUser().subscribe({
      next: user => this.current.set(user),
      error: () => this.loadFailed.set(true),
    });
  }

  public updateProfile(payload: UpdateProfilePayload): Observable<User> {
    return this.api.updateProfile(payload, this.current()?.version ?? null).pipe(tap(user => this.current.set(user)));
  }
}
