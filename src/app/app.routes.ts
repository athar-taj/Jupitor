import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
export const routes: Routes = [
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'app',
        loadComponent: () => import('./features/layout/main-layout.component').then(m => m.MainLayoutComponent),
        canActivate: [authGuard],
        children: [
            {
                path: 'inbox',
                loadComponent: () => import('./features/inbox/inbox.component').then(m => m.InboxComponent)
            },
            {
                path: 'dashboard',
                loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
            },
            {
                path: 'backlog',
                loadComponent: () => import('./features/backlog/backlog.component').then(m => m.BacklogComponent)
            },
            {
                path: 'board',
                loadComponent: () => import('./features/board/board.component').then(m => m.BoardComponent)
            },
            {
                path: 'timeline',
                loadComponent: () => import('./features/timeline/timeline.component').then(m => m.TimelineComponent)
            },
            {
                path: 'code',
                loadComponent: () => import('./features/code/code.component').then(m => m.CodeComponent)
            },
            {
                path: 'projects',
                loadComponent: () => import('./features/projects/project-list.component').then(m => m.ProjectListComponent)
            },
            {
                path: 'issues',
                loadComponent: () => import('./features/issues/issue-list.component').then(m => m.IssueListComponent)
            },
            {
                path: 'pages',
                loadChildren: () => import('./features/pages/pages.routes').then(m => m.PAGES_ROUTES)
            },
            {
                path: 'settings',
                loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent)
            },
            {
                path: 'forms',
                loadChildren: () => import('./features/forms/forms.routes').then(m => m.FORMS_ROUTES)
            },
            {
                path: 'notifications',
                loadComponent: () => import('./features/notifications/notifications-page/notifications-page').then(m => m.NotificationsPageComponent)
            },
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            }
        ]
    },
    {
        path: '',
        redirectTo: 'app',
        pathMatch: 'full'
    }
];
