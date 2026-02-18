import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TableModule } from 'primeng/table';
import { CheckboxModule } from 'primeng/checkbox';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { AvatarModule } from 'primeng/avatar';
import { FormsModule } from '@angular/forms';

import { IssueService } from '../../core/services/issue.service';
import { AuthService } from '../../core/services/auth.service';
import { ProjectService } from '../../core/services/project.service';
import { Issue } from '../../core/models/issue.model';

@Component({
    selector: 'app-inbox',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        TableModule,
        CheckboxModule,
        TagModule,
        ButtonModule,
        TooltipModule,
        AvatarModule,
        FormsModule
    ],
    template: `
    <div class="h-full flex flex-column bg-surface-ground transition-colors duration-200 p-4">
      <!-- Header -->
      <!-- Header -->
      <div class="flex flex-column sm:flex-row justify-content-between align-items-start sm:align-items-center mb-4 gap-3">
        <div>
           <h1 class="text-2xl font-bold m-0 text-default">Inbox</h1>
           <p class="text-secondary mt-1">Issues assigned to you that need attention.</p>
        </div>
        <div class="flex gap-2 w-full sm:w-auto">
            <p-button icon="pi pi-check-square" label="Mark all read" styleClass="p-button-text p-button-sm p-button-secondary flex-1 sm:flex-none justify-content-center"></p-button>
            <p-button icon="pi pi-filter" styleClass="p-button-text p-button-icon-only p-button-secondary"></p-button>
        </div>
      </div>

      <!-- Content -->
      <div class="flex-1 overflow-auto bg-surface-card border-round-xl border-1 border-default">
        <ng-container *ngIf="myIssues().length > 0; else emptyState">
            <p-table [value]="myIssues()" styleClass="p-datatable-sm w-full" [rowHover]="true">
                <ng-template pTemplate="header">
                    <tr>
                        <th style="width: 3rem"></th>
                        <th class="hidden sm:table-cell">ID</th>
                        <th>Title</th>
                        <th class="hidden md:table-cell">Project</th>
                        <th class="hidden sm:table-cell">Status</th>
                        <th>Priority</th>
                        <th class="hidden md:table-cell">Due Date</th>
                    </tr>
                </ng-template>
                <ng-template pTemplate="body" let-issue>
                    <tr class="cursor-pointer hover:bg-surface-100 dark:hover:bg-surface-ground transition-colors text-sm">
                        <td class="text-center">
                            <p-checkbox [binary]="true"></p-checkbox>
                        </td>
                        <td class="text-secondary font-mono text-xs hidden sm:table-cell">{{ issue.id }}</td>
                        <td>
                            <div class="font-medium text-default white-space-normal line-height-2 max-w-12rem sm:max-w-full">{{ issue.title }}</div>
                        </td>
                         <td class="hidden md:table-cell">
                            <div class="flex align-items-center gap-2">
                                <p-tag [value]="getProjectKey(issue.projectId)" styleClass="bg-surface-ground text-secondary border-1 border-default text-xs"></p-tag>
                            </div>
                        </td>
                        <td class="hidden sm:table-cell">
                            <p-tag [value]="issue.status" [severity]="getStatusSeverity(issue.status)" styleClass="text-xs"></p-tag>
                        </td>
                        <td>
                            <i class="pi" 
                               [ngClass]="{
                                  'pi-arrow-up text-red-500': issue.priority === 'High' || issue.priority === 'Urgent',
                                  'pi-minus text-blue-500': issue.priority === 'Medium',
                                  'pi-arrow-down text-gray-500': issue.priority === 'Low'
                               }"
                               [pTooltip]="issue.priority"
                            ></i>
                        </td>
                        <td class="text-secondary text-xs hidden md:table-cell">
                            <span *ngIf="issue.dueDate" [ngClass]="{'text-red-500 font-bold': isOverdue(issue.dueDate)}">
                                {{ issue.dueDate | date:'MMM d' }}
                            </span>
                        </td>
                    </tr>
                </ng-template>
            </p-table>
        </ng-container>

        <ng-template #emptyState>
            <div class="h-full flex flex-column align-items-center justify-content-center text-center p-8 text-secondary">
                <div class="w-4rem h-4rem bg-surface-ground border-circle flex align-items-center justify-content-center mb-3">
                    <i class="pi pi-inbox text-2xl"></i>
                </div>
                <div class="text-xl font-bold text-default mb-2">All caught up!</div>
                <p class="m-0 max-w-20rem">You have no assigned issues requiring attention right now.</p>
                <div class="flex gap-2 mt-4">
                    <p-button label="Go to Backlog" icon="pi pi-list" styleClass="p-button-outlined"></p-button>
                </div>
            </div>
        </ng-template>
      </div>
    </div>
  `,
    styles: [`
    :host {
        display: block;
        height: 100%;
    }
  `]
})
export class InboxComponent {
    issueService = inject(IssueService);
    authService = inject(AuthService);
    projectService = inject(ProjectService);

    currentUser = this.authService.currentUser;

    // Filter: Assigned to me AND not Done
    myIssues = computed(() => {
        const userId = this.currentUser()?.id;
        if (!userId) return [];

        return this.issueService.issues()
            .filter(issue => issue.assigneeId === userId && issue.status !== 'Done')
            .sort((a, b) => {
                // Sort by due date (asc) then priority (desc)
                if (a.dueDate && !b.dueDate) return -1;
                if (!a.dueDate && b.dueDate) return 1;
                if (a.dueDate && b.dueDate) return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
                return 0; // Fallback to other sort if needed
            });
    });

    getProjectKey(projectId: string): string {
        const project = this.projectService.getAllProjects().find(p => p.id === projectId);
        return project ? project.key : 'UNK';
    }

    getStatusSeverity(status: string): "success" | "secondary" | "info" | "warn" | "danger" | "contrast" | undefined {
        switch (status.toLowerCase()) {
            case 'done': return 'success';
            case 'in progress': return 'info';
            case 'to do': return 'secondary';
            case 'blocked': return 'danger';
            default: return 'secondary';
        }
    }

    isOverdue(date: Date): boolean {
        return new Date(date).getTime() < new Date().getTime();
    }
}
