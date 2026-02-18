import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormService } from '../../core/services/form.service';
import { CustomForm, FormField, FieldType, FormStatus } from '../../core/models/form.model';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';
import { DividerModule } from 'primeng/divider';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
    selector: 'app-form-editor',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterLink,
        ButtonModule,
        InputTextModule,
        SelectModule,
        CheckboxModule,
        DividerModule,
        TagModule,
        TooltipModule,
        MenuModule,
        MenuModule,
        ToastModule
    ],
    template: `
    <div class="h-full flex flex-column bg-surface-ground overflow-hidden font-sans">
        <!-- Sticky Header -->
        <div class="px-4 py-2 bg-surface-card border-bottom-1 border-default flex justify-content-between align-items-center shadow-sm z-5">
            <div class="flex align-items-center gap-3">
                <a routerLink="/app/forms" class="p-button p-button-text p-button-secondary p-button-sm no-underline">
                    <i class="pi pi-arrow-left"></i>
                </a>
                <p-divider layout="vertical" styleClass="mx-1"></p-divider>
                
                <div class="flex flex-column">
                    <div class="flex align-items-center gap-2">
                        <span class="text-xs font-bold text-secondary uppercase tracking-wider">Form Editor</span>
                        <p-tag [value]="form()?.status" [severity]="getStatusSeverity(form()?.status || 'DRAFT')" styleClass="text-xs py-0"></p-tag>
                    </div>
                    <div class="flex align-items-center gap-2 mt-3">
                        <input type="text" pInputText [(ngModel)]="formName" 
                               class="text-xl font-bold border-none outline-none p-0 focus:bg-surface-ground border-round px-2 hover:bg-surface-ground bg-transparent text-default" 
                               (change)="saveChanges()" />
                        <p-select [options]="issueTypes" [(ngModel)]="issueType" 
                                 styleClass="border-none bg-surface-ground h-2rem text-xs font-bold uppercase py-0"
                                 (onChange)="saveChanges()"></p-select>
                    </div>
                </div>
            </div>

            <div class="flex align-items-center gap-2">
                <p-button label="Publish" size="small" (onClick)="publishForm()" *ngIf="form()?.status !== 'ACTIVE'"></p-button>
                <p-button icon="pi pi-cog" styleClass="p-button-text p-button-secondary p-button-sm" (onClick)="settingsMenu.toggle($event)"></p-button>
                <p-menu #settingsMenu [model]="formSettingsActions" [popup]="true" appendTo="body"></p-menu>
            </div>
        </div>

        <div class="flex flex-grow-1 overflow-hidden">
            <!-- Left Side Actions (Permissions) -->
            <div class="w-4rem bg-surface-card border-right-1 border-default flex flex-column align-items-center py-4 gap-4 shadow-sm">
                <button pButton icon="pi pi-users" class="p-button-rounded p-button-text p-button-secondary" pTooltip="Permissions" tooltipPosition="right"></button>
                <button pButton icon="pi pi-share-alt" class="p-button-rounded p-button-text p-button-secondary" pTooltip="Share" tooltipPosition="right"></button>
                <button pButton icon="pi pi-history" class="p-button-rounded p-button-text p-button-secondary" pTooltip="History" tooltipPosition="right"></button>
            </div>

            <!-- Main Editor Content -->
            <div class="flex-grow-1 overflow-y-auto p-4 md:p-6 lg:p-8 custom-scrollbar">
                <div class="mx-auto bg-surface-card border-round shadow-2 p-6" style="max-width: 850px; min-height: 80vh;">
                    
                    <div class="mb-5">
                        <h2 class="text-2xl font-bold text-default mb-2">Build Your Form</h2>
                        <p class="text-secondary">Customize the fields for this issue type. Drag and drop to reorder.</p>
                    </div>

                    <p-divider></p-divider>

                    <!-- Fields List -->
                    <div class="flex flex-column gap-4 mt-5">
                        <div *ngFor="let field of fields(); let i = index" 
                             class="p-4 border-1 border-default border-round bg-surface-ground hover:bg-surface-card transition-colors relative group-field">
                            
                            <div class="flex justify-content-between align-items-start mb-3">
                                <div class="flex align-items-center gap-2">
                                    <i class="pi pi-bars text-secondary cursor-move"></i>
                                    <p-tag [value]="field.type.toUpperCase()" styleClass="text-xs bg-surface-200 text-secondary"></p-tag>
                                    <span class="text-xs text-secondary font-mono">{{ field.id }}</span>
                                </div>
                                <div class="flex gap-2 opacity-0 group-field-hover:opacity-100 transition-opacity">
                                    <p-button icon="pi pi-trash" severity="danger" [text]="true" size="small" (onClick)="deleteField(i)"></p-button>
                                </div>
                            </div>

                            <div class="grid">
                                <div class="col-8">
                                    <label class="block text-sm font-bold text-secondary mb-2 uppercase tracking-wide">Field Label</label>
                                    <input type="text" pInputText [(ngModel)]="field.label" (change)="saveChanges()" class="w-full" />
                                </div>
                                <div class="col-4 flex align-items-end px-3">
                                    <div class="flex align-items-center gap-2 mb-2">
                                        <p-checkbox [(ngModel)]="field.required" [binary]="true" (onChange)="saveChanges()"></p-checkbox>
                                        <span class="text-sm font-medium text-secondary">Required</span>
                                    </div>
                                </div>
                            </div>

                            <div *ngIf="field.type === 'select'" class="mt-3">
                                 <label class="block text-sm font-bold text-secondary mb-2">Options (comma separated)</label>
                                 <input type="text" pInputText [value]="field.options?.join(', ')" 
                                        (change)="updateFieldOptions(i, $event)" class="w-full text-sm" />
                            </div>
                        </div>

                        <!-- Add Field Section -->
                        <div class="mt-6 border-top-1 border-default pt-5">
                            <h4 class="text-sm font-bold text-secondary uppercase mb-4 tracking-wider text-center">Add a new field</h4>
                            <div class="flex flex-wrap gap-2 justify-content-center">
                                <button *ngFor="let type of fieldTypes" 
                                        pButton [label]="type.label" [icon]="type.icon" 
                                        class="p-button-outlined p-button-secondary p-button-sm text-xs"
                                        (click)="addField(type.value)"></button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    `,
    styles: [`
        .group-field:hover { border-color: var(--primary-color) !important; }
        .group-field-hover:opacity-100 { opacity: 1 !important; }
        :host ::ng-deep .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        :host ::ng-deep .custom-scrollbar::-webkit-scrollbar-thumb { background: #dfe1e6; border-radius: 4px; }
    `]
})
export class FormEditorComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private formService = inject(FormService);
    private router = inject(Router);
    private messageService = inject(MessageService);

    form = signal<CustomForm | null>(null);
    formName = '';
    issueType: any = 'Task';
    fields = signal<FormField[]>([]);

    issueTypes = ['Epic', 'Story', 'Task', 'Bug', 'Subtask'];
    fieldTypes = [
        { label: 'Text', value: 'text', icon: 'pi pi-align-left' },
        { label: 'Number', value: 'number', icon: 'pi pi-hashtag' },
        { label: 'Date', value: 'date', icon: 'pi pi-calendar' },
        { label: 'Select', value: 'select', icon: 'pi pi-chevron-down' },
        { label: 'Assignee', value: 'user', icon: 'pi pi-user' },
        { label: 'Team', value: 'team', icon: 'pi pi-users' },
        { label: 'Labels', value: 'labels', icon: 'pi pi-tag' },
        { label: 'Parent', value: 'parent', icon: 'pi pi-link' }
    ];

    formSettingsActions: MenuItem[] = [
        { label: 'Form Feedback', icon: 'pi pi-comment' },
        { separator: true },
        { label: 'Deactivate Form', icon: 'pi pi-pause', command: () => this.deactivate() },
        { label: 'Delete Form', icon: 'pi pi-trash', styleClass: 'text-red-500', command: () => this.delete() }
    ];

    ngOnInit() {
        this.route.params.subscribe(params => {
            const f = this.formService.getFormById(params['id']);
            if (f) {
                this.form.set(f);
                this.formName = f.name;
                this.issueType = f.issueType;
                this.fields.set([...f.fields]);
            } else {
                this.router.navigate(['/app/forms']);
            }
        });
    }

    addField(type: string) {
        const id = 'f_' + Math.random().toString(36).substr(2, 5);
        const newField: FormField = {
            id,
            label: 'New ' + type.charAt(0).toUpperCase() + type.slice(1) + ' Field',
            type: type as FieldType,
            required: false
        };
        if (type === 'select') newField.options = ['Option 1', 'Option 2'];

        this.fields.update(f => [...f, newField]);
        this.saveChanges();
    }

    deleteField(index: number) {
        this.fields.update(f => f.filter((_, i) => i !== index));
        this.saveChanges();
    }

    updateFieldOptions(index: number, event: any) {
        const value = event.target.value;
        const options = value.split(',').map((o: string) => o.trim());
        this.fields.update(f => {
            const next = [...f];
            next[index].options = options;
            return next;
        });
        this.saveChanges();
    }

    saveChanges() {
        if (!this.form()) return;
        this.formService.updateForm(this.form()!.id, {
            name: this.formName,
            issueType: this.issueType,
            fields: this.fields()
        });
        this.messageService.add({ severity: 'info', summary: 'Draft Saved', detail: 'Changes are saved as draft', life: 1000 });
    }

    publishForm() {
        if (!this.form()) return;
        this.formService.updateForm(this.form()!.id, { status: 'ACTIVE' });
        this.form.update(f => f ? { ...f, status: 'ACTIVE' } : null);
        this.messageService.add({ severity: 'success', summary: 'Form Published', detail: 'This form is now live for everyone' });
    }

    deactivate() {
        if (!this.form()) return;
        this.formService.updateForm(this.form()!.id, { status: 'DEACTIVATED' });
        this.form.update(f => f ? { ...f, status: 'DEACTIVATED' } : null);
        this.messageService.add({ severity: 'warn', summary: 'Form Deactivated', detail: 'This form is no longer available' });
    }

    delete() {
        if (confirm('Delete this form?')) {
            this.formService.deleteForm(this.form()!.id);
            this.router.navigate(['/app/forms']);
        }
    }

    getStatusSeverity(status: string): any {
        switch (status) {
            case 'ACTIVE': return 'success';
            case 'DRAFT': return 'warn';
            case 'DEACTIVATED': return 'danger';
            default: return 'info';
        }
    }
}
