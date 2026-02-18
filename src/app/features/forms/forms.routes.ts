import { Routes } from '@angular/router';

export const FORMS_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./form-list.component').then(m => m.FormListComponent)
    },
    {
        path: ':id',
        loadComponent: () => import('./form-editor.component').then(m => m.FormEditorComponent)
    }
];
