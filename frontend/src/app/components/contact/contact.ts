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
  private readonly site = inject(SiteProfile);
  protected readonly profile = this.site.profile;
  protected readonly profileLoading = this.site.loading;
  protected readonly formEnabled = this.api.enabled;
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
    this.api.sendContact(message).subscribe({
      next: () => {
        form.reset();
        this.status.set('sent');
      },
      error: () => this.status.set('error'),
    });
  }
}
