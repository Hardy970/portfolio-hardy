import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { Project } from '../../models/project';
import { ProjectService } from '../../services/project';
import { SiteProfile } from '../../services/site-profile';
import { ProjectCard } from '../project-card/project-card';
import { ProjectModal } from '../project-modal/project-modal';

@Component({
  selector: 'app-project-list',
  imports: [ProjectCard, ProjectModal],
  templateUrl: './project-list.html',
  styleUrl: './project-list.scss',
})
export class ProjectList {
  private readonly projectService = inject(ProjectService);
  private readonly site = inject(SiteProfile);

  protected readonly loading = computed(() => this.projectService.loading() || this.site.loading());
  protected readonly apiUnavailable = this.projectService.apiUnavailable;
  protected readonly technologies = computed(() =>
    [...new Set(this.projectService.projects().flatMap(project => project.languages))]
      .sort((a, b) => a.localeCompare(b, 'fr')),
  );
  protected readonly filterOptions = computed(() => ['', ...this.technologies()]);
  protected readonly selectedTechnology = linkedSignal<readonly string[], string>({
    source: this.technologies,
    computation: (technologies, previous) => {
      const selected = previous?.value ?? '';
      return technologies.includes(selected) ? selected : '';
    },
  });
  protected readonly selectedProject = signal<Project | null>(null);
  protected readonly filteredProjects = computed(() => {
    const technology = this.selectedTechnology();
    const projects = this.projectService.projects();
    return technology
      ? projects.filter(project => project.languages.includes(technology))
      : projects;
  });

  protected closeOnOutsideClick(picker: HTMLDetailsElement, event: Event) {
    if (picker.open && event.target instanceof Node && !picker.contains(event.target)) {
      picker.open = false;
    }
  }
}
