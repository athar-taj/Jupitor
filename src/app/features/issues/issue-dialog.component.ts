import { Component, EventEmitter, Input, Output, OnInit, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { TabsModule } from 'primeng/tabs';
import { AvatarModule } from 'primeng/avatar';
import { DatePickerModule } from 'primeng/datepicker';
import { TagModule } from 'primeng/tag';
import { Issue } from '../../core/models/issue.model';
import { IssueService } from '../../core/services/issue.service';
import { ProjectService } from '../../core/services/project.service';
import { AuthService } from '../../core/services/auth.service';
import { PageService } from '../../core/services/page.service';
import { Router } from '@angular/router';
import { PageCreateDialogComponent } from '../pages/page-create-dialog.component';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';
import { WorkflowService } from '../../core/services/workflow.service';

@Component({
  selector: 'app-issue-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    TextareaModule,
    SelectModule,
    AvatarModule,
    DatePickerModule,
    TagModule,
    TabsModule,
    PageCreateDialogComponent,
    MenuModule
  ],
  template: `
    <p-dialog 
      [(visible)]="visible" 
      [modal]="true" 
      [style]="{width: '1000px', 'max-width': '95vw', height: '90vh'}"
      [contentStyle]="{height: '100%', 'overflow-y': 'auto'}"
      styleClass="p-0 custom-dialog"
      (onHide)="onHide()"
      [showHeader]="false"
      [draggable]="false"
      [resizable]="false">

      <app-page-create-dialog 
          [(visible)]="showCreatePageDialog" 
          (created)="onPageCreated($event)"
      ></app-page-create-dialog>

      <p-dialog header="Link Existing Page" [(visible)]="showLinkExistingDialog" [modal]="true" [style]="{width: '450px'}" appendTo="body" styleClass="bg-surface-card">
          <div class="flex flex-column gap-3">
              <span class="text-sm text-600">Select a page to link to this issue:</span>
              <p-select [options]="unlinkedPages()" optionLabel="name" optionValue="id" [(ngModel)]="pageToLink" placeholder="Search pages..." filter="true" appendTo="body" class="w-full"></p-select>
              <div class="flex justify-content-end gap-2 mt-2">
                  <p-button label="Cancel" styleClass="p-button-text" (onClick)="showLinkExistingDialog = false"></p-button>
                  <p-button label="Link Page" [disabled]="!pageToLink" (onClick)="linkSelectedPage()"></p-button>
              </div>
          </div>
      </p-dialog>
      
      <!-- Custom Header -->
      <div class="flex justify-content-between align-items-center p-3 border-bottom-1 border-default sticky top-0 bg-surface-card z-5">
         <div class="flex align-items-center gap-2 text-secondary">
            <i class="pi pi-check-square text-blue-500"></i>
            <span class="text-sm cursor-pointer hover:underline">KAN-{{issue?.id || 'NEW'}}</span>
         </div>
         <div class="flex align-items-center gap-2">
            <button pButton icon="pi pi-lock" class="p-button-text p-button-secondary p-button-sm"></button>
            <button pButton icon="pi pi-eye" class="p-button-text p-button-secondary p-button-sm"></button>
            <button pButton icon="pi pi-share-alt" class="p-button-text p-button-secondary p-button-sm"></button>
            <button pButton icon="pi pi-ellipsis-h" class="p-button-text p-button-secondary p-button-sm"></button>
            <button pButton icon="pi pi-times" class="p-button-text p-button-secondary p-button-sm" (click)="onCancel()"></button>
         </div>
      </div>

      <div class="grid m-0 h-full bg-surface-card" *ngIf="issueForm">
        <!-- LEFT COLUMN: Main Content -->
        <div class="col-12 md:col-8 p-4">
            <form [formGroup]="issueForm" class="flex flex-column gap-4">
                <!-- Title -->
                <input 
                    pInputText 
                    formControlName="title" 
                    class="text-3xl font-bold border-none p-0 w-full focus:shadow-none focus:border-none bg-transparent hover:bg-surface-ground transition-colors border-round px-2 py-1 -ml-2 text-default" 
                    placeholder="Issue Summary"/>

                <!-- Description -->
                <div>
                    <label class="font-bold text-sm text-default block mb-2">Description</label>
                     <textarea 
                        pTextarea 
                        formControlName="description" 
                        rows="6" 
                        class="w-full text-base bg-surface-ground border-default text-default" 
                        placeholder="Add a description..."></textarea>
                </div>

                <!-- Subtasks Section -->
                <div class="mt-4" *ngIf="issue">
                    <div class="flex justify-content-between align-items-center mb-2">
                        <label class="font-bold text-sm text-default">Subtasks</label>
                        <span class="text-xs text-600 font-medium">{{ completedSubtasksCount() }} of {{ subtasks().length }} completed</span>
                    </div>
                    
                    <!-- Progress Bar -->
                    <div class="w-full bg-surface-ground border-round overflow-hidden mb-3" style="height: 6px;">
                        <div class="bg-primary h-full transition-all transition-duration-500" [style.width]="subtaskProgress() + '%'"></div>
                    </div>

                    <div class="flex flex-column gap-2">
                        <div *ngFor="let st of subtasks()" 
                             class="flex align-items-center justify-content-between p-2 border-1 border-default border-round hover:bg-surface-ground transition-colors cursor-pointer group">
                            <div class="flex align-items-center gap-3">
                                <i class="pi pi-check-square text-blue-500 text-sm"></i>
                                <span class="text-xs font-mono text-500">KAN-{{st.id}}</span>
                                <span class="text-sm font-medium" [class.line-through]="st.status === 'Completed'">{{ st.title }}</span>
                            </div>
                            <div class="flex align-items-center gap-2">
                                <span class="text-xs px-2 py-0 border-round font-bold uppercase" 
                                      [ngClass]="st.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'">
                                    {{ st.status }}
                                </span>
                                <p-button icon="pi pi-times" styleClass="p-button-text p-button-secondary p-button-xs opacity-0 group-hover:opacity-100" (onClick)="deleteSubtask(st.id)"></p-button>
                            </div>
                        </div>

                        <div class="mt-2">
                            <div class="flex gap-2" *ngIf="isAddingSubtask">
                                <input pInputText #stInput [(ngModel)]="newSubtaskTitle" [ngModelOptions]="{standalone: true}" class="w-full p-inputtext-sm bg-surface-ground border-default text-default" placeholder="What needs to be done?" (keyup.enter)="createSubtask()"/>
                                <p-button label="Add" size="small" (onClick)="createSubtask()"></p-button>
                                <p-button icon="pi pi-times" styleClass="p-button-text p-button-secondary" size="small" (onClick)="isAddingSubtask = false"></p-button>
                            </div>
                            <p-button *ngIf="!isAddingSubtask" label="Add subtask" icon="pi pi-plus" styleClass="p-button-text p-button-sm p-0 font-bold" (onClick)="isAddingSubtask = true"></p-button>
                        </div>
                    </div>
                </div>

                <!-- Attachments Section -->
                <div class="mt-4" *ngIf="issue">
                    <div class="flex justify-content-between align-items-center mb-2">
                        <label class="font-bold text-sm text-default font-bold">Attachments</label>
                        <p-button label="Add" icon="pi pi-plus" styleClass="p-button-text p-button-sm p-0 font-bold" (onClick)="triggerFileInput()"></p-button>
                        <input type="file" #fileInput class="hidden" (change)="onFileSelected($event)" multiple />
                    </div>

                    <div *ngIf="issue.attachments && issue.attachments.length > 0" class="grid m-0 gap-3">
                        <div *ngFor="let att of issue.attachments" 
                             class="col-12 md:col-5 lg:col-3 p-2 border-1 border-default border-round hover:bg-surface-ground transition-colors cursor-pointer group flex align-items-center gap-3 relative bg-surface-card">
                            <div class="w-3rem h-3rem border-round overflow-hidden flex-shrink-0 bg-surface-ground flex align-items-center justify-content-center">
                                <img *ngIf="isImage(att.type)" [src]="att.url" class="w-full h-full object-cover" />
                                <i *ngIf="!isImage(att.type)" [class]="getFileIcon(att.type)" class="text-xl text-600"></i>
                            </div>
                            <div class="flex flex-column min-w-0 flex-grow-1">
                                <span class="text-xs font-bold text-900 truncate" [title]="att.name">{{ att.name }}</span>
                                <span class="text-xs text-500">{{ formatFileSize(att.size) }}</span>
                            </div>
                            <p-button icon="pi pi-download" styleClass="p-button-text p-button-secondary p-button-xs opacity-0 group-hover:opacity-100"></p-button>
                            <p-button icon="pi pi-trash" styleClass="p-button-text p-button-danger p-button-xs opacity-0 group-hover:opacity-100" (onClick)="removeAttachment(att.id)"></p-button>
                        </div>
                    </div>
                    <div *ngIf="!issue.attachments || issue.attachments.length === 0" 
                         class="border-2 border-dashed border-default border-round p-4 text-center cursor-pointer hover:border-primary transition-colors"
                         (click)="triggerFileInput()">
                        <i class="pi pi-cloud-upload text-3xl text-400 mb-2"></i>
                        <p class="m-0 text-sm text-600">Click to upload files or drag and drop</p>
                    </div>
                </div>

                <!-- Linked Issues Section -->
                <div class="mt-4" *ngIf="issue">
                    <div class="flex justify-content-between align-items-center mb-2">
                        <label class="font-bold text-sm text-default font-bold">Linked Issues</label>
                        <p-button label="Link" icon="pi pi-link" styleClass="p-button-text p-button-sm p-0 font-bold" (onClick)="isAddingLink = true" *ngIf="!isAddingLink"></p-button>
                    </div>

                    <!-- Add Link UI -->
                    <div *ngIf="isAddingLink" class="bg-surface-ground p-3 border-round mb-3 flex flex-column gap-2 border-1 border-default">
                        <div class="flex gap-2">
                            <p-select [options]="linkTypes" [(ngModel)]="newLinkType" [ngModelOptions]="{standalone: true}" styleClass="w-12rem" placeholder="Relationship"></p-select>
                            <p-select [options]="availableIssuesForLinking()" [(ngModel)]="targetIssueId" [ngModelOptions]="{standalone: true}" optionLabel="title" optionValue="id" styleClass="flex-grow-1" placeholder="Search issue..." filter="true"></p-select>
                        </div>
                        <div class="flex gap-2 justify-content-end">
                            <p-button label="Add Link" size="small" (onClick)="addLink()" [disabled]="!targetIssueId"></p-button>
                            <p-button label="Cancel" styleClass="p-button-text p-button-secondary" size="small" (onClick)="isAddingLink = false"></p-button>
                        </div>
                    </div>

                    <div *ngIf="issue.links && issue.links.length > 0" class="flex flex-column gap-2 mb-3">
                        <div *ngFor="let link of issue.links" 
                             class="flex justify-content-between align-items-center p-2 border-round hover:bg-surface-ground transition-colors group">
                            <div class="flex align-items-center gap-3">
                                <span class="text-xs text-500 font-medium w-6rem">{{ link.type }}</span>
                                <div class="flex flex-column">
                                    <span class="text-sm font-bold text-blue-600 hover:underline cursor-pointer">{{ link.issueId }}</span>
                                    <span class="text-xs text-900 font-medium">{{ link.issueTitle }}</span>
                                </div>
                            </div>
                            <div class="flex align-items-center gap-3">
                                <span class="text-xs px-2 py-0 border-round font-bold uppercase" 
                                      [ngClass]="link.issueStatus === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'">
                                    {{ link.issueStatus }}
                                </span>
                                <p-button icon="pi pi-times" styleClass="p-button-text p-button-secondary p-button-xs opacity-0 group-hover:opacity-100" (onClick)="removeLink(link.id)"></p-button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Associated Pages Section -->
                <div class="mt-4" *ngIf="issue">
                    <div class="flex justify-content-between align-items-center mb-2">
                        <label class="font-bold text-sm text-default font-bold flex align-items-center gap-2">
                            <i class="pi pi-file-edit text-primary"></i>
                            Related Pages
                        </label>
                        <p-button label="Add Page" icon="pi pi-plus" styleClass="p-button-text p-button-sm p-0 font-bold" (onClick)="pageMenu.toggle($event)"></p-button>
                        <p-menu #pageMenu [model]="addPageMenuItems" [popup]="true" appendTo="body"></p-menu>
                    </div>

                    <div *ngIf="associatedPages().length > 0" class="flex flex-column gap-2 mb-3">
                        <div *ngFor="let page of associatedPages()" 
                             (click)="openPage(page.id)"
                             class="flex justify-content-between align-items-center p-2 border-round hover:bg-surface-ground transition-colors group cursor-pointer border-1 border-transparent hover:border-default">
                            <div class="flex align-items-center gap-3">
                                <i class="pi pi-file text-700"></i>
                                <div class="flex flex-column">
                                    <span class="text-sm font-bold text-900">{{ page.name }}</span>
                                    <span class="text-xs text-500">{{ page.updatedAt | date:'mediumDate' }}</span>
                                </div>
                            </div>
                            <i class="pi pi-chevron-right text-xs text-400"></i>
                        </div>
                    </div>
                </div>

                <!-- Activity / Comments Section -->
                <div class="mt-4">
                    <div class="flex align-items-center gap-3 border-bottom-1 border-default mb-3">
                        <span 
                            class="font-bold text-sm pb-2 cursor-pointer transition-colors"
                            [class.text-900]="activityFilter() === 'all'"
                            [class.text-600]="activityFilter() !== 'all'"
                            [class.border-bottom-2]="activityFilter() === 'all'"
                            [class.border-primary]="activityFilter() === 'all'"
                            (click)="activityFilter.set('all')">All Activity</span>
                        <span 
                            class="font-bold text-sm pb-2 cursor-pointer transition-colors"
                            [class.text-900]="activityFilter() === 'comments'"
                            [class.text-600]="activityFilter() !== 'comments'"
                            [class.border-bottom-2]="activityFilter() === 'comments'"
                            [class.border-primary]="activityFilter() === 'comments'"
                            (click)="activityFilter.set('comments')">Comments</span>
                        <span 
                            class="font-bold text-sm pb-2 cursor-pointer transition-colors"
                            [class.text-900]="activityFilter() === 'history'"
                            [class.text-600]="activityFilter() !== 'history'"
                            [class.border-bottom-2]="activityFilter() === 'history'"
                            [class.border-primary]="activityFilter() === 'history'"
                            (click)="activityFilter.set('history')">History</span>
                    </div>

                    <!-- Add Comment -->
                    <div class="flex gap-3 align-items-start mb-4">
                        <p-avatar [label]="getInitials(authService.currentUser()?.name)" shape="circle" size="large" styleClass="bg-primary text-white"></p-avatar>
                        <div class="flex-grow-1">
                            <textarea pTextarea [(ngModel)]="newComment" [ngModelOptions]="{standalone: true}" rows="2" class="w-full mb-2 bg-surface-ground border-default text-default" placeholder="Add a comment..."></textarea>
                            <div class="flex gap-2" *ngIf="newComment">
                                <p-button label="Save" size="small" (onClick)="addComment()"></p-button>
                                <p-button label="Cancel" styleClass="p-button-text p-button-secondary" size="small" (onClick)="newComment = ''"></p-button>
                            </div>
                        </div>
                    </div>

                    <!-- Activity Feed -->
                    <div class="flex flex-column gap-4">
                        <div *ngFor="let act of activities()" class="flex gap-3">
                            <p-avatar 
                                [label]="getInitials(act.user.name)" 
                                shape="circle" 
                                [styleClass]="act.type === 'comment' ? 'bg-primary text-white' : 'bg-gray-100 text-600'"></p-avatar>
                            
                            <div class="flex flex-column gap-1 w-full">
                                <div class="flex align-items-center gap-2">
                                    <span class="font-semibold text-sm">{{ act.user.name }}</span>
                                    <span class="text-xs text-500">{{ act.date | date:'medium' }}</span>
                                </div>
                                
                                <!-- Comment Template -->
                                <div *ngIf="act.type === 'comment'" class="text-900 line-height-3">
                                    {{ act.text }}
                                </div>

                                <!-- Change Template -->
                                <div *ngIf="act.type === 'change'" class="text-700 text-sm italic">
                                    changed <span class="font-bold">{{ act.change?.field }}</span> 
                                    from <span class="text-900 font-medium">"{{ act.change?.from || 'None' }}"</span> 
                                    to <span class="text-900 font-medium">"{{ act.change?.to || 'None' }}"</span>
                                </div>

                                <div class="flex gap-2 text-xs text-600 mt-1" *ngIf="act.type === 'comment'">
                                    <span class="cursor-pointer hover:underline">Edit</span>
                                    <span class="cursor-pointer hover:underline">Delete</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>

        <!-- RIGHT COLUMN: Sidebar -->
        <div class="col-12 md:col-4 p-4 border-left-1 border-default bg-surface-ground">
           <form [formGroup]="issueForm" class="flex flex-column gap-4">
                
                <!-- Status Dropdown -->
                <div class="field mb-4">
                    <label class="uppercase text-xs font-bold text-secondary block mb-2">Status</label>
                    <p-select [options]="statuses" formControlName="status" styleClass="w-full font-bold uppercase text-sm"></p-select>
                </div>

                <!-- Details Panel -->
                <div class="flex flex-column gap-3 border-1 border-default border-round bg-surface-card p-3">
                    <div class="flex justify-content-between align-items-center">
                         <span class="font-bold text-sm text-default">Details</span>
                         <i class="pi pi-chevron-down text-600"></i>
                    </div>
                    
                    <div class="grid m-0 align-items-center">
                        <div class="col-4 p-1 text-sm text-600">Assignee</div>
                        <div class="col-8 p-1 flex align-items-center gap-2 hover:bg-surface-ground border-round cursor-pointer p-1 -ml-1 transition-colors">
                             <p-avatar [label]="issueService.getUserInitials(issueForm.get('assigneeId')?.value)" shape="circle" styleClass="w-1.5rem h-1.5rem text-xs bg-primary text-white"></p-avatar>
                             <span class="text-sm text-900 font-medium">{{ getAssigneeName() }}</span>
                        </div>

                        <div class="col-4 p-1 text-sm text-600">Priority</div>
                         <div class="col-8 p-1">
                             <p-select 
                                [options]="priorities" 
                                formControlName="priority" 
                                optionLabel="label"
                                optionValue="value"
                                styleClass="w-full border-none p-0 h-2rem flex align-items-center"
                                class="text-sm">
                                <ng-template let-priority pTemplate="selectedItem">
                                    <div class="flex align-items-center gap-2" *ngIf="priority">
                                        <i [class]="priority.icon"></i>
                                        <span>{{priority.label}}</span>
                                    </div>
                                </ng-template>
                                <ng-template let-priority pTemplate="item">
                                    <div class="flex align-items-center gap-2">
                                        <i [class]="priority.icon"></i>
                                        <span>{{priority.label}}</span>
                                    </div>
                                </ng-template>
                            </p-select>
                         </div>
                        
                        <div class="col-4 p-1 text-sm text-600">Due date</div>
                        <div class="col-8 p-1">
                             <p-datepicker 
                                formControlName="dueDate" 
                                styleClass="w-full border-none p-0" 
                                inputStyleClass="border-none p-1 text-sm bg-transparent"
                                [showIcon]="false" 
                                placeholder="None"
                                appendTo="body"></p-datepicker>
                        </div>
                        
                        <div class="col-4 p-1 text-sm text-600">Type</div>
                         <div class="col-8 p-1">
                            <p-select 
                                [options]="types" 
                                formControlName="type" 
                                optionLabel="label"
                                optionValue="value"
                                optionDisabled="disabled"
                                styleClass="w-full border-none p-0 h-2rem flex align-items-center"
                                class="text-sm">
                                <ng-template let-type pTemplate="selectedItem">
                                    <div class="flex align-items-center gap-2" *ngIf="type">
                                        <i [class]="type.icon"></i>
                                        <span>{{type.label}}</span>
                                    </div>
                                </ng-template>
                                <ng-template let-type pTemplate="item">
                                    <div class="flex align-items-center gap-2">
                                        <i [class]="type.icon"></i>
                                        <span>{{type.label}}</span>
                                    </div>
                                </ng-template>
                            </p-select>
                         </div>

                         <div class="col-4 p-1 text-sm text-600">Labels</div>
                         <div class="col-8 p-1">
                             <input pInputText formControlName="labels" placeholder="Add labels..." class="w-full border-none p-1 text-sm h-2rem hover:bg-surface-ground border-round transition-colors bg-transparent text-default" />
                         </div>

                         <div class="col-4 p-1 text-sm text-600">Epic</div>
                         <div class="col-8 p-1">
                             <p-select 
                                [options]="epics()" 
                                formControlName="epicId" 
                                optionLabel="title" 
                                optionValue="id"
                                styleClass="w-full border-none p-0 h-2rem flex align-items-center"
                                placeholder="None"
                                [showClear]="true"
                                class="text-sm">
                                <ng-template let-epic pTemplate="selectedItem">
                                    <div *ngIf="epic" class="flex align-items-center">
                                        <p-tag [value]="epic.title" [style]="{backgroundColor: epic.color, color: '#fff', fontSize: '10px'}"></p-tag>
                                    </div>
                                </ng-template>
                                <ng-template let-epic pTemplate="item">
                                    <div class="flex align-items-center gap-2">
                                        <div [style.backgroundColor]="epic.color" class="w-1rem h-1rem border-round"></div>
                                        <span>{{epic.title}}</span>
                                    </div>
                                </ng-template>
                             </p-select>
                         </div>

                         <div class="col-4 p-1 text-sm text-600">Sprint</div>
                         <div class="col-8 p-1">
                             <p-select 
                                [options]="sprints()" 
                                formControlName="sprintId" 
                                optionLabel="name" 
                                optionValue="id"
                                styleClass="w-full border-none p-0 h-2rem flex align-items-center"
                                placeholder="None"
                                [showClear]="true"
                                class="text-sm">
                             </p-select>
                         </div>
                    </div>
                </div>

                <div class="text-xs text-secondary mt-auto pt-4">
                    <div class="flex align-items-center gap-2 mb-2 cursor-pointer hover:text-900">
                        <i class="pi pi-code"></i>
                        <span>Open with VS Code</span>
                    </div>
                    <div *ngIf="issue">Created {{ issue.createdAt | date:'medium' }}</div>
                    <div *ngIf="issue">Updated {{ issue.updatedAt | date:'medium' }}</div>
                </div>

                <!-- Footer Actions -->
                <div class="flex justify-content-end gap-2 mt-4">
                     <p-button label="Save" (onClick)="onSave()" [disabled]="issueForm.invalid"></p-button>
                </div>
            </form>
        </div>
      </div>
    </p-dialog>
  `
})
export class IssueDialogComponent implements OnInit {
  @Input() visible = false;

