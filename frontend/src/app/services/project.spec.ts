import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LOCAL_PROJECTS } from '../data/projects';
import { PROJECTS_API_URL, ProjectService } from './project';

describe('ProjectService', () => {
  it('uses the local catalog when no API is configured', () => {
    TestBed.configureTestingModule({});
    expect(TestBed.inject(ProjectService).projects()).toEqual(LOCAL_PROJECTS);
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

    it('replaces the local catalog when the API responds after rendering', () => {
      http.expectNone(url);
      expect(service.projects()).toEqual(LOCAL_PROJECTS);

      TestBed.tick();
      const request = http.expectOne(url);
      expect(request.request.method).toBe('GET');
      request.flush([LOCAL_PROJECTS[0]]);

      expect(service.projects()).toEqual([LOCAL_PROJECTS[0]]);
      expect(service.apiUnavailable()).toBe(false);
    });

    it('keeps the local catalog when the API request fails', () => {
      TestBed.tick();
      http.expectOne(url).flush(null, { status: 503, statusText: 'Service Unavailable' });

      expect(service.projects()).toEqual(LOCAL_PROJECTS);
      expect(service.apiUnavailable()).toBe(true);
    });
  });
});
