import { afterNextRender, inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import defaults from '../data/profile.json';
import { Profile } from '../models/profile';
import { PortfolioApi } from './portfolio-api';

export const DEFAULT_PORTRAIT = defaults.portraitUrl;
export const DEFAULT_PROJECT_IMAGE = defaults.defaultProjectImageUrl;

@Injectable({ providedIn: 'root' })
export class SiteProfile {
  private readonly api = inject(PortfolioApi);
  private readonly content = signal<Profile>(defaults);

  readonly profile = this.content.asReadonly();

  constructor() {
    if (this.api.enabled) {
      afterNextRender(() => this.api.get<Profile>('/profile').subscribe({
        next: profile => this.content.set({
          ...profile,
          portraitUrl: this.api.mediaUrl(profile.portraitUrl),
          defaultProjectImageUrl: this.api.mediaUrl(profile.defaultProjectImageUrl),
        }),
        error: () => {},
      }));
    }
  }

  save(profile: Profile) {
    return this.api.change<Profile>('PUT', '/admin/profile', profile).pipe(
      tap(saved => this.content.set(saved)),
    );
  }
}
