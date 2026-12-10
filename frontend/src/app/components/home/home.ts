import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ImageFallback } from '../../directives/image-fallback';
import { DEFAULT_PORTRAIT, SiteProfile } from '../../services/site-profile';
import { HeroSection } from '../hero-section/hero-section';

@Component({
  selector: 'app-home',
  imports: [HeroSection, RouterLink, ImageFallback],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly profile = inject(SiteProfile).profile;
  protected readonly fallbackPortrait = DEFAULT_PORTRAIT;
}
