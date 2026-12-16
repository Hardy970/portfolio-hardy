import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LOCAL_PROJECTS } from '../data/projects';
import { API_URL } from './portfolio-api';
import { PROJECTS_API_URL, ProjectService } from './project';

describe('ProjectService', () => {
  it('uses the local catalog when no API is configured', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(ProjectService);
    expect(service.projects()).toEqual(LOCAL_PROJECTS);
    expect(service.loading()).toBe(false);
  });

  it('uses the API origin for uploaded images when the site is hosted separately', () => {
    const origin = 'https://api.example.test';
    const base = `${origin}/api`;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: base },
        { provide: PROJECTS_API_URL, useValue: `${base}/projects` },
      ],
    });
    const service = TestBed.inject(ProjectService);
    const http = TestBed.inject(HttpTestingController);
    const uploaded = '/api/media/project-picture';
    const bundled = 'images/project-default.webp';
    const external = 'https://images.example.test/photo.png';

    TestBed.tick();
    http.expectOne(`${base}/projects`).flush([
      { ...LOCAL_PROJECTS[0], images: [uploaded, bundled, external] },
    ]);

    expect(service.projects()[0].images).toEqual([`${origin}${uploaded}`, bundled, external]);
    http.verify();
  });

  describe('with a projects API', () => {
    const url = '/api/projects';
    let service: ProjectService;
    let http: HttpTestingController;

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          { provide: PROJECTS_API_URL, useValue: url },
        ],
      });
      http = TestBed.inject(HttpTestingController);
      service = TestBed.inject(ProjectService);
    });

    afterEach(() => http.verify());

    it('waits for the API before exposing any projects', () => {
      http.expectNone(url);
      expect(service.projects()).toEqual([]);
      expect(service.loading()).toBe(true);

      TestBed.tick();
      const request = http.expectOne(url);
      expect(request.request.method).toBe('GET');
      request.flush([LOCAL_PROJECTS[0]]);

      expect(service.projects()).toEqual([LOCAL_PROJECTS[0]]);
      expect(service.loading()).toBe(false);
      expect(service.apiUnavailable()).toBe(false);
    });

    it('uses the local catalog once the API request fails', () => {
      TestBed.tick();
      expect(service.projects()).toEqual([]);
      http.expectOne(url).flush(null, { status: 503, statusText: 'Service Unavailable' });

      expect(service.projects()).toEqual(LOCAL_PROJECTS);
      expect(service.loading()).toBe(false);
      expect(service.apiUnavailable()).toBe(true);
    });
  });
});
