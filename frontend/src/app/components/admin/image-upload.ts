import { Component, inject, input, model, output, signal } from '@angular/core';
import { concatMap, finalize, from } from 'rxjs';
import { PortfolioApi } from '../../services/portfolio-api';

@Component({
  selector: 'app-image-upload',
  template: `
    <label class="upload">
      <span>{{ label() }}</span>
      <input type="file" accept="image/jpeg,image/png" [multiple]="multiple()" [disabled]="busy()"
             (change)="upload($event)">
    </label>
    @if (busy()) { <small role="status">Import en cours…</small> }
    @if (failed()) { <small role="alert">Import impossible. Choisissez un JPEG ou un PNG de 5 Mo maximum.</small> }
  `,
  styleUrl: './editor.scss',
})
export class ImageUpload {
  private readonly api = inject(PortfolioApi);
  readonly label = input.required<string>();
  readonly multiple = input(false);
  readonly busy = model(false);
  readonly uploaded = output<string>();
  protected readonly failed = signal(false);

  protected upload(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    const files = Array.from(inputElement.files ?? []);
    inputElement.value = '';
    if (!files.length) return;

    this.failed.set(false);
    this.busy.set(true);
    from(files).pipe(
      concatMap(file => this.api.upload(file)),
      finalize(() => this.busy.set(false)),
    ).subscribe({
      next: ({ url }) => this.uploaded.emit(url),
      error: () => this.failed.set(true),
    });
  }
}
