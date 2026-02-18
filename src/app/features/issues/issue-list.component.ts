import { Component, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { AvatarModule } from 'primeng/avatar';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';
import { IssueService } from '../../core/services/issue.service';
import { ProjectService } from '../../core/services/project.service';
import { IssueDialogComponent } from './issue-dialog.component';
import { Issue, IssueStatus } from '../../core/models/issue.model';

@Component({
  selector: 'app-issue-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    TagModule,
    IconFieldModule,
    InputIconModule,
    TooltipModule,
    AvatarModule,
    CheckboxModule,
    InputTextModule,
    MenuModule,
    IssueDialogComponent
  ],
  template: `
    <div class="flex flex-column h-full border-round-3xl">
      <!-- Filter Bar -->
      <div class="flex flex-column md:flex-row justify-content-between align-items-start md:align-items-center p-3 bg-surface-card border-bottom-1 border-default gap-3">
        <div class="flex flex-column sm:flex-row align-items-start sm:align-items-center gap-3 w-full md:w-auto">
             <p-iconfield iconPosition="left" class="w-full sm:w-auto">
              <p-inputicon styleClass="pi pi-search" />
                <input pInputText type="text" 
                       [ngModel]="searchQuery()" 
                       (ngModelChange)="searchQuery.set($event)"
                       placeholder= "Search list" 
                       class="p-inputtext-sm w-full sm:w-20rem border-round-3xl" />
            </p-iconfield>
            <div class="flex gap-2">
                <button pButton label="Filter" icon="pi pi-filter" class="p-button-text p-button-secondary p-button-sm"></button>
                <button pButton 
                        [label]="grouping() ? 'Ungroup' : 'Group by Status'" 
                        icon="pi pi-align-justify" 
                        [class.p-button-info]="grouping()"
                        class="p-button-text p-button-sm"
                        (click)="grouping.set(!grouping())"></button>
            </div>
        </div>
        <div class="flex gap-2 w-full md:w-auto justify-content-between md:justify-content-end">
             <p-button label="Create" icon="pi pi-plus" size="small" styleClass="w-full sm:w-auto" (onClick)="showCreateDialog()"></p-button>
             <div class="flex gap-2">
                 <button pButton icon="pi pi-share-alt" class="p-button-text p-button-secondary p-button-sm"></button>
                 <button pButton icon="pi pi-ellipsis-h" class="p-button-text p-button-secondary p-button-sm"></button>
             </div>
        </div>
      </div>

      <!-- Content -->
      <div class="flex-grow-1 overflow-auto bg-surface-card p-3">
         <p-table 
            [value]="filteredIssues()" 
            [selection]="selectedIssues" 
            [(selection)]="selectedIssues"
            dataKey="id"
            [tableStyle]="{ 'min-width': '60rem' }" 
            [rowHover]="true"
            [groupRowsBy]="grouping() ? 'status' : null"
            rowGroupMode="subheader"
            styleClass="p-datatable-sm">
            
            <ng-template pTemplate="header">
              <tr>
                <th style="width: 3rem">
             <p-tableHeaderCheckbox></p-tableHeaderCheckbox>
                </th>
                <th style="width: 3rem">Type</th>
                <th style="width: 8rem">Key</th>
                <th>Summary</th>
                <th style="width: 10rem">Status</th>
                <th style="width: 10rem">Assignee</th>
                <th style="width: 10rem">Due date</th>
                <th style="width: 8rem">Priority</th>
                <th style="width: 3rem">
                    <button pButton icon="pi pi-cog" class="p-button-text p-button-sm p-button-secondary" (click)="headerMenu.toggle($event)"></button>
                    <p-menu #headerMenu [model]="headerMenuItems" [popup]="true" appendTo="body"></p-menu>
                </th>
              </tr>
            </ng-template>

            <ng-template pTemplate="groupheader" let-issue>
                <tr pRowGroupHeader>
                    <td colspan="9" class="bg-surface-ground">
                        <span class="font-bold text-xs uppercase text-secondary ml-2">{{ issue.status }}</span>
                    </td>
                </tr>
            </ng-template>

            <ng-template pTemplate="body" let-issue>
              <tr class="h-3rem text-sm text-default hover:bg-surface-100 dark:hover:bg-gray-800 transition-colors transition-duration-150">
                <td>
                    <p-tableCheckbox [value]="issue"></p-tableCheckbox>
                </td>
                <td class="text-center">
                    <i class="pi" [ngClass]="getIconClass(issue.type)" pTooltip="{{issue.type}}" tooltipPosition="top"></i>
                </td>
                <td>
                    <div class="flex align-items-center gap-2">
                        <a (click)="editIssue(issue)" class="text-blue-600 no-underline hover:underline cursor-pointer font-medium">{{ getKey(issue) }}</a>
                        <i *ngIf="issue.links && issue.links.length > 0" class="pi pi-link text-xs text-secondary" pTooltip="Has links"></i>
                    </div>
                </td>
                <td>
                   <div class="flex flex-column gap-1">
                       <span class="font-medium text-default cursor-pointer hover:text-primary transition-colors transition-duration-150" (click)="editIssue(issue)">
                            {{ issue.title }}
                       </span>
                       <div *ngIf="(issue.labels && issue.labels.length > 0) || issue.epicId" class="flex flex-wrap gap-1">
                             <span 
                                 *ngIf="issue.epicId"
                                 [style.backgroundColor]="getEpic(issue.epicId)?.color" 
                                 class="text-xs px-2 py-0 border-round text-white font-bold opacity-80 uppercase"
                                 style="font-size: 0.65rem;">
                                 {{ getEpic(issue.epicId)?.title }}
                             </span>
                             <p-tag *ngFor="let label of issue.labels" 
                                    [value]="label" 
                                    styleClass="text-xs py-0 px-1 font-normal bg-surface-50 dark:bg-gray-700 text-secondary border-1 border-default"
                                    [style]="{fontSize: '10px'}">
                                 <ng-template pTemplate="icon">
                                     <i class="pi pi-tag text-xs mr-1" style="font-size: 8px;"></i>
                                 </ng-template>
                             </p-tag>
                        </div>
                    </div>
                </td>
                <td>
                    <span 
                        class="px-2 py-1 border-round text-xs font-bold uppercase inline-block"
                        [ngClass]="getStatusBadgeClass(issue.status)">
                        {{ issue.status }}
                    </span>
                </td>
                <td>
                    <p-avatar [label]="issueService.getUserInitials(issue.assigneeId)" shape="circle" styleClass="w-1.5rem h-1.5rem text-xs bg-primary text-white"></p-avatar>
                </td>
                <td>
                    <div *ngIf="issue.dueDate" 
                         [ngClass]="isOverdue(issue.dueDate) ? 'text-red-500 bg-red-50' : 'text-secondary bg-surface-ground'"
                         class="flex align-items-center gap-2 px-2 py-1 border-round inline-flex">
                        <i [ngClass]="isOverdue(issue.dueDate) ? 'pi pi-exclamation-circle' : 'pi pi-calendar'" class="text-xs"></i>
                        <span class="text-xs font-semibold">{{ issue.dueDate | date: 'd MMM y' }}</span>
                    </div>
                </td>
                <td>
                    <div class="flex align-items-center gap-2">
                        <i class="pi" [ngClass]="getPriorityIcon(issue.priority)"></i>
                        <span>{{ issue.priority }}</span>
                    </div>
                </td>
                <td>
                    <button pButton icon="pi pi-ellipsis-h" class="p-button-text p-button-sm p-button-secondary w-2rem h-2rem" (click)="selectedIssue = issue; rowMenu.toggle($event)"></button>
                    <p-menu #rowMenu [model]="rowMenuItems" [popup]="true" appendTo="body"></p-menu>
                </td>
              </tr>
            </ng-template>

            <ng-template pTemplate="footer">
                <tr>
                    <td colspan="9" class="p-2 cursor-pointer hover:bg-surface-100 dark:hover:bg-gray-800 transition-colors" (click)="showCreateDialog()">
                         <div class="flex align-items-center gap-2 text-secondary pl-2">
                              <i class="pi pi-plus"></i>
                              <span class="font-medium">Create</span>
                         </div>
                    </td>
                </tr>
            </ng-template>
         </p-table>
      </div>

      <app-issue-dialog 
        *ngIf="dialogVisible"
        [(visible)]="dialogVisible"
        [issue]="selectedIssue"
        (save)="onSaveIssue($event)">
      </app-issue-dialog>
    </div>
  `
})
export class IssueListComponent {
  issueService = inject(IssueService);
  projectService = inject(ProjectService);