  private _issue: Issue | null = null;
  @Input()
  set issue(val: Issue | null | undefined) {
    this._issue = val || null;
    if (this._issue) {
      this.editMode = true;
      if (this.issueForm) {
        this.issueForm.patchValue({
          ...this._issue,
          labels: this._issue.labels ? this._issue.labels.join(', ') : ''
        });
      }
    } else {
      this.editMode = false;
      if (this.issueForm) {
        this.issueForm.reset({
          type: 'Task',
          priority: 'Medium',
          status: 'To Do',
          labels: ''
        });
      }
    }
  }
  get issue() { return this._issue; }

  @Input() projectId = '';
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() save = new EventEmitter<any>();

  public issueService = inject(IssueService);
  projectService = inject(ProjectService);
  authService = inject(AuthService);
  pageService = inject(PageService);
  router = inject(Router);

  associatedPages = computed(() => {
    if (!this.issue) return [];
    return this.pageService.getPagesByIssue(this.issue.id);
  });

  unlinkedPages = computed(() => {
    if (!this.issue) return [];
    return this.pageService.getUnlinkedPages(this.issue.id);
  });

  showCreatePageDialog = false;
  showLinkExistingDialog = false;
  pageToLink: string | null = null;

  addPageMenuItems: MenuItem[] = [
    { label: 'New Page', icon: 'pi pi-plus', command: () => this.showCreatePageDialog = true },
    { label: 'Link Existing', icon: 'pi pi-link', command: () => this.showLinkExistingDialog = true }
  ];

