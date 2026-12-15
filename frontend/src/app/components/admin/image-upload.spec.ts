import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { API_URL } from '../../services/portfolio-api';
import { ImageUpload } from './image-upload';

describe('ImageUpload', () => {
  let fixture: ComponentFixture<ImageUpload>;
  let http: HttpTestingController;
  let uploaded: string[];
  const image = new File(['image'], 'capture.png', { type: 'image/png' });
  const secondImage = new File(['image'], 'photo.jpg', { type: 'image/jpeg' });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ImageUpload],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api' },
      ],
    });
    fixture = TestBed.createComponent(ImageUpload);
    fixture.componentRef.setInput('label', 'Changer le portrait');
    http = TestBed.inject(HttpTestingController);
    uploaded = [];
    fixture.componentInstance.uploaded.subscribe(url => uploaded.push(url));
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  function paste(files: File[]) {
    const event = new Event('paste', { cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: { files } });
    fixture.nativeElement.querySelector('.paste-upload input').dispatchEvent(event);
    return event;
  }

  function expectUpload(file: File) {
    http.expectOne('/api/csrf').flush({ headerName: 'X-CSRF-TOKEN', token: 'test-token' });
    const request = http.expectOne('/api/admin/media');
    expect(request.request.method).toBe('POST');
    expect(request.request.body.get('file')).toBe(file);
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('test-token');
    return request;
  }

  it('uploads a pasted image and emits its media URL', () => {
    expect(paste([image]).defaultPrevented).toBe(true);
    expect(fixture.componentInstance.busy()).toBe(true);
    expectUpload(image).flush({ url: '/api/media/capture' });

    expect(uploaded).toEqual(['/api/media/capture']);
    expect(fixture.componentInstance.busy()).toBe(false);
  });

  it('still uploads images selected using the file picker', () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input[type="file"]');
    Object.defineProperty(input, 'files', { value: [image] });
    input.dispatchEvent(new Event('change'));
    expectUpload(image).flush({ url: '/api/media/selected' });

    expect(uploaded).toEqual(['/api/media/selected']);
  });

  it('uploads multiple pasted project images in order', () => {
    fixture.componentRef.setInput('multiple', true);
    fixture.detectChanges();
    paste([image, secondImage]);
    const firstRequest = expectUpload(image);

    paste([secondImage]);
    http.expectNone('/api/csrf');
    firstRequest.flush({ url: '/api/media/first' });
    expectUpload(secondImage).flush({ url: '/api/media/second' });

    expect(uploaded).toEqual(['/api/media/first', '/api/media/second']);
  });

  it('shows feedback when the clipboard does not contain a file', () => {
    expect(paste([]).defaultPrevented).toBe(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Copiez une image');
    http.expectNone('/api/csrf');
  });

  it('asks for one image when pasting multiple files into the portrait field', () => {
    paste([image, secondImage]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('une seule image');
    http.expectNone('/api/csrf');
  });
});
