import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUserSubject = new BehaviorSubject<any>(null);
  private tenantSubject = new BehaviorSubject<any>(null);

  currentUser$ = this.currentUserSubject.asObservable();
  tenant$ = this.tenantSubject.asObservable();

  constructor(private api: ApiService, private router: Router) {
    this.loadStoredUser();
  }

  private loadStoredUser() {
    const user = localStorage.getItem('user');
    const tenant = localStorage.getItem('tenant');
    if (user) this.currentUserSubject.next(JSON.parse(user));
    if (tenant) this.tenantSubject.next(JSON.parse(tenant));
  }

  login(phone: string, password: string, tenantSlug?: string) {
    return this.api.post('/auth/login', { phone, password, tenantSlug });
  }

  register(data: any) {
    return this.api.post('/auth/register', data);
  }

  getMe() {
    return this.api.get('/auth/me');
  }

  setData(data: any) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    localStorage.setItem('tenant', JSON.stringify(data.tenant));
    if (data.outlets) localStorage.setItem('outlets', JSON.stringify(data.outlets));
    this.currentUserSubject.next(data.user);
    this.tenantSubject.next(data.tenant);
  }

  logout() {
    localStorage.clear();
    this.currentUserSubject.next(null);
    this.tenantSubject.next(null);
    this.router.navigate(['/auth/login']);
  }

  get token() { return localStorage.getItem('token'); }
  get user() { return this.currentUserSubject.value; }
  get tenant() { return this.tenantSubject.value; }
  get isLoggedIn() { return !!this.token; }
  get isAdmin() { return ['super_admin', 'owner', 'manager'].includes(this.user?.role); }
  get currentOutletId() { return this.user?.outletId; }
}