  createPage() {
    this.showCreatePageDialog = true;
  }

  onPageCreated(data: any) {
    if (!this.issue) return;
    const newPage = this.pageService.createPage({
      ...data,
      content: { blocks: [] },
      ownerId: this.authService.currentUser()?.id || '',
      projectId: this.projectService.currentProjectId(),
      issueId: this.issue.id,
      status: 'DRAFT'
    });
    this.visible = false;
    this.router.navigate(['/app/pages', newPage.id]);
  }

  linkSelectedPage() {
    if (this.issue && this.pageToLink) {
      this.pageService.linkPageToIssue(this.pageToLink, this.issue.id);
      this.showLinkExistingDialog = false;
      this.pageToLink = null;
    }
  }

  openPage(id: string) {
    this.visible = false;
    this.router.navigate(['/app/pages', id]);
  }

  issueForm: FormGroup;
  editMode = false;

  // Activity Stream logic
  newComment = '';
  activityFilter = signal<'all' | 'comments' | 'history'>('all');
  activities = computed(() => {
    if (!this.issue) return [];
    const all = this.issueService.getActivities(this.issue.id)();
    const filter = this.activityFilter();

    if (filter === 'comments') return all.filter(a => a.type === 'comment');
    if (filter === 'history') return all.filter(a => a.type === 'change');
    return all;
  });

