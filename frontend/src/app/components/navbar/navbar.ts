import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ImageFallback } from '../../directives/image-fallback';
import { DEFAULT_PORTRAIT, SiteProfile } from '../../services/site-profile';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, ImageFallback],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  private readonly site = inject(SiteProfile);
  protected readonly profile = this.site.profile;
  protected readonly profileLoading = this.site.loading;
  protected readonly fallbackPortrait = DEFAULT_PORTRAIT;
  protected readonly isMenuOpen = signal(false);
}
