import { Title } from '@angular/platform-browser';
import { effect, inject, Injectable, signal } from '@angular/core';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { SiteProfile } from './site-profile';

@Injectable()
export class PortfolioTitle extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly profile = inject(SiteProfile).profile;
  private readonly page = signal('');

  constructor() {
    super();
    effect(() => this.title.setTitle(this.page()
      ? `${this.page()} | ${this.profile().name}`
      : this.profile().pageTitle));
  }

  override updateTitle(state: RouterStateSnapshot) {
    this.page.set(this.buildTitle(state) ?? '');
  }
}