  types = [
    { label: 'Story', value: 'Story', icon: 'pi pi-bookmark text-green-500' },
    { label: 'Task', value: 'Task', icon: 'pi pi-check-square text-blue-500' },
    { label: 'Bug', value: 'Bug', icon: 'pi pi-info-circle text-red-500' },
    { label: 'Subtask', value: 'Subtask', icon: 'pi pi-check-square text-blue-400' }
  ];

  priorities = [
    { label: 'Highest', value: 'Highest', icon: 'pi pi-angle-double-up text-red-700' },
    { label: 'High', value: 'High', icon: 'pi pi-arrow-up text-red-500' },
    { label: 'Medium', value: 'Medium', icon: 'pi pi-align-justify text-orange-500' },
    { label: 'Low', value: 'Low', icon: 'pi pi-arrow-down text-blue-500' },
    { label: 'Lowest', value: 'Lowest', icon: 'pi pi-angle-double-down text-blue-300' }
  ];

  epics = this.issueService.epics;
  sprints = this.issueService.sprints;
  issues = this.issueService.issues; // This access seems missing in the file view, usually injected service

  completedSubtasksCount = computed(() =>
    this.subtasks().filter(st => st.status === 'Done').length
  );

  // Update statuses array
  statuses = ['Backlog', 'To Do', 'In Progress', 'Done'];

