import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LOCAL_PROJECTS } from '../../data/projects';
import { ProjectService } from '../../services/project';
import { ProjectList } from './project-list';

describe('ProjectList', () => {
  let component: ProjectList;
  let fixture: ComponentFixture<ProjectList>;
  const portfolio = {
    ...LOCAL_PROJECTS[0],
    languages: ['Angular', 'TypeScript', 'SCSS', 'Java', 'Spring Boot', 'PostgreSQL', 'Docker'],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectList],
      providers: [{
        provide: ProjectService,
        useValue: { projects: signal([portfolio, LOCAL_PROJECTS[1]]), loading: signal(false), apiUnavailable: signal(false) },
      }],
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProjectList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('limits the technologies on each card and keeps the full list available for filtering', async () => {
    const root: HTMLElement = fixture.nativeElement;
    const cards = root.querySelectorAll('app-project-card');
    const visible = cards[0].querySelectorAll('.technologies li:not(.more-technologies)');
    expect(Array.from(visible, technology => technology.textContent.trim())).toEqual(portfolio.languages.slice(0, 3));
    expect(cards[0].querySelector('.more-technologies [aria-hidden]')?.textContent.trim()).toBe('+4');
    expect(cards[1].querySelector('.more-technologies')).toBeNull();

    const filter = Array.from(root.querySelectorAll<HTMLButtonElement>('.technology-picker button'))
      .find(button => button.textContent.trim() === 'Docker');
    expect(filter).toBeDefined();
    filter?.click();
    await fixture.whenStable();

    expect(root.querySelectorAll('app-project-card').length).toBe(1);
    expect(root.querySelector('app-project-card h3')?.textContent.trim()).toBe(portfolio.title);
  });
});