  dialogVisible = false;
  selectedIssue: Issue | null = null;
  selectedIssues: Issue[] = [];

  searchQuery = signal('');
  grouping = signal(false);

  rowMenuItems: MenuItem[] = [
    { label: 'Edit', icon: 'pi pi-pencil', command: () => this.editIssue(this.selectedIssue!) },
    { label: 'Copy Link', icon: 'pi pi-link' },
    { separator: true },
    { label: 'Delete', icon: 'pi pi-trash', styleClass: 'text-red-500', command: () => this.deleteIssue(this.selectedIssue!) }
  ];

  headerMenuItems: MenuItem[] = [
    { label: 'Bulk Edit', icon: 'pi pi-pencil' },
    { label: 'Bulk Delete', icon: 'pi pi-trash', styleClass: 'text-red-500', command: () => this.bulkDelete() },
    { separator: true },
    { label: 'Export to CSV', icon: 'pi pi-file-excel' }
  ];

  filteredIssues = computed(() => {
    const query = this.searchQuery().toLowerCase();
    const isGrouped = this.grouping();
    const currentProjectId = this.projectService.currentProjectId();
    let issues = this.issueService.issues().filter(i => i.projectId === currentProjectId);

    if (query) {
      issues = issues.filter(i =>
        i.title.toLowerCase().includes(query) ||
        i.id.toLowerCase().includes(query) ||
        i.description?.toLowerCase().includes(query)
      );
    }

    if (isGrouped) {
      // Sort by status for row grouping
      return [...issues].sort((a, b) => a.status.localeCompare(b.status));
    }

    return issues;
  });

