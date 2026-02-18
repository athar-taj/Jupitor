import { Component, inject, computed, signal, ChangeDetectionStrategy, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { IssueService } from '../../core/services/issue.service';
import { ProjectService } from '../../core/services/project.service';
import { Issue, IssueStatus } from '../../core/models/issue.model';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { AvatarModule } from 'primeng/avatar';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { IssueDialogComponent } from '../issues/issue-dialog.component';
import { DatePickerModule } from 'primeng/datepicker';
import { ColorPickerModule } from 'primeng/colorpicker';
import { TextareaModule } from 'primeng/textarea';

@Component({
    selector: 'app-backlog',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        DragDropModule,
        ButtonModule,
        InputTextModule,
        AvatarModule,
        FormsModule,
        IssueDialogComponent,
        CheckboxModule,
        SelectModule,
        DialogModule,
        TagModule,
        DatePickerModule,
        ColorPickerModule,
        TextareaModule
    ],
    template: `
    <div class="h-full flex flex-column p-2 md:p-4 overflow-y-auto">
        <div class="flex flex-column sm:flex-row justify-content-between align-items-start sm:align-items-center mb-4 gap-3">
            <div>
                <h1 class="text-xl md:text-2xl font-bold m-0 text-default">Backlog</h1>
                <span class="text-secondary text-sm">Plan your work here</span>
            </div>
            <div class="flex gap-2 w-full sm:w-auto">
                <p-button 
                    [label]="'EPICS'" 
                    [icon]="showEpics() ? 'pi pi-chevron-left' : 'pi pi-chevron-right'" 
                    styleClass="p-button-outlined p-button-secondary p-button-sm flex-1 sm:flex-none justify-content-center"
                    (onClick)="showEpics.set(!showEpics())">
                </p-button>
                <p-button label="Create Issue" icon="pi pi-plus" styleClass="flex-1 sm:flex-none justify-content-center" (onClick)="openCreateDialog()"></p-button>
            </div>
        </div>

        <div class="flex gap-4 h-full overflow-hidden relative">
            <!-- EPICS PANEL -->
            <div *ngIf="showEpics()" class="w-full absolute z-2 bg-surface-ground h-full md:static md:w-15rem flex flex-column gap-3 border-right-1 border-default pr-4 overflow-y-auto shadow-2 md:shadow-none p-3 md:p-0">
                <div class="flex justify-content-between align-items-center">
                    <span class="font-bold text-sm uppercase text-secondary">Epics</span>
                    <button pButton icon="pi pi-times" class="md:hidden p-button-rounded p-button-text p-button-sm" (click)="showEpics.set(false)"></button>
                    <p-button icon="pi pi-plus" styleClass="p-button-text p-button-sm hidden md:inline-flex" (onClick)="showCreateEpic = true"></p-button>
                     <p-button icon="pi pi-plus" styleClass="p-button-text p-button-sm md:hidden" (onClick)="showCreateEpic = true"></p-button>
                </div>

                <div class="flex flex-column gap-1">
                    <div 
                        class="p-2 border-round cursor-pointer hover:bg-surface-200 dark:hover:bg-white-alpha-5 transition-colors text-sm font-medium text-secondary"
                        [ngClass]="{'bg-surface-card text-default shadow-1 font-bold': selectedEpicId() === null}"
                        (click)="selectedEpicId.set(null)">
                        All Issues
                    </div>
                    <div *ngFor="let epic of epics(); trackBy: trackByEpic"
                         class="p-2 border-round cursor-pointer hover:bg-surface-200 dark:hover:bg-white-alpha-5 transition-colors flex flex-column gap-1 text-secondary"
                         [ngClass]="{'bg-surface-card text-default shadow-1': selectedEpicId() === epic.id}"
                         (click)="selectedEpicId.set(epic.id)"
                         cdkDropList
                         [id]="epic.id"
                         (cdkDropListDropped)="onDropToEpic($event, epic.id)">
                        <div class="flex align-items-center gap-2">
                            <div [style.backgroundColor]="epic.color" class="w-1rem h-0.5rem border-round"></div>
                            <span class="text-sm font-medium" [ngClass]="{'font-bold': selectedEpicId() === epic.id}">{{ epic.title }}</span>
                        </div>
                        <div class="text-xs pl-4" [ngClass]="selectedEpicId() === epic.id ? 'text-default' : 'text-secondary'">{{ getEpicIssueCount(epic.id) }} issues</div>
                    </div>
                </div>
            </div>

            <!-- MAIN CONTENT -->
            <div class="flex-grow-1 flex flex-column overflow-hidden custom-scrollbar">
                <!-- SPRINTS Section -->
                <div *ngFor="let sprint of sprints(); trackBy: trackBySprint" class="mb-5">
                    <div class="flex align-items-center justify-content-between mb-2 p-2 bg-surface-100 dark:bg-gray-800 border-round">
                        <div class="flex align-items-center gap-2">
                            <i class="pi" [ngClass]="sprint.status === 'active' ? 'pi-bolt text-primary' : 'pi-calendar text-secondary'"></i>
                            <span class="font-bold text-sm uppercase text-secondary">{{ sprint.name }}</span>
                            <span *ngIf="sprint.status === 'active'" class="bg-primary text-white text-xs font-bold px-2 py-1 border-round">Active</span>
                            <span class="text-xs text-secondary ml-2">{{ sprint.goal }}</span>
                        </div>
                        <div class="flex gap-2">
                            <p-button *ngIf="sprint.status === 'planned'" label="Start Sprint" size="small" (onClick)="issueService.startSprint(sprint.id)"></p-button>
                            <p-button *ngIf="sprint.status === 'active'" label="Complete Sprint" size="small" styleClass="p-button-secondary" (onClick)="issueService.completeSprint(sprint.id)"></p-button>
                            <p-button icon="pi pi-ellipsis-h" styleClass="p-button-text p-button-secondary p-button-sm"></p-button>
                        </div>
                    </div>

                    <div 
                        cdkDropList
                        [id]="sprint.id"
                        [cdkDropListData]="filterIssues(getSprintIssues(sprint.id))"
                        [cdkDropListConnectedTo]="allDropLists()"
                        (cdkDropListDropped)="onIssueDrop($event, sprint.id)"
                        class="flex flex-column gap-1 min-h-[3rem] p-1 border-1 border-dashed border-default border-round bg-background-alt">
                        
                        <div *ngFor="let issue of filterIssues(getSprintIssues(sprint.id)); trackBy: trackByIssue" 
                             cdkDrag 
                             [cdkDragData]="issue"
                             class="p-2 border-1 border-default border-round bg-surface-card flex flex-column sm:flex-row align-items-start sm:align-items-center justify-content-between gap-2 sm:gap-3 cursor-move hover:shadow-1 transition-shadows">
                            
                            <div class="flex align-items-center gap-2 sm:gap-3 w-full sm:w-auto overflow-hidden">
                                <p-checkbox 
                                    [binary]="true" 
                                    [ngModel]="selectedIssueIds().includes(issue.id)"
                                    (onChange)="toggleSelection(issue.id)"
                                    (click)="$event.stopPropagation()">
                                </p-checkbox>
                                <i class="pi" [ngClass]="getIconClass(issue.type)"></i>
                                <span class="text-xs font-mono text-secondary w-3rem sm:w-4rem flex-shrink-0">{{ issue.id }}</span>
                                <div class="flex flex-column min-w-0">
                                    <div class="flex align-items-center gap-2 flex-wrap">
                                        <span class="font-medium text-default cursor-pointer hover:underline white-space-normal text-sm sm:text-base line-height-2" (click)="openIssue(issue)">{{ issue.title }}</span>
                                        <div *ngIf="getSubtaskStats(issue.id) as stats" class="bg-gray-100 dark:bg-gray-700 text-secondary px-1 border-round text-xs font-bold flex-shrink-0">
                                            {{ stats.completed }}/{{ stats.total }}
                                        </div>
                                    </div>
                                    <div *ngIf="issue.epicId" class="mt-1">
                                        <span [style.backgroundColor]="getEpicColor(issue.epicId)" class="px-2 py-0 text-white border-round-sm text-xs font-bold uppercase">{{ getEpicTitle(issue.epicId) }}</span>
                                    </div>
                                </div>
                            </div>

                            <div class="flex align-items-center gap-2 sm:gap-3 pl-6 sm:pl-0 w-full sm:w-auto justify-content-between sm:justify-content-end">
                                <span [class]="getStatusBadgeClass(issue.status) + ' text-xs sm:text-sm'">
                                    {{ issue.status }}
                                </span>
                                <p-avatar [label]="issueService.getUserInitials(issue.assigneeId)" shape="circle" styleClass="w-1.5rem h-1.5rem text-xs bg-primary text-white flex-shrink-0"></p-avatar>
                            </div>
                        </div>

                        <div *ngIf="getSprintIssues(sprint.id).length === 0" class="text-center text-secondary text-sm py-4">
                            Drag items here to include in this sprint
                        </div>
                    </div>
                </div>

                <!-- BACKLOG Section -->
                <div class="mt-4 pb-8">
                    <div class="flex align-items-center justify-content-between mb-2 p-2 bg-surface-100 dark:bg-gray-800 border-round">
                        <div class="flex align-items-center gap-2">
                            <span class="font-bold text-sm uppercase text-secondary">Backlog</span>
                            <span class="bg-gray-200 dark:bg-gray-700 text-secondary text-xs font-bold px-2 py-1 border-round">{{ backlogIssues().length }} issues</span>
                        </div>
                        <p-button label="Create Sprint" icon="pi pi-plus" size="small" styleClass="p-button-text" (onClick)="issueService.createSprint()"></p-button>
                    </div>

                    <div 
                        cdkDropList
                        id="backlog-list"
                        [cdkDropListData]="filterIssues(backlogIssues())"
                        [cdkDropListConnectedTo]="allDropLists()"
                        (cdkDropListDropped)="onIssueDrop($event, undefined)"
                        class="flex flex-column gap-1 p-1 border-1 border-dashed border-default border-round bg-background-alt"
                        style="min-height: 10rem">
                        
                        <div *ngFor="let issue of filterIssues(backlogIssues()); trackBy: trackByIssue" 
                             cdkDrag 
                             [cdkDragData]="issue"
                             class="p-2 border-1 border-default border-round bg-surface-card flex flex-column sm:flex-row align-items-start sm:align-items-center justify-content-between gap-2 sm:gap-3 cursor-move hover:shadow-1 transition-shadows">
                            
                            <div class="flex align-items-center gap-2 sm:gap-3 w-full sm:w-auto overflow-hidden">
                                <p-checkbox 
                                    [binary]="true" 
                                    [ngModel]="selectedIssueIds().includes(issue.id)"
                                    (onChange)="toggleSelection(issue.id)"
                                    (click)="$event.stopPropagation()">
                                </p-checkbox>
                                <i class="pi" [ngClass]="getIconClass(issue.type)"></i>
                                <span class="text-xs font-mono text-secondary w-3rem sm:w-4rem flex-shrink-0">{{ issue.id }}</span>
                                <div class="flex flex-column min-w-0">
                                    <div class="flex align-items-center gap-2 flex-wrap">
                                        <span class="font-medium text-default cursor-pointer hover:underline white-space-normal text-sm sm:text-base line-height-2" (click)="openIssue(issue)">{{ issue.title }}</span>
                                        <div *ngIf="getSubtaskStats(issue.id) as stats" class="bg-gray-100 dark:bg-gray-700 text-secondary px-1 border-round text-xs font-bold flex-shrink-0">
                                            {{ stats.completed }}/{{ stats.total }}
                                        </div>
                                    </div>
                                    <div *ngIf="(issue.labels && issue.labels.length > 0) || issue.epicId" class="flex flex-wrap gap-1 mt-1">
                                        <span *ngIf="issue.epicId" [style.backgroundColor]="getEpicColor(issue.epicId)" class="px-2 py-0 text-white border-round-sm text-xs font-bold uppercase">{{ getEpicTitle(issue.epicId) }}</span>
                                        <p-tag *ngFor="let label of issue.labels" 
                                               [value]="label" 
                                               styleClass="text-xs py-0 px-1 font-normal bg-gray-100 dark:bg-gray-700 text-secondary border-1 border-default"
                                               [style]="{fontSize: '10px'}">
                                            <ng-template pTemplate="icon">
                                                <i class="pi pi-tag text-xs mr-1" style="font-size: 8px;"></i>
                                            </ng-template>
                                        </p-tag>
                                    </div>
                                </div>
                            </div>

                            <div class="flex align-items-center gap-2 sm:gap-3 pl-6 sm:pl-0 w-full sm:w-auto justify-content-between sm:justify-content-end">
                                <div *ngIf="issue.dueDate" class="flex align-items-center gap-1 text-red-500">
                                    <i class="pi pi-clock text-xs"></i>
                                    <span class="text-xs font-bold">{{ issue.dueDate | date: 'd MMM' }}</span>
                                </div>
                                <p-avatar [label]="issueService.getUserInitials(issue.assigneeId)" shape="circle" styleClass="w-1.5rem h-1.5rem text-xs bg-primary text-white flex-shrink-0"></p-avatar>
                            </div>
                        </div>

                        <div class="p-2">
                            <button pButton label="+ Create issue" class="p-button-text p-button-sm text-left w-full text-secondary hover:text-default pl-0" (click)="openCreateDialog()"></button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <app-issue-dialog
            [(visible)]="showDialog"
            [issue]="selectedIssue"
            (save)="onSaveIssue($event)">
        </app-issue-dialog>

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

        <!-- Create Epic Dialog -->
        <p-dialog header="Create New Epic" [(visible)]="showCreateEpic" [modal]="true" [style]="{width: '500px'}" styleClass="p-fluid">
            <ng-template pTemplate="content">
                <div class="field mb-3 w-full">
      <label for="newEpicTitle" class="block font-bold mb-2">Epic Title</label>
      <input
        id="newEpicTitle"
        type="text"
        pInputText
        class="w-full"
        [(ngModel)]="newEpicTitle"
        placeholder="e.g. Mobile App Redesign"
        required />
    </div>

    <!-- Description -->
    <div class="field mb-3 w-full">
      <label for="newEpicDescription" class="block font-bold mb-2">Description</label>
      <textarea
        id="newEpicDescription"
        pInputTextarea
        class="w-full"
        [(ngModel)]="newEpicDescription"
        rows="3"
        placeholder="Briefly describe the epic...">
      </textarea>
    </div>
                <div class="grid mb-3">
                    <div class="col-6">
                        <label for="newEpicStartDate" class="block font-bold mb-2">Start Date</label>
                        <p-datepicker [(ngModel)]="newEpicStartDate" appendTo="body"></p-datepicker>
                    </div>
                    <div class="col-6">
                        <label for="newEpicEndDate" class="block font-bold mb-2">End Date</label>
                        <p-datepicker [(ngModel)]="newEpicEndDate" appendTo="body"></p-datepicker>
                    </div>
                </div>
                <div class="field mb-3">
                    <label class="block font-bold mb-2">Epic Color</label>
                    <div class="flex flex-column gap-3">
                        <div class="flex flex-wrap gap-2 align-items-center">
                            <div *ngFor="let c of epicColors; trackBy: trackByColor"
                                 class="w-2rem h-2rem border-round cursor-pointer hover:shadow-2 transition-all transition-duration-200"
                                 [style.backgroundColor]="c"
                                 [style.border]="newEpicColor === c ? '2px solid #000' : '1px solid #dee2e6'"
                                 (click)="newEpicColor = c"></div>
                            
                            <div class="flex align-items-center gap-2 ml-2 border-left-1 border-200 pl-3">
                                <p-colorPicker [(ngModel)]="newEpicColor" appendTo="body"></p-colorPicker>
                                <span class="text-xs text-600">Custom</span>
                            </div>
                        </div>
                    </div>
                </div>
            </ng-template>

            <ng-template pTemplate="footer">
                <p-button label="Cancel" icon="pi pi-times" [text]="true" (onClick)="showCreateEpic = false"></p-button>
                <p-button label="Create" icon="pi pi-check" [disabled]="!newEpicTitle" (onClick)="createEpic()"></p-button>
            </ng-template>
        </p-dialog>
    </div>
    `
})
export class BacklogComponent implements OnInit {
    issueService = inject(IssueService);
    projectService = inject(ProjectService);