  workflowService = inject(WorkflowService);

  constructor(private fb: FormBuilder) {
    this.issueForm = this.fb.group({
      title: ['', Validators.required],
      type: ['Task', Validators.required],
      priority: ['Medium', Validators.required],
      status: ['To Do', Validators.required],
      assigneeId: [null],
      epicId: [null],
      sprintId: [null],
      dueDate: [null],
      description: [''],
      labels: [[]]
    });
  }

  ngOnInit() {
    // Filter types based on rules - User can only create Bug or Story initially if no parent
    // If we are in "Create Subtask" mode (which uses a different flow usually, but if this dialog is used...)
    // The dialog seems to be general purpose.
    // Let's restricting the dropdown.
    this.types = this.types.map(t => ({
      ...t,
      disabled: !this.workflowService.canCreateIssue(t.value, this.issue?.parentId).allowed
    }));
  }

  onHide() {
    this.visibleChange.emit(false);
  }

  onCancel() {
    this.visible = false;
    this.visibleChange.emit(false);
  }

  onSave() {
    if (this.issueForm.valid) {
      const formValue = this.issueForm.value;
      const pid = this.projectId || this.projectService.currentProjectId();

      // Convert labels string to array
      let labels = formValue.labels;
      if (typeof labels === 'string') {
        labels = labels.split(',').map(l => l.trim()).filter(l => l !== '');
      }

      this.save.emit({ ...formValue, labels, projectId: pid });
      this.visible = false;
      this.visibleChange.emit(false);
    }
  }