  showCreateDialog() {
    this.selectedIssue = null;
    this.dialogVisible = true;
  }

  editIssue(issue: Issue) {
    this.selectedIssue = issue;
    this.dialogVisible = true;
  }

  deleteIssue(issue: Issue) {
    if (confirm(`Delete ${issue.id}?`)) {
      this.issueService.deleteIssue(issue.id);
    }
  }

  bulkDelete() {
    if (this.selectedIssues.length > 0 && confirm(`Delete ${this.selectedIssues.length} issues ? `)) {
      const ids = this.selectedIssues.map(i => i.id);
      this.issueService.bulkDelete(ids);
      this.selectedIssues = [];
    }
  }

  isOverdue(date: Date): boolean {
    return new Date(date) < new Date();
  }

  onSaveIssue(formValue: any) {
    if (this.selectedIssue) {
      this.issueService.updateIssue(this.selectedIssue.id, formValue);
    } else {
      this.issueService.createIssue(formValue);
    }
  }

  getKey(issue: Issue): string {
    return issue.id;
  }

  getEpic(epicId?: string) {
    return this.issueService.epics().find(e => e.id === epicId);
  }

  getIconClass(type: string): string {
    switch (type) {
      case 'Task': return 'pi-check-square text-blue-500';
      case 'Story': return 'pi-bookmark text-green-500';
      case 'Bug': return 'pi-info-circle text-red-500';
      case 'Subtask': return 'pi-check-square text-blue-400';
      default: return 'pi-tag text-gray-500';
    }
  }

  getPriorityIcon(priority: string): string {
    switch (priority) {
      case 'High': return 'pi-arrow-up text-red-500 font-bold';
      case 'Medium': return 'pi-align-justify text-orange-500';
      case 'Low': return 'pi-arrow-down text-blue-500';
      case 'Lowest': return 'pi-angle-double-down text-blue-300';
      case 'Highest': return 'pi-angle-double-up text-red-700';
      default: return 'pi-minus text-gray-500';
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'Done': return 'status-badge status-done';
      case 'In Progress': return 'status-badge status-inprogress';
      case 'To Do': return 'status-badge status-todo';
      default: return 'status-badge status-todo';
    }
  }
}
