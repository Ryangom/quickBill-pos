import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = 'http://localhost:3000/api/v1';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders().set('Authorization', token ? `Bearer ${token}` : '');
  }

  get(url: string, params?: any): Observable<any> {
    return this.http.get(`${this.baseUrl}${url}`, { headers: this.getHeaders(), params });
  }

  post(url: string, body: any): Observable<any> {
    return this.http.post(`${this.baseUrl}${url}`, body, { headers: this.getHeaders() });
  }

  put(url: string, body: any): Observable<any> {
    return this.http.put(`${this.baseUrl}${url}`, body, { headers: this.getHeaders() });
  }

  patch(url: string, body: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}${url}`, body, { headers: this.getHeaders() });
  }

  delete(url: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}${url}`, { headers: this.getHeaders() });
  }
}