  addComment() {
    if (this.newComment.trim() && this.issue) {
      this.issueService.addComment(this.issue.id, this.newComment);
      this.newComment = '';
    }
  }

  // Subtasks logic
  isAddingSubtask = false;
  newSubtaskTitle = '';

  subtasks = computed(() => {
    if (!this.issue) return [];
    return this.issueService.issues().filter(i => i.parentId === this.issue?.id);
  });

  subtaskProgress = computed(() => {
    const total = this.subtasks().length;
    if (total === 0) return 0;
    return Math.round((this.completedSubtasksCount() / total) * 100);
  });

  createSubtask() {
    if (this.newSubtaskTitle.trim() && this.issue) {
      this.issueService.createIssue({
        projectId: this.projectId,
        title: this.newSubtaskTitle,
        type: 'Subtask',
        priority: 'Medium',
        status: 'To Do',
        parentId: this.issue.id
      });
      this.newSubtaskTitle = '';
      this.isAddingSubtask = false;
    }
  }

  deleteSubtask(id: string) {
    this.issueService.deleteIssue(id);
  }

  // Linking logic
  isAddingLink = false;
  newLinkType: 'blocks' | 'relates to' | 'duplicates' = 'relates to';
  targetIssueId: string | null = null;
  linkTypes = [
    { label: 'Blocks', value: 'blocks' },
    { label: 'Relates to', value: 'relates to' },
    { label: 'Duplicates', value: 'duplicates' }
  ];

