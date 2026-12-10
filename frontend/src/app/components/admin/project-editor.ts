import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { ImageFallback } from '../../directives/image-fallback';
import { Project } from '../../models/project';
import { ProjectService } from '../../services/project';
import { DEFAULT_PROJECT_IMAGE } from '../../services/site-profile';
import { ImageUpload } from './image-upload';

type Draft = Omit<Project, 'id' | 'images' | 'languages'> & {
  id?: number;
  images: string[];
  technologies: string;
};

@Component({
  selector: 'app-project-editor',
  imports: [FormsModule, ImageFallback, ImageUpload],
  templateUrl: './project-editor.html',
  styleUrl: './editor.scss',
})
export class ProjectEditor {
  private readonly service = inject(ProjectService);
  protected readonly projects = this.service.projects;
  protected readonly unavailable = this.service.apiUnavailable;
  protected readonly uploading = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly feedback = signal('');
  protected readonly defaultImage = DEFAULT_PROJECT_IMAGE;

  protected draft: Draft = this.emptyDraft();

  protected edit(project?: Project) {
    this.draft = project
      ? { ...project, images: [...project.images], technologies: project.languages.join(', ') }
      : this.emptyDraft();
    this.error.set('');
    this.feedback.set('');
  }

  protected moveImage(index: number, direction: number) {
    const images = this.draft.images;
    const next = index + direction;
    [images[index], images[next]] = [images[next], images[index]];
  }

  protected save() {
    if (this.busy() || this.uploading()) return;

    const { id, technologies, ...fields } = this.draft;
    const draft: Omit<Project, 'id'> = {
      ...fields,
      title: fields.title.trim(),
      description: fields.description.trim(),
      githubUrl: fields.githubUrl?.trim() || null,
      languages: [...new Set(technologies.split(',').map(value => value.trim()).filter(Boolean))],
    };
    this.busy.set(true);
    this.feedback.set('');
    this.error.set('');
    this.service.save(draft, id).pipe(finalize(() => this.busy.set(false))).subscribe({
      next: saved => {
        this.edit(saved);
        this.feedback.set('Projet enregistré.');
      },
      error: () => this.error.set('Enregistrement impossible. Vérifiez les champs ou reconnectez-vous.'),
    });
  }

  protected remove(id: number) {
    if (!window.confirm('Supprimer ce projet ?')) return;

    this.busy.set(true);
    this.feedback.set('');
    this.error.set('');
    this.service.remove(id).pipe(finalize(() => this.busy.set(false))).subscribe({
      next: () => {
        this.edit();
        this.feedback.set('Projet supprimé.');
      },
      error: () => this.error.set('Suppression impossible. Réessayez.'),
    });
  }

  private emptyDraft(): Draft {
    return { title: '', description: '', images: [], technologies: '', githubUrl: '', weight: 0, demo: false };
  }
}
