import { Routes } from '@angular/router';
import { Contact } from './components/contact/contact';
import { Home } from './components/home/home';
import { ProjectList } from './components/project-list/project-list';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'projets', component: ProjectList, title: 'Projets' },
  { path: 'contact', component: Contact, title: 'Contact' },
  {
    path: 'admin',
    title: 'Administration',
    loadComponent: () => import('./components/admin/admin').then(module => module.Admin),
  },
  { path: '**', redirectTo: '' },
];
