import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import profile from '../../data/profile.json';
import { API_URL } from '../../services/portfolio-api';
import { SiteProfile } from '../../services/site-profile';
import { Contact } from './contact';

describe('Contact', () => {
  let component: Contact;
  let fixture: ComponentFixture<Contact>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contact]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Contact);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('Contact on GitHub Pages', () => {
  it('displays the form and sends it to the public contact endpoint without credentials', () => {
    const url = 'https://api.example.test/api';
    TestBed.configureTestingModule({
      imports: [Contact],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: url },
        { provide: SiteProfile, useValue: { profile: signal(profile), loading: signal(true) } },
      ],
    });
    const fixture = TestBed.createComponent(Contact);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('dl')).toBeNull();
    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
    (form.elements.namedItem('name') as HTMLInputElement).value = 'Visiteur';
    (form.elements.namedItem('email') as HTMLInputElement).value = 'visitor@example.test';
    (form.elements.namedItem('message') as HTMLTextAreaElement).value = 'Bonjour';
    form.dispatchEvent(new Event('submit', { cancelable: true }));

    const request = http.expectOne(`${url}/contact/github-pages`);
    expect(request.request.method).toBe('POST');
    expect(request.request.credentials).toBe('omit');
    expect(request.request.body).toEqual({ name: 'Visiteur', email: 'visitor@example.test', message: 'Bonjour' });
    request.flush(null, { status: 201, statusText: 'Created' });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Votre message a bien été envoyé.');
    http.verify();
  });
});
