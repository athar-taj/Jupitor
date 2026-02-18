import { Component, inject, computed, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  DragDropModule,
  CdkDragDrop,
  moveItemInArray
} from '@angular/cdk/drag-drop';

import { IssueService } from '../../core/services/issue.service';
import { BoardService } from '../../core/services/board.service';
import { ProjectService } from '../../core/services/project.service';
import { Issue, IssueStatus } from '../../core/models/issue.model';
import { WorkflowService } from '../../core/services/workflow.service';

import { AvatarModule } from 'primeng/avatar';
import { TagModule } from 'primeng/tag';
import { AvatarGroupModule } from 'primeng/avatargroup';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TooltipModule } from 'primeng/tooltip';
import { CheckboxModule } from 'primeng/checkbox';
import { IssueDialogComponent } from '../issues/issue-dialog.component';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { WorkflowConfigComponent } from './workflow-config.component';

@Component({
  selector: 'app-board',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    DragDropModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    FormsModule,
    AvatarModule,
    AvatarGroupModule,
    TagModule,
    IssueDialogComponent,
    TooltipModule,
    CheckboxModule,
    ToastModule,
    WorkflowConfigComponent
  ],
  providers: [MessageService],
  template: `
    <div class="h-full flex flex-column overflow-hidden">
      <p-toast></p-toast>
      <app-workflow-config #workflowConfig></app-workflow-config>

      <!-- Board Header -->
      <div class="flex flex-column md:flex-row justify-content-between align-items-start md:align-items-center mb-4 px-2 gap-3">
        <div class="flex flex-column sm:flex-row align-items-start sm:align-items-center gap-2 md:gap-4 w-full md:w-auto">
            <h1 class="text-xl md:text-2xl font-bold m-0 text-default flex align-items-center gap-3">
            {{ board().title || 'Board' }}
            </h1>
            
            <div class="flex align-items-center gap-2 bg-surface-card border-1 border-default border-round px-2 py-2 shadow-sm w-full sm:w-auto">
                <span class="text-xs font-bold text-secondary uppercase white-space-nowrap">Sprint:</span>
                <p-select 
                    [options]="sprints()" 
                    [(ngModel)]="selectedSprintId" 
                    optionLabel="name" 
                    optionValue="id"
                    placeholder="Select Sprint"
                    [showClear]="true"
                    styleClass="border-none shadow-none text-sm p-0 w-full sm:w-12rem">
                    <ng-template pTemplate="selectedItem" let-selectedOption>
                        <div class="flex align-items-center gap-2">
                             <div class="w-2 h-2 border-circle" [ngClass]="selectedOption?.status === 'active' ? 'bg-green-500' : 'bg-gray-400'"></div>
                             <span class="font-bold text-default">{{ selectedOption?.name }}</span>
                        </div>
                    </ng-template>
                    <ng-template pTemplate="item" let-option>
                        <div class="flex align-items-center justify-content-between w-full">
                            <div class="flex align-items-center gap-2">
                                <span class="font-medium text-sm">{{ option.name }}</span>
                            </div>
                            <p-tag [value]="option.status" [severity]="option.status === 'active' ? 'success' : 'secondary'" styleClass="text-xs"></p-tag>
                        </div>
                    </ng-template>
                </p-select>
            </div>
        </div>

        <div class="flex gap-2 align-items-center w-full md:w-auto justify-content-between md:justify-content-end">
          <p-button 
            label="Workflow Settings" 
            icon="pi pi-cog" 
            styleClass="p-button-outlined p-button-sm p-button-secondary bg-surface-card w-full sm:w-auto"
            (onClick)="workflowConfig.show()">
          </p-button>

          <p-avatar-group>
            <p-avatar icon="pi pi-user" shape="circle" styleClass="w-2rem h-2rem bg-blue-100 text-blue-600"></p-avatar>
            <p-avatar icon="pi pi-user" shape="circle" styleClass="w-2rem h-2rem bg-green-100 text-green-600"></p-avatar>
          </p-avatar-group>

        </div>
      </div>

      <!-- Columns -->
      <div
        cdkDropList
        cdkDropListOrientation="horizontal"
        (cdkDropListDropped)="dropColumn($event)"
        class="flex gap-4 h-full overflow-x-auto pb-4 px-2">

        <div
          *ngFor="let col of boardColumns(); let i = index; trackBy: trackByColumn"
          cdkDrag
          class="flex-shrink-0 w-20rem bg-surface-ground border-round-lg shadow-1 flex flex-column h-full">

          <!-- Column Header -->
          <div
            cdkDragHandle
            class="p-3 bg-surface-ground border-bottom-1 border-default border-round-top-lg
                   flex justify-content-between align-items-center cursor-move group"
            [ngClass]="getColumnClass(col.status)">

            <div class="flex align-items-center gap-2">
                <span class="font-semibold text-secondary uppercase text-xs">
                {{ col.title }}
                </span>
                <span class="bg-surface-card text-secondary border-round px-2 py-1 text-xs font-bold shadow-1">
                {{ col.issues.length }}
                </span>
            </div>

            <button pButton icon="pi pi-trash" class="p-button-rounded p-button-text p-button-danger p-button-sm w-2rem h-2rem" (click)="deleteColumn(i)"></button>
          </div>

            <!-- Issues -->
          <div
             cdkDropList
             [id]="'column-list-' + i"
             [cdkDropListConnectedTo]="columnDropListIds()"
             [cdkDropListData]="col.issues"
             (cdkDropListDropped)="dropIssue($event, col.status)"
            class="flex-grow-1 p-2 overflow-y-auto flex flex-column gap-2 min-h-0 custom-scrollbar relative transition-colors duration-200"
            [ngClass]="{
                 'cursor-not-allowed': isDragging() && !isTransitionAllowed(col.status)
            }">
            
            <!-- Locked Overlay -->
            <div *ngIf="isDragging() && !isTransitionAllowed(col.status)" 
                 class="absolute top-0 left-0 w-full h-full z-5 border-round"
                 style="display: flex; flex-direction: column; align-items: center; justify-content: center; background-color: rgba(255,255,255,0.05); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); pointer-events: none;">
                 <div class="flex flex-column align-items-center justify-content-center p-4 border-round-2xl bg-black-alpha-40 shadow-8">
                    <i class="pi pi-lock text-white" style="font-size: 3rem;"></i>
                    <span class="text-white font-bold uppercase mt-2 text-sm tracking-widest">Locked</span>
                 </div>
            </div>

            <div
              *ngFor="let issue of col.issues; trackBy: trackByIssue"
              cdkDrag
              [cdkDragData]="issue"
              (cdkDragStarted)="onDragStarted(issue)"
              (cdkDragEnded)="onDragEnded()"
              class="p-3 bg-surface-card border-1 border-default border-round
                     cursor-move shadow-1 hover:shadow-2 transition-duration-200"
              [ngClass]="{ 'opacity-60': issue.status === 'Done' }">

              <div class="relative">
                <!-- Checkbox for selection -->
                <div class="absolute top-0 right-0 z-2 bg-surface-card p-1 border-round-left shadow-1" (click)="$event.stopPropagation()">
                   <p-checkbox  
                      [binary]="true" 
                      [ngModel]="selectedIssueIds().includes(issue.id)" 
                      (onChange)="toggleSelection(issue.id)">
                   </p-checkbox>
                </div>

                <div class="flex flex-column">
                  <div class="flex-grow-1 min-w-0">
                    <div *ngIf="issue.epicId" class="mb-1">
                        <span [style.backgroundColor]="getEpicColor(issue.epicId)" class="px-2 py-0 text-white border-round-sm" style="font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">{{ getEpicTitle(issue.epicId) }}</span>
                    </div>
                    <div 
                      class="text-sm font-semibold text-default mb-2 hover:text-primary transition-colors cursor-pointer truncate"
                      (click)="openIssue(issue)"
                      [ngClass]="{'line-through text-secondary': issue.status === 'Done'}">
                      {{ issue.title }}
                    </div>

                    <!-- Labels Display -->
                    <div *ngIf="issue.labels && issue.labels.length > 0" class="flex flex-wrap gap-1 mb-2">
                        <p-tag *ngFor="let label of issue.labels" 
                               [value]="label" 
                               styleClass="text-xs py-0 px-1 font-medium bg-surface-ground text-secondary border-1 border-default">
                            <ng-template pTemplate="icon">
                                <i class="pi pi-tag text-xs mr-1"></i>
                            </ng-template>
                        </p-tag>
                    </div>
                  </div>
                  <div class="flex align-items-center justify-content-between mt-1">
                     <div class="flex align-items-center gap-2">
                        <i class="pi" [ngClass]="getIconClass(issue.type)" pTooltip="{{issue.type}}"></i>
                        <span class="text-xs text-secondary font-medium hover:underline cursor-pointer">KAN-{{issue.id}}</span>
                     </div>
  
                     <div class="flex align-items-center gap-2">
                          <!-- Due Date -->
                          <div *ngIf="issue.dueDate" 
                               class="flex align-items-center gap-1 px-1 border-round bg-red-50 text-red-600"
                               pTooltip="Due date">
                               <i class="pi pi-clock text-xs"></i>
                               <span class="text-xs font-bold">{{ issue.dueDate | date:'d MMM' }}</span>
                          </div>
  
                          <!-- Priority -->
                           <i class="pi" [ngClass]="getPriorityIcon(issue.priority)" pTooltip="Priority: {{issue.priority}}"></i>

                           <!-- Subtasks Count -->
                           <div *ngIf="getSubtaskStats(issue.id) as stats" 
                                class="flex align-items-center gap-1 px-1 border-round bg-surface-ground text-secondary"
                                pTooltip="Subtasks: {{stats.completed}}/{{stats.total}}">
                                <i class="pi pi-check-square" style="font-size: 10px;"></i>
                                <span class="text-xs font-bold">{{ stats.completed }}/{{ stats.total }}</span>
                           </div>

                           <!-- Avatar -->
                          <p-avatar [label]="issueService.getUserInitials(issue.assigneeId)" shape="circle" styleClass="w-1.5rem h-1.5rem text-xs bg-primary text-white"></p-avatar>
                     </div>
                  </div>
                </div>
              </div>

              <div class="flex justify-content-between align-items-center mt-2">
                <div class="flex align-items-center gap-2">
                  <i class="pi" [ngClass]="getIconClass(issue.type)"></i>
                  <span class="text-xs text-secondary font-mono">{{ issue.id }}</span>
                </div>

                <div class="flex align-items-center gap-2">
                  <p-tag
                    [value]="issue.priority"
                    [severity]="getPrioritySeverity(issue.priority)"
                    [style]="{ fontSize: '10px', padding: '2px 4px' }">
                  </p-tag>

                  <p-avatar
                    [label]="issueService.getUserInitials(issue.assigneeId)"
                    shape="circle"
                    styleClass="w-1.5rem h-1.5rem text-xs bg-primary text-white">
                  </p-avatar>
                </div>
              </div>
            </div>

          </div>
        </div>

        <!-- Add Column Placeholder -->
        <div class="flex-shrink-0 w-20rem h-full border-2 border-dashed border-default border-round-lg flex align-items-center justify-content-center bg-surface-card opacity-60 hover:opacity-100 transition-duration-200 cursor-pointer"
             (click)="showAddColumnDialog = true"
             style="min-height: 400px; margin-bottom: 2rem;">
             <div class="flex flex-column align-items-center gap-2 text-secondary">
                 <i class="pi pi-plus-circle text-2xl"></i>
                 <span class="font-bold uppercase text-xs">Add Column</span>
             </div>
        </div>
      </div>
    </div>

    <!-- Bulk Action Bar -->
    <div *ngIf="selectedIssueIds().length > 0" 
         class="fixed bottom-0 left-50 translate-x-50 z-5 mb-4 p-3 bg-surface-card text-default border-1 border-default border-round-xl shadow-8 flex align-items-center gap-4 transition-all transition-duration-300"
         style="min-width: 400px; transform: translateX(-50%);">
        <div class="flex align-items-center gap-2 border-right-1 border-default pr-4">
            <span class="bg-primary border-round px-2 py-1 font-bold">{{ selectedIssueIds().length }} selected</span>
            <p-button icon="pi pi-times" styleClass="p-button-text p-button-secondary p-button-sm p-0 ml-2" (onClick)="selectedIssueIds.set([])"></p-button>
        </div>

        <div class="flex gap-3 align-items-center">
            <p-select [options]="statuses" placeholder="Change Status" styleClass="p-button-sm p-button-outlined p-button-secondary" [style]="{width: '180px'}" (onChange)="bulkChangeStatus($event.value)"></p-select>
            <p-button label="Watch" icon="pi pi-eye" styleClass="p-button-outlined p-button-secondary p-button-sm"></p-button>
            <p-button label="Delete" icon="pi pi-trash" styleClass="p-button-danger p-button-sm" (onClick)="bulkDelete()"></p-button>
        </div>


    </div>

    <!-- Add Column -->
    <p-dialog
      header="New Column"
      [(visible)]="showAddColumnDialog"
      [modal]="true"
      [style]="{ width: '330px' }">

      <div class="flex flex-column gap-3 mt-3">
        <span class="p-float-label w-full">
            <p-select 
                [options]="suggestedStatuses()" 
                [(ngModel)]="newColumnTitle" 
                [editable]="true" 
                optionLabel="label" 
                optionValue="value"
                placeholder="Select or type status"
                [style]="{'width':'100%'}"
                appendTo="body"
                (onHide)="newColumnTitle = newColumnTitle">
            </p-select>
        </span>
        <div class="flex justify-content-end gap-2">
            <p-button label="Cancel" styleClass="p-button-text" (onClick)="showAddColumnDialog = false"></p-button>
            <p-button label="Add" (onClick)="addColumn(newColumnTitle)"></p-button>
        </div>
      </div>

    </p-dialog>

    <app-issue-dialog 
        [(visible)]="showIssueDialog" 
        [issue]="selectedIssue"
        (save)="onSaveIssue($event)">
    </app-issue-dialog>
  `,
  styles: [
    `.custom-scrollbar::-webkit-scrollbar { width: 6px; }`,
    `.custom-scrollbar::-webkit-scrollbar-thumb {
        background-color: #ddd;
        border-radius: 4px;
      }`,
    `.cdk-drag-preview {
        box-sizing: border-box;
        border-radius: 4px;
        box-shadow:
          0 5px 5px -3px rgba(0,0,0,0.2),
          0 8px 10px 1px rgba(0,0,0,0.14),
          0 3px 14px 2px rgba(0,0,0,0.12);
        z-index: 9999 !important;
      }`,
    `.cdk-drag-placeholder { opacity: 0; }`,
    `.cdk-drag-animating {
        transition: transform 250ms cubic-bezier(0,0,0.2,1);
      }`,
    `.cdk-drop-list-dragging .cdk-drag {
        transition: transform 250ms cubic-bezier(0,0,0.2,1);
      }`,
    `.cdk-drop-list-receiving {
        background-color: rgba(59, 130, 246, 0.05) !important;
        border: 2px dashed #3b82f6 !important; /* blue-500 */
        border-radius: 8px;
        transform: scale(1.02);
        transition: all 0.2s ease;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
      }`
  ]
})
export class BoardComponent {

