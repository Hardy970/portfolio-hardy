import { HttpErrorResponse, HttpParams } from '@angular/common/http';
import { afterNextRender, Component, inject, signal } from '@angular/core';
import { finalize, switchMap } from 'rxjs';
import { PortfolioApi } from '../../services/portfolio-api';
import { AdminInbox } from './inbox';
import { ProfileEditor } from './profile-editor';
import { ProjectEditor } from './project-editor';

interface Session {
  username: string | null;
}

@Component({
  selector: 'app-admin',
  imports: [AdminInbox, ProfileEditor, ProjectEditor],
  templateUrl: './admin.html',
  styleUrl: './editor.scss',
})
export class Admin {
  private readonly api = inject(PortfolioApi);
  protected readonly enabled = this.api.localFormsEnabled;
  protected readonly adminUrl = this.api.remotePage('/admin');
  protected readonly username = signal<string | null>(null);
  protected readonly checking = signal(this.enabled);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly active = signal<'projects' | 'profile' | 'messages'>('projects');

  constructor() {
    if (this.enabled) {
      afterNextRender(() => this.api.get<Session>('/session').pipe(
        finalize(() => this.checking.set(false)),
      ).subscribe({
        next: session => this.username.set(session.username),
        error: () => this.error.set('Le serveur d’administration est indisponible.'),
      }));
    }
  }

  protected login(event: SubmitEvent, username: string, password: string) {
    event.preventDefault();
    if (this.busy()) return;

    this.busy.set(true);
    this.error.set('');
    const credentials = new HttpParams({ fromObject: { username, password } });
    this.api.change<void>('POST', '/login', credentials).pipe(
      switchMap(() => this.api.get<Session>('/session')),
      finalize(() => this.busy.set(false)),
    ).subscribe({
      next: session => this.username.set(session.username),
      error: (error: HttpErrorResponse) => this.error.set(error.status === 401
        ? 'Identifiant ou mot de passe incorrect.'
        : 'Connexion impossible. Réessayez dans un instant.'),
    });
  }

  protected logout() {
    this.busy.set(true);
    this.error.set('');
    this.api.change<void>('POST', '/logout').pipe(
      finalize(() => this.busy.set(false)),
    ).subscribe({
      next: () => this.username.set(null),
      error: () => this.error.set('La déconnexion a échoué. Réessayez.'),
    });
  }
}
