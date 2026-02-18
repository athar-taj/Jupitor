import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { AvatarModule } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { WorkspaceService } from '../../core/services/workspace.service';
import { NotificationService } from '../../core/services/notification.service';
import { WorkflowService } from '../../core/services/workflow.service';

import { AvatarGroupModule } from 'primeng/avatargroup';

@Component({
    selector: 'app-settings',
    standalone: true,
    imports: [CommonModule, ButtonModule, CardModule, AvatarModule, BadgeModule, ToggleButtonModule, FormsModule, AvatarGroupModule],
    template: `
    <div class="p-4 h-full flex flex-column gap-4">
      <h1 class="text-3xl font-bold m-0 text-900">Settings</h1>
      
      <div class="grid">
          <!-- Personal Settings -->
          <div class="col-12 md:col-6 lg:col-4">
              <p-card styleClass="h-full">
                  <ng-template pTemplate="header">
                      <div class="h-6rem bg-primary-50 flex align-items-center justify-content-center">
                          <p-avatar [label]="initials" size="large" shape="circle" styleClass="bg-primary text-white text-xl"></p-avatar>
                      </div>
                  </ng-template>
                  <div class="font-bold text-xl mb-3">Personal Profile</div>
                  <div class="flex flex-column gap-2 mb-4">
                      <div class="font-bold text-900">{{ user()?.name }}</div>
                      <div class="text-600">{{ user()?.email }}</div>
                  </div>
                  <p-button label="Edit Profile" icon="pi pi-pencil" styleClass="p-button-outlined w-full"></p-button>
              </p-card>
          </div>

          <!-- Workspace Settings -->
          <div class="col-12 md:col-6 lg:col-8">
              <p-card styleClass="h-full">
                   <ng-template pTemplate="title">
                       <div class="flex justify-content-between">
                           <span>Workspace Settings</span>
                           <span class="text-sm font-normal text-600 bg-gray-100 px-2 py-1 border-round">{{ activeWorkspace()?.key }}</span>
                       </div>
                   </ng-template>
                   <ng-template pTemplate="subtitle">
                        Manage members and preferences for {{ activeWorkspace()?.name }}
                   </ng-template>
                   
                   <div class="flex flex-column gap-4 mt-3">
                       <div class="border-1 border-200 border-round p-3">
                           <div class="font-bold mb-2">Members</div>
                           <div class="flex align-items-center gap-2">
                               <p-avatar-group>
                                   <p-avatar *ngFor="let member of activeWorkspace()?.members" icon="pi pi-user" shape="circle" styleClass="bg-gray-200"></p-avatar>
                               </p-avatar-group>
                               <p-button icon="pi pi-plus" styleClass="p-button-rounded p-button-text p-button-sm"></p-button>
                           </div>
                       </div>
                       
                       <div class="border-1 border-200 border-round p-3">
                           <div class="font-bold mb-2">Workflow Configuration</div>
                           <div class="text-sm text-600 mb-3">Custom rules for this workspace</div>
                           <div class="flex flex-wrap gap-2">
                               <div *ngFor="let rule of workflowService.getRules()()" class="flex align-items-center gap-2 bg-surface-50 p-2 border-round">
                                   <span class="font-medium text-sm">{{ rule.name }}</span>
                                   <p-badge [severity]="rule.enabled ? 'success' : 'warn'" [value]="rule.enabled ? 'On' : 'Off'"></p-badge>
                               </div>
                           </div>
                       </div>

                       <div class="border-1 border-200 border-round p-3 bg-surface-50 flex align-items-center justify-content-center text-center p-5">
                            <i class="pi pi-lock text-4xl text-400 mb-2"></i>
                            <div class="font-bold text-600 pr-2">Advanced Settings  </div>
                       </div>
                   </div>
              </p-card>
          </div>
      </div>
    </div>
  `
})
export class SettingsComponent {
    authService = inject(AuthService);
    workspaceService = inject(WorkspaceService);
    notificationService = inject(NotificationService);
    workflowService = inject(WorkflowService);

    user = this.authService.currentUser;
    activeWorkspace = this.workspaceService.activeWorkspace;

    get initials() {
        const name = this.user()?.name || '';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    }
}
