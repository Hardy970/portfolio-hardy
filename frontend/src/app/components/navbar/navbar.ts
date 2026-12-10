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
  protected readonly profile = inject(SiteProfile).profile;
  protected readonly fallbackPortrait = DEFAULT_PORTRAIT;
  protected readonly isMenuOpen = signal(false);
}
