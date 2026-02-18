import { Routes } from '@angular/router';

export const PAGES_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./pages-dashboard.component').then(m => m.PagesDashboardComponent)
    },
    {
        path: ':id',
        loadComponent: () => import('./page-editor.component').then(m => m.PageEditorComponent)
    }
];
