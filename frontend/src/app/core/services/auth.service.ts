import { Injectable, signal } from '@angular/core';
import { BaseService } from './base.service';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

export interface AuthResponse {
  id: number;
  token: string;
  role: string;
  email: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private _currentUser = signal<AuthResponse | null>(null);
  currentUser = this._currentUser.asReadonly();

  constructor(private base: BaseService, private router: Router) {
    // TODO: Migrate from localStorage to HttpOnly Cookies for improved security.
    // To migrate:
    // 1. Configure the backend to set a 'Set-Cookie' header with 'HttpOnly; Secure; SameSite=Strict'.
    // 2. Remove token storage logic from the frontend.
    // 3. Configure HttpClient with { withCredentials: true } to automatically send the cookie.
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      this._currentUser.set(JSON.parse(savedUser));
    }
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return this.base.post<AuthResponse>('login', credentials).pipe(
      tap(response => {
        localStorage.setItem('user', JSON.stringify(response));
        localStorage.setItem('token', response.token);
        this._currentUser.set(response);
      })
    );
  }

  logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    this._currentUser.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  hasRole(role: string): boolean {
    return this._currentUser()?.role === role;
  }

  isAdmin(): boolean {
    return this.hasRole('admin');
  }

  getUsers(): Observable<any[]> {
    return this.base.get<any[]>('users');
  }
}