    ngOnInit() {
        this.checkScreenSize();
    }

    @HostListener('window:resize')
    onResize() {
        this.checkScreenSize();
    }

    private checkScreenSize() {
        if (window.innerWidth < 992) {
            this.showEpics.set(false);
        } else {
            this.showEpics.set(true);
        }
    }

    showDialog = false;
    selectedIssue: Issue | null = null;
    selectedIssueIds = signal<string[]>([]);
    statuses = ['Backlog', 'To Do', 'In Progress', 'Done'];

    // Epic management
    showEpics = signal<boolean>(true);
    selectedEpicId = signal<string | null>(null);
    showCreateEpic = false;
    newEpicTitle = '';
    newEpicDescription = '';
    newEpicColor = '#ffc107';
    newEpicStartDate?: Date;
    newEpicEndDate?: Date;
    epicColors = ['#ffc107', '#007bff', '#28a745', '#dc3545', '#6610f2', '#e83e8c'];

    epics = this.issueService.epics;
    epicIds = computed(() => this.epics().map(e => e.id));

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

    // Sprints
    sprints = computed(() => this.issueService.sprints().filter(s => s.status !== 'completed'));
    activeSprint = this.issueService.activeSprint;

    getSprintIssues(sprintId: string) {
        const currentProjectId = this.projectService.currentProjectId();
        return this.issueService.issues().filter(i =>
            i.projectId === currentProjectId &&
            i.sprintId === sprintId &&
            i.type !== 'Subtask'
        );
    }

