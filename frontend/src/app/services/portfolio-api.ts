import { HttpClient } from '@angular/common/http';
import { inject, Injectable, InjectionToken, Injector } from '@angular/core';
import { switchMap } from 'rxjs';

export const API_URL = new InjectionToken<string>('API_URL', {
  providedIn: 'root',
  factory: () => '',
});

interface CsrfToken {
  headerName: string;
  token: string;
}

interface ContactInput {
  name: string;
  email: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class PortfolioApi {
  private readonly base = inject(API_URL);
  private readonly injector = inject(Injector);

  readonly enabled = Boolean(this.base);
  private readonly remoteOrigin = URL.canParse(this.base) ? new URL(this.base).origin : '';
  readonly localAdminEnabled = this.enabled && !this.remoteOrigin;
  readonly remoteAdminUrl = this.remoteOrigin && this.remoteOrigin + '/admin';

  mediaUrl(path: string) {
    return path.startsWith('/api/media/') ? this.remoteOrigin + path : path;
  }

  get<T>(path: string) {
    return this.injector.get(HttpClient).get<T>(this.base + path, { timeout: 8000 });
  }

  change<T>(method: 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown) {
    return this.get<CsrfToken>('/csrf').pipe(
      switchMap(({ headerName, token }) => this.injector.get(HttpClient).request<T>(
        method, this.base + path, { body, headers: { [headerName]: token }, timeout: 20000 },
      )),
    );
  }

  sendContact(message: ContactInput) {
    if (this.remoteOrigin) {
      return this.injector.get(HttpClient).post<void>(this.base + '/contact/github-pages', message, {
        credentials: 'omit',
        timeout: 20000,
      });
    }

    return this.change<void>('POST', '/contact', message);
  }

  upload(file: File) {
    const body = new FormData();
    body.append('file', file);
    return this.change<{ url: string }>('POST', '/admin/media', body);
  }
}
