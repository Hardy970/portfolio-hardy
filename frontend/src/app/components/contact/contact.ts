import { Component, inject, signal } from '@angular/core';
import { PortfolioApi } from '../../services/portfolio-api';
import { SiteProfile } from '../../services/site-profile';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  private readonly api = inject(PortfolioApi);
  protected readonly profile = inject(SiteProfile).profile;
  protected readonly formEnabled = this.api.localFormsEnabled;
  protected readonly contactUrl = this.api.remotePage('/contact');
  protected readonly status = signal<'idle' | 'sending' | 'sent' | 'error'>('idle');

  protected sendMessage(event: SubmitEvent, form: HTMLFormElement) {
    event.preventDefault();
    if (this.status() === 'sending') return;

    const fields = new FormData(form);
    const message = {
      name: String(fields.get('name') ?? '').trim(),
      email: String(fields.get('email') ?? '').trim(),
      message: String(fields.get('message') ?? '').trim(),
    };
    this.status.set('sending');
    this.api.change<void>('POST', '/contact', message).subscribe({
      next: () => {
        form.reset();
        this.status.set('sent');
      },
      error: () => this.status.set('error'),
    });
  }
}