    backlogIssues = computed(() => {
        const currentProjectId = this.projectService.currentProjectId();
        return this.issueService.issues().filter(i =>
            i.projectId === currentProjectId &&
            !i.sprintId &&
            i.type !== 'Subtask'
        );
    });

    allDropLists = computed(() => ['backlog-list', ...this.issueService.sprints().map(s => s.id)]);

    onIssueDrop(event: CdkDragDrop<Issue[]>, sprintId: string | undefined) {
        if (event.previousContainer === event.container) {
            moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
        } else {
            const issue = event.item.data as Issue;
            this.issueService.moveIssueToSprint(issue.id, sprintId);

            if (sprintId) {
                const sprint = this.issueService.sprints().find(s => s.id === sprintId);
                if (sprint?.status === 'active' && issue.status === IssueStatus.Backlog) {
                    this.issueService.updateIssueStatus(issue.id, IssueStatus.Todo);
                }
            }
        }
    }

    filterIssues(issues: Issue[]) {
        const epicId = this.selectedEpicId();
        if (epicId === null) return issues;
        return issues.filter(i => i.epicId === epicId);
    }

    getEpicColor(epicId: string) {
        return this.epics().find(e => e.id === epicId)?.color || '#ccc';
    }

    getEpicTitle(epicId: string) {
        return this.epics().find(e => e.id === epicId)?.title || 'Epic';
    }

