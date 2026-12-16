import {
  afterNextRender,
  Component,
  computed,
  effect,
  inject,
  linkedSignal,
  OnDestroy,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project } from '../../models/project';
import { ProjectService } from '../../services/project';
import { SiteProfile } from '../../services/site-profile';
import { CAROUSEL_INTERVAL_MS } from '../carousel-timing';
import { ProjectCard } from '../project-card/project-card';
import { ProjectModal } from '../project-modal/project-modal';

@Component({
  selector: 'app-project-carousel',
  imports: [ProjectCard, ProjectModal, RouterLink],
  templateUrl: './project-carousel.html',
  styleUrl: './project-carousel.scss',
})
export class ProjectCarousel implements OnDestroy {
  private readonly projectService = inject(ProjectService);
  private readonly site = inject(SiteProfile);
  private readonly rendered = signal(false);
  private autoPlayInterval?: ReturnType<typeof setInterval>;

  protected readonly projects = computed(() =>
    [...this.projectService.projects()]
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 3),
  );
  protected readonly currentIndex = linkedSignal({ source: this.projects, computation: () => 0 });
  protected readonly selectedProject = signal<Project | null>(null);
  protected readonly loading = computed(() => this.projectService.loading() || this.site.loading());

  constructor() {
    afterNextRender(() => this.rendered.set(true));
    effect(() => {
      if (this.rendered() && !this.loading()) this.startAutoPlay();
    });
  }

  ngOnDestroy() {
    this.stopAutoPlay();
  }

  protected goToIndex(index: number) {
    this.currentIndex.set(index);
    this.startAutoPlay();
  }

  protected step(direction: number) {
    this.move(direction);
    this.startAutoPlay();
  }

  protected openProject(project: Project) {
    this.selectedProject.set(project);
  }

  protected closeProject() {
    this.selectedProject.set(null);
  }

  private move(direction: number) {
    const total = this.projects().length + 1;
    this.currentIndex.update(index => (index + direction + total) % total);
  }

  private startAutoPlay() {
    this.stopAutoPlay();
    if (this.projects().length && !this.selectedProject()) {
      this.autoPlayInterval = setInterval(() => this.move(1), CAROUSEL_INTERVAL_MS);
    }
  }

  private stopAutoPlay() {
    clearInterval(this.autoPlayInterval);
  }
}
