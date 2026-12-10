import { DatePipe } from '@angular/common';
import { afterNextRender, Component, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { PortfolioApi } from '../../services/portfolio-api';

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  receivedAt: string;
}

@Component({
  selector: 'app-admin-inbox',
  imports: [DatePipe],
  template: `
    <section class="inbox">
      <div class="session-bar">
        <h2 class="editor-title">Messages reçus</h2>
        <button type="button" class="secondary-action" [disabled]="loading()" (click)="load()">Actualiser</button>
      </div>
      @if (error()) { <p role="alert">La boîte de réception est indisponible.</p> }
      @if (loading()) {
        <p role="status">Chargement…</p>
      } @else if (!error() && !messages().length) {
        <p>Aucun message reçu.</p>
      }
      @for (message of messages(); track message.id) {
        <article class="editor-form">
          <h3>{{ message.name }}</h3>
          <a class="text-link" [href]="'mailto:' + message.email">{{ message.email }}</a>
          <time [attr.datetime]="message.receivedAt">{{ message.receivedAt | date:'dd/MM/yyyy HH:mm' }}</time>
          <p class="message-body">{{ message.message }}</p>
        </article>
      }
    </section>
  `,
  styleUrl: './editor.scss',
})
export class AdminInbox {
  private readonly api = inject(PortfolioApi);
  protected readonly messages = signal<readonly ContactMessage[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);

  constructor() {
    afterNextRender(() => this.load());
  }

  protected load() {
    this.loading.set(true);
    this.error.set(false);
    this.api.get<readonly ContactMessage[]>('/admin/messages').pipe(
      finalize(() => this.loading.set(false)),
    ).subscribe({
      next: messages => this.messages.set(messages),
      error: () => this.error.set(true),
    });
  }
}
