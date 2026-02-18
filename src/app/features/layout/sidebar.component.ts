import { Component, inject, signal, computed, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SelectModule } from 'primeng/select';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { FormsModule } from '@angular/forms';
import { WorkspaceService } from '../../core/services/workspace.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, SelectModule, FormsModule, DialogModule, ButtonModule, InputTextModule, TooltipModule],
  template: `
    <div class="h-full flex flex-column bg-surface-ground border-right-1 border-default transition-all transition-duration-300 relative z-5" 
         [style.width]="sidebarWidth()">
      
      <!-- Project Branding (Click to Toggle) -->
      <div class="p-3 mb-2 transition-colors relative group">
        <div class="flex align-items-center gap-3 cursor-pointer hover:bg-surface-card border-round p-2 transition-all transition-duration-200"
             (click)="toggleCollapse()"
             [ngClass]="{'justify-content-center': !isExpanded()}">
          
          <div class="relative" (mouseenter)="onIconMouseEnter()" (mouseleave)="onIconMouseLeave()">
             <div class="flex-shrink-0 w-2rem h-2rem bg-primary border-round flex align-items-center justify-content-center text-white transition-opacity transition-duration-200"
                  [ngClass]="{'opacity-0': isIconHovered() && !isExpanded()}">
                <i class="pi pi-sparkles text-lg"></i>
             </div>
             <!-- Toggle Icon (Visible on Hover when Collapsed) -->
             <div class="absolute top-0 left-0 w-2rem h-2rem flex align-items-center justify-content-center text-primary bg-surface-card border-round shadow-1 cursor-pointer transition-opacity transition-duration-200"
                  *ngIf="!isExpanded()"
                  [ngClass]="{'opacity-0': !isIconHovered(), 'opacity-100': isIconHovered()}">
                <i class="pi pi-angle-double-right"></i>
             </div>
          </div>

          <div class="flex flex-column white-space-nowrap overflow-hidden" *ngIf="isExpanded()">
              <span class="font-bold text-default line-height-1">Jupiter</span>
              <span class="text-xs text-secondary font-medium">Software project</span>
          </div>

          <!-- Toggle Icon for Expanded State -->
           <div *ngIf="isExpanded()" 
                class="ml-auto flex align-items-center justify-content-center w-2rem h-2rem text-secondary hover:text-default hover:bg-surface-200 border-round cursor-pointer transition-colors"
                (click)="toggleCollapse(); $event.stopPropagation()">
               <i class="pi pi-angle-double-left"></i>
           </div>
        </div>
      </div>

      <div class="flex-grow-1 overflow-y-auto px-2 mt-2" [class.overflow-x-hidden]="!isExpanded()">
        <div class="text-xs font-bold text-secondary mb-2 px-2 uppercase white-space-nowrap overflow-hidden" *ngIf="isExpanded()">Planning</div>
        <div class="border-bottom-1 border-default mb-2 mx-2" *ngIf="!isExpanded()"></div>
        
        <a routerLink="/app/dashboard" routerLinkActive="bg-surface-card text-default shadow-1 font-bold" [pTooltip]="!isExpanded() ? 'Dashboard' : ''" tooltipPosition="right"
           class="flex align-items-center py-2 border-round text-secondary hover:bg-surface-200 dark:hover:bg-white-alpha-5 cursor-pointer no-underline transition-all transition-duration-200 mb-1"
           [ngClass]="{'justify-content-center px-2': !isExpanded(), 'px-3': isExpanded()}">
          <i class="pi pi-home text-lg" [ngClass]="{'mr-3': isExpanded()}"></i>
          <span class="font-medium white-space-nowrap" *ngIf="isExpanded()">Dashboard</span>
        </a>

        <a routerLink="/app/inbox" routerLinkActive="bg-surface-card text-default shadow-1 font-bold" [pTooltip]="!isExpanded() ? 'Inbox' : ''" tooltipPosition="right"
           class="flex align-items-center py-2 border-round text-secondary hover:bg-surface-200 dark:hover:bg-white-alpha-5 cursor-pointer no-underline transition-all transition-duration-200 mb-1"
           [ngClass]="{'justify-content-center px-2': !isExpanded(), 'px-3': isExpanded()}">
          <i class="pi pi-inbox text-lg" [ngClass]="{'mr-3': isExpanded()}"></i>
          <span class="font-medium white-space-nowrap" *ngIf="isExpanded()">Inbox</span>
        </a>

        <a routerLink="/app/backlog" routerLinkActive="bg-surface-card text-default shadow-1 font-bold" [pTooltip]="!isExpanded() ? 'Backlog' : ''" tooltipPosition="right"
           class="flex align-items-center py-2 border-round text-secondary hover:bg-surface-200 dark:hover:bg-white-alpha-5 cursor-pointer no-underline transition-all transition-duration-200 mb-1"
           [ngClass]="{'justify-content-center px-2': !isExpanded(), 'px-3': isExpanded()}">
          <i class="pi pi-server text-lg" [ngClass]="{'mr-3': isExpanded()}"></i>
          <span class="font-medium white-space-nowrap" *ngIf="isExpanded()">Backlog</span>
        </a>
        
        <a routerLink="/app/board" routerLinkActive="bg-surface-card text-default shadow-1 font-bold" [pTooltip]="!isExpanded() ? 'Board' : ''" tooltipPosition="right"
           class="flex align-items-center py-2 border-round text-secondary hover:bg-surface-200 dark:hover:bg-white-alpha-5 cursor-pointer no-underline transition-all transition-duration-200 mb-1"
           [ngClass]="{'justify-content-center px-2': !isExpanded(), 'px-3': isExpanded()}">
          <i class="pi pi-clone text-lg" [ngClass]="{'mr-3': isExpanded()}"></i>
          <span class="font-medium white-space-nowrap" *ngIf="isExpanded()">Board</span>
        </a>

        <a routerLink="/app/issues" routerLinkActive="bg-surface-card text-default shadow-1 font-bold" [pTooltip]="!isExpanded() ? 'List' : ''" tooltipPosition="right"
           class="flex align-items-center py-2 border-round text-secondary hover:bg-surface-200 dark:hover:bg-white-alpha-5 cursor-pointer no-underline transition-all transition-duration-200 mb-1"
           [ngClass]="{'justify-content-center px-2': !isExpanded(), 'px-3': isExpanded()}">
          <i class="pi pi-list text-lg" [ngClass]="{'mr-3': isExpanded()}"></i>
          <span class="font-medium white-space-nowrap" *ngIf="isExpanded()">List</span>
        </a>

        <div class="border-top-1 border-default my-2 mx-2"></div>
        
        <div class="text-xs font-bold text-secondary mb-2 px-2 uppercase white-space-nowrap overflow-hidden" *ngIf="isExpanded()">Features</div>

        <a routerLink="/app/timeline" routerLinkActive="bg-surface-card text-default shadow-1 font-bold" [pTooltip]="!isExpanded() ? 'Timeline' : ''" tooltipPosition="right"
           class="flex align-items-center py-2 border-round text-secondary hover:bg-surface-200 dark:hover:bg-white-alpha-5 cursor-pointer no-underline transition-all transition-duration-200 mb-1"
           [ngClass]="{'justify-content-center px-2': !isExpanded(), 'px-3': isExpanded()}">
          <i class="pi pi-chart-line text-lg" [ngClass]="{'mr-3': isExpanded()}"></i>
          <span class="font-medium white-space-nowrap" *ngIf="isExpanded()">Timeline</span>
        </a>
        <a routerLink="/app/pages" routerLinkActive="bg-surface-card text-default shadow-1 font-bold" [pTooltip]="!isExpanded() ? 'Pages' : ''" tooltipPosition="right"
           class="flex align-items-center py-2 border-round text-secondary hover:bg-surface-200 dark:hover:bg-white-alpha-5 cursor-pointer no-underline transition-all transition-duration-200 mb-1"
           [ngClass]="{'justify-content-center px-2': !isExpanded(), 'px-3': isExpanded()}">
          <i class="pi pi-file text-lg" [ngClass]="{'mr-3': isExpanded()}"></i>
          <span class="font-medium white-space-nowrap" *ngIf="isExpanded()">Pages</span>
        </a>
        <a routerLink="/app/code" routerLinkActive="bg-surface-card text-default shadow-1 font-bold" [pTooltip]="!isExpanded() ? 'Code' : ''" tooltipPosition="right"
           class="flex align-items-center py-2 border-round text-secondary hover:bg-surface-200 dark:hover:bg-white-alpha-5 cursor-pointer no-underline transition-all transition-duration-200 mb-1"
           [ngClass]="{'justify-content-center px-2': !isExpanded(), 'px-3': isExpanded()}">
            <i class="pi pi-code text-lg" [ngClass]="{'mr-3': isExpanded()}"></i>
            <span class="font-medium white-space-nowrap" *ngIf="isExpanded()">Code</span>
          </a>

        <a routerLink="/app/forms" routerLinkActive="bg-surface-card text-default shadow-1 font-bold" [pTooltip]="!isExpanded() ? 'Forms' : ''" tooltipPosition="right"
           class="flex align-items-center py-2 border-round text-secondary hover:bg-surface-200 dark:hover:bg-white-alpha-5 cursor-pointer no-underline transition-all transition-duration-200 mb-1"
           [ngClass]="{'justify-content-center px-2': !isExpanded(), 'px-3': isExpanded()}">
            <i class="pi pi-list-check text-lg" [ngClass]="{'mr-3': isExpanded()}"></i>
            <span class="font-medium white-space-nowrap" *ngIf="isExpanded()">Forms</span>
          </a>

        <a routerLink="/app/notifications" routerLinkActive="bg-surface-card text-default shadow-1 font-bold" [pTooltip]="!isExpanded() ? 'Notifications' : ''" tooltipPosition="right"
           class="flex align-items-center py-2 border-round text-secondary hover:bg-surface-200 dark:hover:bg-white-alpha-5 cursor-pointer no-underline transition-all transition-duration-200 mb-1"
           [ngClass]="{'justify-content-center px-2': !isExpanded(), 'px-3': isExpanded()}">
           <div class="relative flex align-items-center">
                <i class="pi pi-bell text-lg" [ngClass]="{'mr-3': isExpanded()}"></i>
                <span *ngIf="!isExpanded() && notificationService.unreadCount() > 0" class="absolute top-0 right-0 w-0.5rem h-0.5rem border-circle bg-red-500 transform translate-x-50 -translate-y-50"></span>
           </div>
           <div class="flex align-items-center justify-content-between flex-grow-1" *ngIf="isExpanded()">
                <span class="font-medium white-space-nowrap">Notifications</span>
                <span *ngIf="notificationService.unreadCount() > 0" class="bg-red-500 text-white text-xs font-bold px-2 border-round-2xl">{{ notificationService.unreadCount() }}</span>
           </div>
        </a>
      </div>

      <!-- Bottom Profile Section -->
      <div class="p-3 border-top-1 border-default mt-auto">
         <div class="flex align-items-center gap-3 cursor-pointer hover:bg-surface-card border-round p-2 transition-colors"
              [ngClass]="{'justify-content-center p-0': !isExpanded()}">
            <div class="w-2rem h-2rem border-circle bg-primary-50 dark:bg-primary-900/20 flex align-items-center justify-content-center text-primary font-bold">
                {{ userInitials() }}
            </div>
            <div class="flex flex-column white-space-nowrap overflow-hidden" *ngIf="isExpanded()">
                <span class="text-sm font-bold text-default">{{ authService.currentUser()?.name }}</span>
                <span class="text-xs text-secondary truncate">{{ authService.currentUser()?.email }}</span>
            </div>
         </div>
         <div class="mt-2" *ngIf="isExpanded()">
            <p-button label="Workspace Settings" styleClass="p-button-text p-button-sm p-button-secondary w-full text-left justify-content-start py-1" icon="pi pi-cog" (onClick)="showSettings = true"></p-button>
         </div>
      </div>

       <p-dialog header="Workspace Settings" [(visible)]="showSettings" [modal]="true" [style]="{width: '500px'}" [draggable]="false" [resizable]="false">
            <div class="flex flex-column gap-4 py-2">
                <div>
                   <label class="font-bold block mb-2 text-default">Theme Preference</label>
                   <div class="flex gap-4">
                       <div class="border-2 border-transparent hover:border-default border-round p-3 cursor-pointer bg-surface-ground text-default flex flex-column align-items-center gap-2 w-6rem" (click)="setTheme('light')" style="color: #0f172a;">
                          <i class="pi pi-sun text-2xl "></i>
                          <span class="text-sm font-bold ">Light</span>
                       </div>
                       <div class="border-2 border-transparent hover:border-default border-round p-3 cursor-pointer bg-surface-ground text-default flex flex-column align-items-center gap-2 w-6rem" (click)="setTheme('dark')">
                          <i class="pi pi-moon text-2xl"></i>
                          <span class="text-sm">Dark</span>
                       </div>
                   </div>
                </div>
                
                <div class="flex flex-column gap-2">
                    <label class="font-bold block mb-2 text-default">Workspace Name</label>
                     <input pInputText [value]="workspaceService.activeWorkspace().name" class="w-full bg-surface-ground border-default text-default" />
                </div>

                <div class="flex flex-column gap-2">
                    <label class="font-bold block mb-2 text-default">Check Workspaces</label>
                    <div *ngFor="let ws of workspaceService.workspaces()" class="flex align-items-center justify-content-between p-2 hover:bg-surface-card border-round cursor-pointer transition-colors" (click)="workspaceService.switchWorkspace(ws.id); showSettings = false">
                        <span class="text-sm font-medium text-default">{{ ws.name }}</span>
                        <i class="pi pi-check text-primary" *ngIf="workspaceService.activeWorkspaceId() === ws.id"></i>
                    </div>
                    <div class="flex align-items-center justify-content-between p-2 hover:bg-surface-card border-round cursor-pointer transition-colors text-primary" (click)="createWorkspace(); showSettings = false">
                        <span class="text-sm font-bold">Create New Workspace</span>
                        <i class="pi pi-plus"></i>
                    </div>
                </div>
            </div>
            <ng-template pTemplate="footer">
                <p-button label="Close" (onClick)="showSettings = false" styleClass="p-button-text"></p-button>
            </ng-template>
       </p-dialog>
       
       <p-dialog header="Create Workspace" [(visible)]="showCreateWorkspaceDialog" [modal]="true" [style]="{width: '400px'}">
        <div class="flex flex-column gap-3 mt-2">
            <div class="flex flex-column gap-2">
                <label class="font-bold">Workspace Name</label>
                <input pInputText [(ngModel)]="newWorkspaceName" placeholder="Enter name" (keydown.enter)="saveWorkspace()" />
            </div>
        </div>
        <ng-template pTemplate="footer">
            <p-button label="Cancel" styleClass="p-button-text" (onClick)="showCreateWorkspaceDialog = false"></p-button>
            <p-button label="Create" (onClick)="saveWorkspace()" [disabled]="!newWorkspaceName.trim()"></p-button>
        </ng-template>
    </p-dialog>
    </div>
  `
})
export class SidebarComponent implements OnInit {
  workspaceService = inject(WorkspaceService);
  authService = inject(AuthService);
  notificationService = inject(NotificationService);
  collapsed = signal(true);

