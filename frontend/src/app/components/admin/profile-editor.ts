import { Component, inject, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { ImageFallback } from '../../directives/image-fallback';
import { Profile } from '../../models/profile';
import { DEFAULT_PORTRAIT, DEFAULT_PROJECT_IMAGE, SiteProfile } from '../../services/site-profile';
import { ImageUpload } from './image-upload';

type ProfileDraft = Profile & { aboutText: string };

@Component({
  selector: 'app-profile-editor',
  imports: [FormsModule, ImageFallback, ImageUpload],
  templateUrl: './profile-editor.html',
  styleUrl: './editor.scss',
})
export class ProfileEditor {
  private readonly site = inject(SiteProfile);
  protected readonly draft = linkedSignal<ProfileDraft>(
    () => ({ ...this.site.profile(), aboutText: this.site.profile().about.join('\n\n') }),
  );

  protected readonly defaultPortrait = DEFAULT_PORTRAIT;
  protected readonly defaultImage = DEFAULT_PROJECT_IMAGE;
  protected readonly uploadingPortrait = signal(false);
  protected readonly uploadingDefault = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly feedback = signal('');

  protected save() {
    if (this.busy() || this.uploadingPortrait() || this.uploadingDefault()) return;

    const { aboutText, ...draft } = this.draft();
    const profile: Profile = {
      ...draft,
      name: draft.name.trim(),
      pageTitle: draft.pageTitle.trim(),
      intro: draft.intro.trim(),
      about: aboutText.split(/\r?\n\s*\r?\n/).map(paragraph => paragraph.trim()).filter(Boolean),
      email: draft.email.trim(),
      linkedinUrl: draft.linkedinUrl?.trim() || null,
      githubUrl: draft.githubUrl?.trim() || null,
    };
    this.busy.set(true);
    this.feedback.set('');
    this.error.set('');
    this.site.save(profile).pipe(finalize(() => this.busy.set(false))).subscribe({
      next: () => this.feedback.set('Profil enregistré.'),
      error: () => this.error.set('Enregistrement impossible. Vérifiez les champs ou reconnectez-vous.'),
    });
  }
}
