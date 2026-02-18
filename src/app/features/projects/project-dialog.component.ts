import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { Project } from '../../core/models/project.model';

@Component({
  selector: 'app-project-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    TextareaModule,
    SelectModule
  ],
  template: `
    <p-dialog 
      [(visible)]="visible" 
      [header]="editMode ? 'Edit Project' : 'Create Project'" 
      [modal]="true" 
      [style]="{width: '500px'}"
      (onHide)="onHide()">
      
      <form [formGroup]="projectForm" class="flex flex-column gap-3 mt-3">
        <div class="field">
          <label for="name" class="font-semibold block mb-2">Project Name</label>
          <input pInputText id="name" formControlName="name" class="w-full" />
        </div>

        <div class="field">
          <label for="key" class="font-semibold block mb-2">Key</label>
          <input pInputText id="key" formControlName="key" class="w-full uppercase" />
          <small class="text-500">Unique key for the project (e.g. JIRA)</small>
        </div>

        <div class="field">
          <label for="category" class="font-semibold block mb-2">Category</label>
          <p-select 
            [options]="categories" 
            formControlName="category" 
            placeholder="Select a Category" 
            styleClass="w-full">
          </p-select>
        </div>

        <div class="field">
          <label for="description" class="font-semibold block mb-2">Description</label>
          <textarea pTextarea id="description" formControlName="description" rows="3" class="w-full"></textarea>
        </div>
      </form>

      <ng-template pTemplate="footer">
        <p-button label="Cancel" icon="pi pi-times" (onClick)="onCancel()" styleClass="p-button-text"></p-button>
        <p-button label="Save" icon="pi pi-check" (onClick)="onSave()" [disabled]="projectForm.invalid"></p-button>
      </ng-template>
    </p-dialog>
  `
})
export class ProjectDialogComponent implements OnInit {
  @Input() visible = false;
  @Input() project: Project | null = null;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() save = new EventEmitter<any>();

  projectForm: FormGroup;
  editMode = false;

  categories = [
    { label: 'Software', value: 'Software' },
    { label: 'Business', value: 'Business' },
    { label: 'Marketing', value: 'Marketing' }
  ];

  constructor(private fb: FormBuilder) {
    this.projectForm = this.fb.group({
      name: ['', Validators.required],
      key: ['', [Validators.required, Validators.maxLength(5)]],
      category: ['Software', Validators.required],
      description: ['']
    });
  }

  ngOnInit() {
    if (this.project) {
      this.editMode = true;
      this.projectForm.patchValue(this.project);
    }
  }

  onHide() {
    this.visibleChange.emit(false);
  }

  onCancel() {
    this.visible = false;
    this.visibleChange.emit(false);
  }

  onSave() {
    if (this.projectForm.valid) {
      this.save.emit(this.projectForm.value);
      this.visible = false;
      this.visibleChange.emit(false);
    }
  }
}
