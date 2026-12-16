import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteProfile } from '../../services/site-profile';
import { ProjectCarousel } from '../project-carousel/project-carousel';

@Component({
  selector: 'app-hero-section',
  imports: [ProjectCarousel, RouterLink],
  templateUrl: './hero-section.html',
  styleUrl: './hero-section.scss',
})
export class HeroSection {
  private readonly site = inject(SiteProfile);
  protected readonly profile = this.site.profile;
  protected readonly profileLoading = this.site.loading;
}
