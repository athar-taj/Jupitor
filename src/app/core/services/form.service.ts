import { Injectable, signal } from '@angular/core';
import { CustomForm, FormField } from '../models/form.model';

@Injectable({
    providedIn: 'root'
})
export class FormService {
    private initialForms: CustomForm[] = [
        {
            id: 'FORM-1',
            name: 'Standard Epic Form',
            description: 'The base form for creating epics with roadmap dates.',
            issueType: 'Epic',
            status: 'ACTIVE',
            fields: [
                { id: 'f1', label: 'Summary', type: 'text', required: true, placeholder: 'What needs to be done?' },
                { id: 'f2', label: 'Description', type: 'text', required: false, placeholder: 'Detailed description...' },
                { id: 'f3', label: 'Start Date', type: 'date', required: true },
                { id: 'f4', label: 'Due Date', type: 'date', required: true },
                { id: 'f5', label: 'Assignee', type: 'user', required: false },
                { id: 'f6', label: 'Labels', type: 'labels', required: false }
            ],
            createdBy: 'USER-1',
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: 'FORM-2',
            name: 'Bug Reporting Template',
            description: 'Standardized bug report form for engineering.',
            issueType: 'Bug',
            status: 'ACTIVE',
            fields: [
                { id: 'b1', label: 'Bug Title', type: 'text', required: true },
                { id: 'b2', label: 'Steps to Reproduce', type: 'text', required: true },
                { id: 'b3', label: 'Severity', type: 'select', required: true, options: ['Low', 'Medium', 'High', 'Critical'] },
                { id: 'b4', label: 'Team', type: 'team', required: true }
            ],
            createdBy: 'USER-1',
            createdAt: new Date(),
            updatedAt: new Date()
        }
    ];

    forms = signal<CustomForm[]>(this.initialForms);

    getFormById(id: string) {
        return this.forms().find(f => f.id === id);
    }

    createForm(formData: Partial<CustomForm>) {
        const id = 'FORM-' + Math.random().toString(36).substr(2, 9).toUpperCase();
        const newForm: CustomForm = {
            id,
            name: formData.name || 'Untitled Form',
            description: formData.description,
            issueType: formData.issueType || 'Task',
            status: 'DRAFT',
            fields: formData.fields || [],
            createdBy: 'USER-1',
            createdAt: new Date(),
            updatedAt: new Date(),
            ...formData
        };
        this.forms.update(f => [...f, newForm]);
        return newForm;
    }

    updateForm(id: string, updates: Partial<CustomForm>) {
        this.forms.update(forms => forms.map(f => f.id === id ? { ...f, ...updates, updatedAt: new Date() } : f));
    }

    deleteForm(id: string) {
        this.forms.update(forms => forms.filter(f => f.id !== id));
    }

    duplicateForm(id: string) {
        const source = this.getFormById(id);
        if (source) {
            return this.createForm({
                ...source,
                name: `${source.name} (Copy)`,
                status: 'DRAFT'
            });
        }
        return null;
    }
}
