import { Component, EventEmitter, Output, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { PageType, PageVisibility } from '../../core/models/page.model';

@Component({
    selector: 'app-page-create-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        DialogModule,
        ButtonModule,
        InputTextModule,
        SelectModule
    ],
    template: `
    <p-dialog 
      header="Create New Page" 
      [(visible)]="visible" 
      [modal]="true" 
      [style]="{width: '450px'}" 
      (onHide)="onCancel()"
      [draggable]="false"
      [resizable]="false">
      
      <form [formGroup]="pageForm" class="flex flex-column gap-3 mt-2">
        <div class="flex flex-column gap-2">
          <label for="name" class="font-bold text-sm">Page Title</label>
          <input pInputText id="name" formControlName="name" placeholder="e.g. Design Specs" autofocus />
        </div>

        <div class="flex flex-column gap-2">
          <label for="type" class="font-bold text-sm">Page Type</label>
          <p-select [options]="pageTypes" id="type" formControlName="type" placeholder="Select type" appendTo="body"></p-select>
        </div>

        <div class="flex flex-column gap-2">
          <label for="visibility" class="font-bold text-sm">Visibility</label>
          <p-select [options]="visibilities" id="visibility" formControlName="visibility" placeholder="Select visibility" appendTo="body"></p-select>
        </div>

        <div class="flex flex-column gap-2">
          <label for="description" class="font-bold text-sm">Description (Optional)</label>
          <input pInputText id="description" formControlName="description" placeholder="Briefly describe the page content" />
        </div>
      </form>

      <ng-template pTemplate="footer">
        <p-button label="Cancel" icon="pi pi-times" styleClass="p-button-text" (onClick)="onCancel()"></p-button>
        <p-button label="Create Page" icon="pi pi-check" [disabled]="pageForm.invalid" (onClick)="onCreate()"></p-button>
      </ng-template>
    </p-dialog>
  `
})
export class PageCreateDialogComponent {
    @Input() visible = false;
    @Output() visibleChange = new EventEmitter<boolean>();
    @Output() created = new EventEmitter<any>();
    @Output() cancelled = new EventEmitter<void>();

    pageForm: FormGroup;

    pageTypes = [
        { label: 'Global Page', value: 'GLOBAL_PAGE' },
        { label: 'Project Page', value: 'PROJECT_PAGE' },
        { label: 'Issue Page', value: 'ISSUE_PAGE' }
    ];

    visibilities = [
        { label: 'Private', value: 'PRIVATE' },
        { label: 'Project', value: 'PROJECT' },
        { label: 'Organization', value: 'ORGANIZATION' }
    ];

    constructor(private fb: FormBuilder) {
        this.pageForm = this.fb.group({
            name: ['', Validators.required],
            type: ['PROJECT_PAGE', Validators.required],
            visibility: ['PROJECT', Validators.required],
            description: ['']
        });
    }

    onCancel() {
        this.visible = false;
        this.visibleChange.emit(false);
        this.cancelled.emit();
    }

    onCreate() {
        if (this.pageForm.valid) {
            this.created.emit(this.pageForm.value);
            this.visible = false;
            this.visibleChange.emit(false);
        }
    }
}