  availableIssuesForLinking = computed(() => {
    return this.issueService.issues().filter(i => i.id !== this.issue?.id);
  });

  addLink() {
    if (this.issue && this.targetIssueId) {
      this.issueService.linkIssues(this.issue.id, this.targetIssueId, this.newLinkType);
      this.isAddingLink = false;
      this.targetIssueId = null;
    }
  }

  removeLink(linkId: string) {
    if (this.issue) {
      this.issueService.removeLink(this.issue.id, linkId);
    }
  }

  // Attachments logic
  triggerFileInput() {
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (input) input.click();
  }

  onFileSelected(event: any) {
    const files = event.target.files as FileList;
    if (files && this.issue) {
      Array.from(files).forEach(file => {
        this.issueService.addAttachment(this.issue!.id, {
          name: file.name,
          size: file.size,
          type: file.type,
          url: file.type.startsWith('image/') ? URL.createObjectURL(file) : '#'
        });
      });
    }
    // Reset input
    event.target.value = '';
  }

  removeAttachment(id: string) {
    if (this.issue) {
      this.issueService.removeAttachment(this.issue.id, id);
    }
  }

  isImage(type: string): boolean {
    return type.startsWith('image/');
  }

  getFileIcon(type: string): string {
    if (type.includes('pdf')) return 'pi pi-file-pdf';
    if (type.includes('word') || type.includes('officedocument')) return 'pi pi-file-word';
    if (type.includes('excel') || type.includes('spreadsheet')) return 'pi pi-file-excel';
    if (type.includes('zip') || type.includes('archive')) return 'pi pi-file-archive';
    return 'pi pi-file';
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  getInitials(name: string | undefined): string {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  getAssigneeName(): string {
    const assigneeId = this.issueForm.get('assigneeId')?.value;
    if (!assigneeId) return 'Unassigned';
    const user = this.issueService.users().find(u => u.id === assigneeId);
    return user ? user.name : 'Unknown User';
  }
}
