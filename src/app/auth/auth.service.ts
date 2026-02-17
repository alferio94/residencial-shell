import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { LoginResponse, RegisterDto, User } from '../core/models/user.model';

const TOKEN_KEY = 'residencial_token';
const API_BASE = 'http://localhost:3000/api';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly currentUser = signal<User | null>(null);
  readonly isAuthenticated = computed(() => !!this.currentUser());
  readonly sessionReady = signal(false);

  constructor() {
    this.restoreSession();
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${API_BASE}/auth/login`, { email, password }).pipe(
      tap((response) => {
        localStorage.setItem(TOKEN_KEY, response.access_token);
        this.currentUser.set(response.user as User);
      })
    );
  }

  register(dto: RegisterDto): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${API_BASE}/auth/register`, dto).pipe(
      tap((response) => {
        localStorage.setItem(TOKEN_KEY, response.access_token);
        this.currentUser.set(response.user as User);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private restoreSession(): void {
    const token = this.getToken();
    if (!token) {
      this.sessionReady.set(true);
      return;
    }

    try {
      const payload = this.decodeJwt(token);
      if (payload && payload.exp * 1000 > Date.now()) {
        // Token still valid — restore user from JWT payload immediately
        // so the guard doesn't redirect while the profile call is in flight.
        this.currentUser.set({
          id: payload.sub,
          email: payload.email,
          rol: payload.rol as User['rol'],
        } as User);
        this.sessionReady.set(true);

        // Then hydrate with full profile in background
        this.http.get<User>(`${API_BASE}/auth/profile`).subscribe({
          next: (user) => this.currentUser.set(user),
          error: () => {
            // Profile fetch failed but token is locally valid — keep session alive.
            // Only clear if token is truly expired (handled above).
          },
        });
      } else {
        localStorage.removeItem(TOKEN_KEY);
        this.sessionReady.set(true);
      }
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      this.sessionReady.set(true);
    }
  }

  private decodeJwt(token: string): { sub: string; email: string; rol: string; exp: number } | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const payload = JSON.parse(atob(parts[1]));
      return payload;
    } catch {
      return null;
    }
  }
}
