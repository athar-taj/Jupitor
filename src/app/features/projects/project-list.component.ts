import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { AvatarModule } from 'primeng/avatar';
import { ProjectService } from '../../core/services/project.service';
import { ProjectDialogComponent } from './project-dialog.component';
import { Project } from '../../core/models/project.model';

@Component({
    selector: 'app-project-list',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, TooltipModule, AvatarModule, ProjectDialogComponent],
    template: `
    <div class="card p-4 bg-white border-round shadow-1">
      <div class="flex justify-content-between align-items-center mb-4">
        <h1 class="text-2xl font-bold m-0 text-900">Projects</h1>
        <p-button label="Create Project" icon="pi pi-plus" (onClick)="showCreateDialog()"></p-button>
      </div>

      <p-table [value]="projectService.projects()" [tableStyle]="{ 'min-width': '50rem' }">
        <ng-template pTemplate="header">
          <tr>
            <th>Name</th>
            <th>Key</th>
            <th>Category</th>
            <th>Leader</th>
            <th style="width:100px">Actions</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-project>
          <tr>
            <td>
              <div class="flex align-items-center gap-2">
                <i class="pi pi-folder text-primary text-xl"></i>
                <span class="font-semibold">{{ project.name }}</span>
              </div>
            </td>
            <td><span class="text-600">{{ project.key }}</span></td>
            <td><span class="text-600">{{ project.category }}</span></td>
            <td>
              <p-avatar icon="pi pi-user" shape="circle" styleClass="w-2rem h-2rem"></p-avatar>
            </td>
            <td>
              <div class="flex gap-2">
                <button pButton icon="pi pi-pencil" class="p-button-text p-button-sm p-button-secondary" (click)="editProject(project)" pTooltip="Edit"></button>
                <button pButton icon="pi pi-trash" class="p-button-text p-button-sm p-button-danger" (click)="deleteProject(project)" pTooltip="Delete"></button>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>

      <app-project-dialog
        *ngIf="dialogVisible"
        [(visible)]="dialogVisible"
        [project]="selectedProject"
        (save)="onSaveProject($event)">
      </app-project-dialog>
    </div>
  `
})
export class ProjectListComponent {
    projectService = inject(ProjectService);

    dialogVisible = false;
    selectedProject: Project | null = null;

    showCreateDialog() {
        this.selectedProject = null;
        this.dialogVisible = true;
    }

    editProject(project: Project) {
        this.selectedProject = project;
        this.dialogVisible = true;
    }

    deleteProject(project: Project) {
        if (confirm(`Are you sure you want to delete ${project.name}?`)) {
            this.projectService.deleteProject(project.id);
        }
    }

    onSaveProject(formValue: any) {
        if (this.selectedProject) {
            this.projectService.updateProject(this.selectedProject.id, formValue);
        } else {
            this.projectService.createProject(formValue);
        }
    }
}
