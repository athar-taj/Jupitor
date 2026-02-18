import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormService } from '../../core/services/form.service';
import { CustomForm, FormStatus } from '../../core/models/form.model';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { SelectModule } from 'primeng/select';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';
import { FormsModule } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
    selector: 'app-form-list',
    standalone: true,
    imports: [
        CommonModule,
        ButtonModule,
        CardModule,
        TagModule,
        TagModule,
        InputTextModule,
        IconFieldModule,
        InputIconModule,
        SelectModule,
        SelectModule,
        MenuModule,
        FormsModule,
        ToastModule
    ],
    template: `
    <div class="h-full flex flex-column p-4 overflow-y-auto bg-surface-ground">
        <!-- Header -->
        <!-- Header -->
        <div class="flex flex-column sm:flex-row justify-content-between align-items-start sm:align-items-center mb-5 gap-3">
            <div>
                <h1 class="text-2xl font-bold m-0 text-default">Forms</h1>
                <p class="text-secondary m-0">Manage issue creation forms and templates</p>
            </div>
            <div class="flex flex-column sm:flex-row gap-2 w-full sm:w-auto">
                <p-iconfield iconPosition="left" class="w-full sm:w-auto">
                    <p-inputicon styleClass="pi pi-search" />
                    <input type="text" pInputText [(ngModel)]="searchQuery" placeholder="Search forms..." class="p-inputtext-sm w-full sm:w-15rem" />
                </p-iconfield>
                <p-button label="Create Form" icon="pi pi-plus" size="small" (onClick)="createNewForm()" styleClass="w-full sm:w-auto"></p-button>
            </div>
        </div>

        <!-- Filters -->
        <div class="flex gap-3 mb-4">
             <p-select [options]="issueTypes" [(ngModel)]="typeFilter" placeholder="Filter by Type" 
                       styleClass="p-inputtext-sm w-12rem border-none bg-surface-card placeholder-opacity-100" 
                       (onChange)="onFilterChange()"></p-select>

             <div class="flex bg-surface-card p-1 border-round gap-1">
                <button *ngFor="let tab of statusTabs" 
                    [class]="'p-button p-button-text p-button-sm border-round px-3 py-1 text-xs ' + (activeStatusTab === tab ? 'bg-primary text-white font-bold' : 'text-secondary font-medium hover:bg-surface-200')"
                    (click)="activeStatusTab = tab; onFilterChange()">
                    {{ tab }}
                </button>
             </div>
        </div>

        <!-- Forms Grid -->
        <div class="grid">
            <div *ngFor="let form of filteredForms()" class="col-12 md:col-6 lg:col-4 p-3 font-sans">
                <div class="bg-surface-card p-4 border-round shadow-1 hover:shadow-2 transition-all transition-duration-200 cursor-pointer border-1 border-transparent hover:border-primary-500 relative group"
                     (click)="editForm(form.id)">
                    
                    <!-- Form Status & Type -->
                    <div class="flex justify-content-between align-items-start mb-3">
                        <div class="flex gap-2">
                             <p-tag [value]="form.issueType" styleClass="text-xs font-bold bg-blue-50 text-blue-700"></p-tag>
                             <p-tag [value]="form.status" [severity]="getStatusSeverity(form.status)" styleClass="text-xs"></p-tag>
                        </div>
                        <div (click)="$event.stopPropagation()">
                            <p-button icon="pi pi-ellipsis-h" [text]="true" severity="secondary" styleClass="w-2rem h-2rem p-0" (onClick)="menu.toggle($event)"></p-button>
                            <p-menu #menu [model]="getFormActions(form)" [popup]="true" appendTo="body"></p-menu>
                        </div>
                    </div>

                    <!-- Form Details -->
                    <h3 class="text-xl font-bold text-default mb-2">{{ form.name }}</h3>
                    <p class="text-secondary text-sm line-height-3 mb-4" style="height: 3rem; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">
                        {{ form.description || 'No description provided.' }}
                    </p>

                    <div class="flex justify-content-between align-items-center mt-3 pt-3 border-top-1 border-default">
                        <div class="flex align-items-center gap-2">
                            <i class="pi pi-th-large text-secondary text-sm"></i>
                            <span class="text-secondary text-sm font-medium">{{ form.fields.length }} Fields</span>
                        </div>
                        <div class="text-secondary text-xs italic">
                            Updated {{ form.updatedAt | date:'MMM d' }}
                        </div>
                    </div>

                    <!-- Hover Actions Overlay (Optional visually) -->
                    <div class="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <i class="pi pi-pencil text-primary"></i>
                    </div>
                </div>
            </div>

            <!-- Empty State -->
            <div *ngIf="filteredForms().length === 0" class="col-12 text-center py-8">
                <i class="pi pi-list text-4xl text-secondary mb-3"></i>
                <h3 class="text-default font-bold mb-2">No forms found</h3>
                <p class="text-secondary">Try adjusting your search or filters</p>
            </div>
        </div>
    </div>
    `,
    styles: [`
        :host ::ng-deep .p-tag {
            border-radius: 4px;
        }
    `]
})
export class FormListComponent {
    private formService = inject(FormService);
    private router = inject(Router);
    private messageService = inject(MessageService);

