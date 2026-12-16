import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import profile from '../../data/profile.json';
import { LOCAL_PROJECTS } from '../../data/projects';
import { API_URL } from '../../services/portfolio-api';
import { PROJECTS_API_URL } from '../../services/project';
import { Home } from './home';

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([])],
    })
    .compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('Home with a remote API', () => {
  it('reserves the portrait and project layout while waiting for live content', () => {
    const base = 'https://api.example.test/api';
    TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: base },
        { provide: PROJECTS_API_URL, useValue: `${base}/projects` },
      ],
    });
    const fixture = TestBed.createComponent(Home);
    const host: HTMLElement = fixture.nativeElement;
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    expect(host.querySelector('.about img')).toBeNull();
    expect(host.querySelector('.about-portrait.loading-placeholder')).not.toBeNull();
    expect(host.querySelector('app-project-card')).toBeNull();

    http.expectOne(`${base}/projects`).flush([{ ...LOCAL_PROJECTS[0], title: 'Projet en ligne' }]);
    fixture.detectChanges();
    expect(host.querySelector('app-project-card')).toBeNull();

    http.expectOne(`${base}/profile`).flush({ ...profile, portraitUrl: '/api/media/portrait-en-ligne' });
    fixture.detectChanges();
    expect(host.querySelector('.about img')?.getAttribute('src')).toBe(`${base}/media/portrait-en-ligne`);
    expect(host.querySelector('app-project-card h3')?.textContent.trim()).toBe('Projet en ligne');
    http.verify();
  });
});