    getEpicIssueCount(epicId: string) {
        return this.issueService.issues().filter(i => i.epicId === epicId).length;
    }

    onDropToEpic(event: CdkDragDrop<any>, epicId: string) {
        const issue = event.item.data as Issue;
        this.issueService.updateIssue(issue.id, { epicId });
    }

    createEpic() {
        if (this.newEpicTitle) {
            this.issueService.createEpic({
                title: this.newEpicTitle,
                description: this.newEpicDescription,
                color: this.newEpicColor,
                status: 'To Do',
                startDate: this.newEpicStartDate,
                endDate: this.newEpicEndDate
            });
            this.showCreateEpic = false;
            this.resetNewEpic();
        }
    }

    private resetNewEpic() {
        this.newEpicTitle = '';
        this.newEpicDescription = '';
        this.newEpicColor = '#ffc107';
        this.newEpicStartDate = undefined;
        this.newEpicEndDate = undefined;
    }

    getIconClass(type: string): string {
        switch (type) {
            case 'Task': return 'pi pi-check-square text-blue-500';
            case 'Story': return 'pi pi-bookmark text-green-500';
            case 'Bug': return 'pi pi-info-circle text-red-500';
            default: return 'pi pi-tag text-gray-500';
        }
    }

    openCreateDialog() {
        this.selectedIssue = null;
        this.showDialog = true;
    }

    openIssue(issue: Issue) {
        this.selectedIssue = issue;
        this.showDialog = true;
    }

    onSaveIssue(issueData: any) {
        if (this.selectedIssue) {
            this.issueService.updateIssue(this.selectedIssue.id, issueData);
        } else {
            this.issueService.createIssue(issueData);
        }
        this.showDialog = false;
    }

    getSubtaskStats(parentId: string) {
        const subs = this.issueService.issues().filter(i => i.parentId === parentId);
        if (subs.length === 0) return null;
        const completed = subs.filter(i => i.status === 'Done').length;
        return { completed, total: subs.length };
    }

    getStatusBadgeClass(status: string): string {
        switch (status) {
            case 'Done': return 'status-badge status-done';
            case 'In Progress': return 'status-badge status-inprogress';
            case 'To Do': return 'status-badge status-todo';
            default: return 'status-badge status-todo';
        }
    }

    trackByEpic(index: number, epic: any): string {
        return epic.id;
    }

    trackBySprint(index: number, sprint: any): string {
        return sprint.id;
    }

    trackByIssue(index: number, issue: Issue): string {
        return issue.id;
    }

    trackByColor(index: number, color: string): string {
        return color;
    }
}