    searchQuery = '';

    // Filters
    activeStatusTab: 'All' | 'Active' | 'Draft' | 'Deactivated' = 'All';
    statusTabs: ('All' | 'Active' | 'Draft' | 'Deactivated')[] = ['All', 'Active', 'Draft', 'Deactivated'];

    typeFilter: string | null = null;
    issueTypes = [
        { label: 'All Types', value: null },
        { label: 'Epic', value: 'Epic' },
        { label: 'Story', value: 'Story' },
        { label: 'Task', value: 'Task' },
        { label: 'Bug', value: 'Bug' },
        { label: 'Subtask', value: 'Subtask' }
    ];

    filteredForms = computed(() => {
        let forms = this.formService.forms();

        // 1. Status Filter
        if (this.activeStatusTab !== 'All') {
            forms = forms.filter(f => f.status.toUpperCase() === this.activeStatusTab.toUpperCase());
        }

        // 2. Type Filter
        if (this.typeFilter) {
            forms = forms.filter(f => f.issueType === this.typeFilter);
        }

        // 3. Search Query
        if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            forms = forms.filter(f =>
                f.name.toLowerCase().includes(query) ||
                f.issueType.toLowerCase().includes(query)
            );
        }

        return forms;
    });

    onFilterChange() {
        // Trigger computed update if needed, mostly automatic with Signals
    }

    getStatusSeverity(status: FormStatus): 'success' | 'warn' | 'danger' | 'info' {
        switch (status) {
            case 'ACTIVE': return 'success';
            case 'DRAFT': return 'warn';
            case 'DEACTIVATED': return 'danger';
            default: return 'info';
        }
    }

    getFormActions(form: CustomForm): MenuItem[] {
        return [
            { label: 'Edit Form', icon: 'pi pi-pencil', command: () => this.editForm(form.id) },
            {
                label: 'Duplicate',
                icon: 'pi pi-copy',
                command: () => {
                    this.formService.duplicateForm(form.id);
                    this.messageService.add({ severity: 'success', summary: 'Duplicated', detail: `Form "${form.name}" copied.` });
                }
            },
            { separator: true },
            {
                label: form.status === 'DEACTIVATED' ? 'Activate' : 'Deactivate',
                icon: form.status === 'DEACTIVATED' ? 'pi pi-play' : 'pi pi-pause',
                command: () => this.toggleStatus(form)
            },
            { label: 'Delete', icon: 'pi pi-trash', styleClass: 'text-red-500', command: () => this.deleteForm(form.id) }
        ];
    }

    createNewForm() {
        const newForm = this.formService.createForm({
            name: 'New Custom Form',
            description: 'Custom form for issue creation'
        });
        this.router.navigate(['/app/forms', newForm.id]);
    }

    editForm(id: string) {
        this.router.navigate(['/app/forms', id]);
    }

    toggleStatus(form: CustomForm) {
        const newStatus: FormStatus = form.status === 'DEACTIVATED' ? 'ACTIVE' : 'DEACTIVATED';
        this.formService.updateForm(form.id, { status: newStatus });

        const detail = newStatus === 'ACTIVE'
            ? `Form "${form.name}" is now active.`
            : `Form "${form.name}" has been deactivated.`;

        this.messageService.add({
            severity: newStatus === 'ACTIVE' ? 'success' : 'warn',
            summary: newStatus === 'ACTIVE' ? 'Activated' : 'Deactivated',
            detail
        });
    }

    deleteForm(id: string) {
        if (confirm('Are you sure you want to delete this form?')) {
            this.formService.deleteForm(id);
            this.messageService.add({ severity: 'error', summary: 'Deleted', detail: 'Form has been removed.' });
        }
    }
}

