import { HttpClient } from '@angular/common/http';
import { afterNextRender, inject, Injectable, InjectionToken, Injector, signal } from '@angular/core';
import { Subscription, tap } from 'rxjs';
import { LOCAL_PROJECTS } from '../data/projects';
import { Project } from '../models/project';
import { PortfolioApi } from './portfolio-api';

export const PROJECTS_API_URL = new InjectionToken<string>('PROJECTS_API_URL');

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly url = inject(PROJECTS_API_URL, { optional: true });
  private readonly catalog = signal<readonly Project[]>(this.url ? [] : LOCAL_PROJECTS);
  private readonly pending = signal(Boolean(this.url));
  private readonly requestFailed = signal(false);
  private readonly injector = inject(Injector);
  private readonly api = inject(PortfolioApi);
  private pendingRequest?: Subscription;

  readonly projects = this.catalog.asReadonly();
  readonly loading = this.pending.asReadonly();
  readonly apiUnavailable = this.requestFailed.asReadonly();

  constructor() {
    if (this.url) afterNextRender(() => this.refresh());
  }

  refresh() {
    const url = this.url;
    if (!url) return;

    this.pendingRequest?.unsubscribe();
    this.pendingRequest = this.injector.get(HttpClient).get<readonly Project[]>(url, { timeout: 5000 }).subscribe({
      next: projects => {
        if (!Array.isArray(projects)) {
          this.useFallback();
          return;
        }

        this.catalog.set(projects.map((project: Project) => ({
          ...project,
          images: project.images.map(image => this.api.mediaUrl(image)),
        })));
        this.requestFailed.set(false);
        this.pending.set(false);
      },
      error: () => this.useFallback(),
    });
  }

  private useFallback() {
    if (this.pending()) this.catalog.set(LOCAL_PROJECTS);
    this.requestFailed.set(true);
    this.pending.set(false);
  }

  save(draft: Omit<Project, 'id'>, id?: number) {
    const request = id === undefined
      ? this.api.change<Project>('POST', '/admin/projects', draft)
      : this.api.change<Project>('PUT', '/admin/projects/' + id, draft);

    return request.pipe(tap(saved => {
      this.catalog.update(projects => id === undefined
        ? [...projects, saved]
        : projects.map(project => project.id === id ? saved : project));
      this.refresh();
    }));
  }

  remove(id: number) {
    return this.api.change<void>('DELETE', '/admin/projects/' + id).pipe(tap(() => {
      this.catalog.update(projects => projects.filter(project => project.id !== id));
      this.refresh();
    }));
  }
}
