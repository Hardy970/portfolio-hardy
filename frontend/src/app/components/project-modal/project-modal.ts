import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ImageFallback } from '../../directives/image-fallback';
import { Project } from '../../models/project';
import { SiteProfile } from '../../services/site-profile';
import { CAROUSEL_INTERVAL_MS } from '../carousel-timing';

@Component({
  selector: 'app-project-modal',
  imports: [ImageFallback],
  templateUrl: './project-modal.html',
  styleUrl: './project-modal.scss',
})
export class ProjectModal implements OnDestroy {
  readonly project = input.required<Project>();
  readonly close = output<void>();

  private readonly site = inject(SiteProfile);
  protected readonly fallbackImage = computed(() => this.site.profile().defaultProjectImageUrl);
  protected readonly images = computed(() =>
    this.project().images.length ? this.project().images : [this.fallbackImage()],
  );
  protected readonly currentImgIndex = signal(0);
  protected readonly isFullscreen = signal(false);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private interval?: ReturnType<typeof setInterval>;

  constructor() {
    afterNextRender(() => {
      this.dialog().nativeElement.showModal();
      this.startAutoPlay();
    });
  }

  ngOnDestroy() {
    clearInterval(this.interval);
  }

  protected step(direction: number) {
    this.move(direction);
    this.startAutoPlay();
  }

  protected showImage(index: number) {
    this.currentImgIndex.set(index);
    this.startAutoPlay();
  }

  protected toggleFullscreen() {
    this.isFullscreen.update(fullscreen => !fullscreen);
  }

  protected onCancel(event: Event) {
    if (this.isFullscreen()) {
      event.preventDefault();
      this.toggleFullscreen();
    }
  }

  private move(direction: number) {
    const total = this.images().length;
    this.currentImgIndex.update(index => (index + direction + total) % total);
  }

  private startAutoPlay() {
    clearInterval(this.interval);
    if (this.images().length > 1) {
      this.interval = setInterval(() => this.move(1), CAROUSEL_INTERVAL_MS);
    }
  }
}
