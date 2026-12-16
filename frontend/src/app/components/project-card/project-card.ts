import { Component, computed, inject, input, output } from '@angular/core';
import { ImageFallback } from '../../directives/image-fallback';
import { Project } from '../../models/project';
import { SiteProfile } from '../../services/site-profile';

@Component({
  selector: 'app-project-card',
  imports: [ImageFallback],
  templateUrl: './project-card.html',
  styleUrl: './project-card.scss',
  host: { '[class.featured]': 'featured()' },
})
export class ProjectCard {
  readonly project = input.required<Project>();
  readonly featured = input(false);
  readonly open = output<void>();
  private readonly site = inject(SiteProfile);
  protected readonly fallbackImage = computed(() => this.site.profile().defaultProjectImageUrl);
  protected readonly visibleTechnologies = computed(() => this.project().languages.slice(0, 3));
  protected readonly hiddenTechnologyCount = computed(() =>
    this.project().languages.length - this.visibleTechnologies().length,
  );
}