  issueService = inject(IssueService);
  boardService = inject(BoardService);
  projectService = inject(ProjectService);
  workflowService = inject(WorkflowService);
  messageService = inject(MessageService);

  IssueStatus = IssueStatus;

  showAddColumnDialog = false;
  newColumnTitle: string | any = '';

  showIssueDialog = false;
  selectedIssue: Issue | null = null;
  selectedIssueIds = signal<string[]>([]);
  statuses = ['To Do', 'In Progress', 'Done'];

  selectedSprintId = signal<string | null>(null);

  constructor() {
    this.selectedSprintId.set(this.issueService.activeSprint()?.id || null);
  }

  toggleSelection(id: string) {
    this.selectedIssueIds.update(ids =>
      ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id]
    );
  }

  bulkDelete() {
    this.issueService.bulkDelete(this.selectedIssueIds());
    this.selectedIssueIds.set([]);
  }

  bulkChangeStatus(status: string) {
    this.issueService.bulkUpdateStatus(this.selectedIssueIds(), status);
    this.selectedIssueIds.set([]);
  }

  openIssue(issue: Issue) {
    this.selectedIssue = issue;
    this.showIssueDialog = true;
  }

  onSaveIssue(issueData: any) {
    if (this.selectedIssue) {
      this.issueService.updateIssue(this.selectedIssue.id, issueData);
    } else {
      this.issueService.createIssue(issueData);
    }
    this.showIssueDialog = false;
  }

  board = computed(() =>
    this.boardService.getBoards()()[0] || null
  );

  activeSprint = this.issueService.activeSprint;
  sprints = this.issueService.sprints;

  boardColumns = computed(() => {
    const board = this.board();
    if (!board) return [];

    const selectedSprintId = this.selectedSprintId();
    const currentProjectId = this.projectService.currentProjectId();
    const issues = this.issueService.issues();

    // Filter by project and selected sprint
    const filteredIssues = issues.filter(issue =>
      issue.projectId === currentProjectId &&
      (!selectedSprintId || issue.sprintId === selectedSprintId)
    );

    return board.columns.map(col => ({
      ...col,
      issues: filteredIssues.filter(issue => issue.status === col.status && issue.type !== 'Subtask')
    }));
  });

  columnDropListIds = computed(() => {
    const cols = this.boardColumns();
    return cols.map((_, i) => `column-list-${i}`);
  });

  suggestedStatuses = computed(() => {
    const issues = this.issueService.issues();
    const board = this.board();
    const existingColumns = board?.columns.map(c => c.status) || [];

    const standardStatuses = ['To Do', 'In Progress', 'Done', 'In Development', 'Testing', 'Blocked'];
    const issueStatuses = [...new Set(issues.map(i => i.status))];

    const allStatuses = [...new Set([...standardStatuses, ...issueStatuses])];

    return allStatuses
      .filter(s => !existingColumns.includes(s))
      .map(s => ({ label: s, value: s }));
  });

  dropIssue(event: CdkDragDrop<Issue[]>, newStatus: IssueStatus) {
    const issue = event.item.data as Issue;
    if (issue.status !== newStatus) {
      const validation = this.workflowService.validateTransition(issue, newStatus);
      if (!validation.allowed) {
        this.messageService.add({
          severity: 'error',
          summary: 'Action Blocked',
          detail: validation.reason,
          life: 5000
        });
        return;
      }
      this.issueService.updateIssueStatus(issue.id, newStatus);
    }
  }

  isDragging = signal(false);
  draggedIssue = signal<Issue | null>(null);

  onDragStarted(issue: Issue) {
    this.isDragging.set(true);
    this.draggedIssue.set(issue);
  }

  onDragEnded() {
    this.isDragging.set(false);
    this.draggedIssue.set(null);
  }

  isTransitionAllowed(targetStatus: string): boolean {
    const issue = this.draggedIssue();
    if (!issue) return true; // Should not happen if not dragging
    if (issue.status === targetStatus) return true; // Can always drop in same column (reorder)

    return this.workflowService.validateTransition(issue, targetStatus).allowed;
  }

  dropColumn(event: CdkDragDrop<any[]>) {
    const board = this.board();
    if (!board) return;

    this.boardService.moveColumn(
      board.id,
      event.previousIndex,
      event.currentIndex
    );
  }

  addColumn(val: string | any) {
    // p-dropdown with editable=true can return the string (if typed) or the object (if selected)
    const title = typeof val === 'object' ? val.value : val;

    if (!title || !title.trim()) return;
    const board = this.board();
    if (!board) return;

    this.boardService.addColumn(board.id, title);
    this.showAddColumnDialog = false;
    this.newColumnTitle = '';
  }

  deleteColumn(colIndex: number) {
    const board = this.board();
    if (board) {
      this.boardService.deleteColumn(board.id, colIndex);
    }
  }

  getIconClass(type: string): string {
    switch (type) {
      case 'Task': return 'pi-check-square text-blue-500';
      case 'Story': return 'pi-bookmark text-green-500';
      case 'Bug': return 'pi-info-circle text-red-500';
      default: return 'pi-tag text-gray-500';
    }
  }

  getPriorityIcon(priority: string): string {
    switch (priority) {
      case 'High': return 'pi-arrow-up text-red-500';
      case 'Medium': return 'pi-arrow-right text-orange-500';
      case 'Low': return 'pi-arrow-down text-blue-500';
      default: return 'pi-minus text-gray-500';
    }
  }

  getPrioritySeverity(priority: string) {
    switch (priority) {
      case 'High': return 'danger';
      case 'Medium': return 'warn';
      case 'Low': return 'info';
      default: return 'info';
    }
  }

  epics = this.issueService.epics;

  getEpicColor(epicId: string) {
    return this.epics().find(e => e.id === epicId)?.color || '#ccc';
  }

  getEpicTitle(epicId: string) {
    return this.epics().find(e => e.id === epicId)?.title || 'Epic';
  }

  getSubtaskStats(parentId: string) {
    const subs = this.issueService.issues().filter(i => i.parentId === parentId);
    if (subs.length === 0) return null;
    const completed = subs.filter(i => i.status === 'Done').length;
    return { completed, total: subs.length };
  }

  getColumnClass(status: string): string {
    switch (status) {
      case 'Done': return 'column-done';
      case 'In Progress': return 'column-inprogress';
      case 'To Do': return 'column-todo';
      case 'Testing': return 'column-testing';
      default: return '';
    }
  }

  trackByColumn(index: number, col: any): string {
    return col.status;
  }

  trackByIssue(index: number, issue: Issue): string {
    return issue.id;
  }
}
