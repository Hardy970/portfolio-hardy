import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectModal } from './project-modal';

describe('ProjectModal', () => {
  let component: ProjectModal;
  let fixture: ComponentFixture<ProjectModal>;
  const nativeShowModal = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal');

  beforeEach(async () => {
    if (!nativeShowModal) {
      Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
        configurable: true,
        value(this: HTMLDialogElement) {
          this.open = true;
        },
      });
    }

    await TestBed.configureTestingModule({
      imports: [ProjectModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProjectModal);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('project', {
      id: 1,
      title: 'Projet de test',
      description: 'Description',
      images: ['images/premiere.png', 'images/seconde.png'],
      languages: [],
      weight: 1,
    });
    await fixture.whenStable();
  });

  afterEach(() => {
    if (!nativeShowModal) Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('navigates through the images and leaves fullscreen with Escape', async () => {
    const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    expect(dialog.open).toBe(true);

    dialog.querySelector<HTMLButtonElement>('.next')?.click();
    await fixture.whenStable();
    expect(dialog.querySelector('.image-slide.active img')?.getAttribute('src'))
      .toBe('images/seconde.png');

    dialog.querySelector<HTMLButtonElement>('.image-slide.active .expand-image')?.click();
    await fixture.whenStable();
    expect(dialog.classList.contains('fullscreen')).toBe(true);

    const cancel = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(cancel);
    await fixture.whenStable();
    expect(cancel.defaultPrevented).toBe(true);
    expect(dialog.classList.contains('fullscreen')).toBe(false);
    expect(dialog.open).toBe(true);
  });
});
