import { Directive, ElementRef, inject, input } from '@angular/core';

@Directive({
  selector: 'img[appImageFallback]',
  host: { '(error)': 'showFallback()' },
})
export class ImageFallback {
  readonly appImageFallback = input.required<string>();
  private readonly image = inject<ElementRef<HTMLImageElement>>(ElementRef).nativeElement;

  protected showFallback() {
    const fallback = new URL(this.appImageFallback(), this.image.ownerDocument.baseURI).href;
    if (this.image.src !== fallback) this.image.src = fallback;
  }
}
