import { Component, inject, input, model, output, signal } from '@angular/core';
import { concatMap, finalize, from } from 'rxjs';
import { PortfolioApi } from '../../services/portfolio-api';

@Component({
  selector: 'app-image-upload',
  template: `
    <label class="upload">
      <span>{{ label() }}</span>
      <input type="file" accept="image/jpeg,image/png" [multiple]="multiple()" [disabled]="busy()"
             (change)="selectFiles($event)">
    </label>
    <label class="upload paste-upload">
      <span>Coller depuis le presse-papiers</span>
      <input #pasteField type="text" placeholder="Ctrl+V ou ⌘V" autocomplete="off" [disabled]="busy()"
             (paste)="pasteFiles($event)" (input)="pasteField.value = ''">
    </label>
    @if (busy()) { <small role="status">Import en cours…</small> }
    @if (error()) { <small role="alert">{{ error() }}</small> }
  `,
  styleUrl: './editor.scss',
})
export class ImageUpload {
  private readonly api = inject(PortfolioApi);
  readonly label = input.required<string>();
  readonly multiple = input(false);
  readonly busy = model(false);
  readonly uploaded = output<string>();
  protected readonly error = signal('');

  protected selectFiles(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    const files = Array.from(inputElement.files ?? []);
    inputElement.value = '';
    this.uploadFiles(files);
  }

  protected pasteFiles(event: ClipboardEvent) {
    event.preventDefault();
    if (this.busy()) return;

    const files = Array.from(event.clipboardData?.files ?? []);
    if (!files.length) {
      this.error.set('Copiez une image JPEG ou PNG, puis collez-la ici.');
      return;
    }
    if (!this.multiple() && files.length > 1) {
      this.error.set('Collez une seule image à la fois.');
      return;
    }
    this.uploadFiles(files);
  }

  private uploadFiles(files: File[]) {
    if (this.busy() || !files.length) return;

    this.error.set('');
    this.busy.set(true);
    from(files).pipe(
      concatMap(file => this.api.upload(file)),
      finalize(() => this.busy.set(false)),
    ).subscribe({
      next: ({ url }) => this.uploaded.emit(url),
      error: () => this.error.set('Import impossible. Utilisez un JPEG ou un PNG de 5 Mo maximum.'),
    });
  }
}
