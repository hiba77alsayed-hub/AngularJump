import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login';
import { TaskListComponent } from './features/tasks/task-list';
import { authGuard } from './core/guards/auth.guard';

// export const routes: Routes = [
//   { path: 'login', component: LoginComponent },
//   { path: 'tasks', component: TaskListComponent, canActivate: [authGuard] },
//   { path: '', redirectTo: '/login', pathMatch: 'full' },
//   { path: '**', redirectTo: '/login' }
// ];
export const routes: Routes = [
  { 
    path: 'login', 
    loadComponent: () => import('./features/auth/login').then(m => m.LoginComponent) 
  },
  { 
    path: 'tasks', 
    loadComponent: () => import('./features/tasks/task-list').then(m => m.TaskListComponent),
    canActivate: [authGuard] 
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];