  ngOnInit() {
    this.checkScreenSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.checkScreenSize();
  }

  private checkScreenSize() {
    if (window.innerWidth < 992) {
      this.collapsed.set(true);
    }
    // On larger screens, we do NOT auto-expand anymore, consistent with overlay behavior.
    // User must interact to expand.
  }

  showSettings = false;

  userInitials = computed(() => {
    const user = this.authService.currentUser();
    if (!user || !user.name) return 'U';
    return user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().substring(0, 2);
  });

  setTheme(theme: 'light' | 'dark') {
    const element = document.querySelector('html');
    if (theme === 'dark') {
      element?.classList.add('dark');
      element?.classList.remove('light');
      localStorage.setItem('theme', 'dark');
    } else {
      element?.classList.remove('dark');
      element?.classList.add('light');
      localStorage.setItem('theme', 'light');
    }
  }

  showCreateWorkspaceDialog = false;
  newWorkspaceName = '';

  isExpanded = computed(() => !this.collapsed());

  sidebarWidth = computed(() => this.isExpanded() ? '16rem' : '4rem');

  toggleCollapse() {
    this.collapsed.update(v => !v);
  }

  isIconHovered = signal(false);

  onIconMouseEnter() {
    if (!this.isExpanded()) {
      this.isIconHovered.set(true);
    }
  }

  onIconMouseLeave() {
    this.isIconHovered.set(false);
  }

  createWorkspace() {
    this.newWorkspaceName = '';
    this.showCreateWorkspaceDialog = true;
  }

  saveWorkspace() {
    if (this.newWorkspaceName.trim()) {
      this.workspaceService.createWorkspace({
        name: this.newWorkspaceName,
        key: this.newWorkspaceName.substring(0, 3).toUpperCase(),
        ownerId: 'u1',
        description: 'New Workspace'
      });
      this.showCreateWorkspaceDialog = false;
    }
  }
}
