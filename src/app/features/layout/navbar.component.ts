import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MenuModule } from 'primeng/menu';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { ProjectService } from '../../core/services/project.service';
import { AuthService } from '../../core/services/auth.service';
import { MenuItem } from 'primeng/api';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { WorkspaceService } from '../../core/services/workspace.service';
import { NotificationService } from '../../core/services/notification.service';
import { IssueService } from '../../core/services/issue.service';
import { PopoverModule } from 'primeng/popover';
import { BadgeModule } from 'primeng/badge';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, AvatarModule, ButtonModule, InputTextModule, MenuModule, IconFieldModule, InputIconModule, SelectModule, FormsModule, PopoverModule, BadgeModule],
  template: `
    <div class="h-4rem px-2 md:px-4 flex align-items-center justify-content-between bg-surface-card border-bottom-1 border-default transition-colors transition-duration-300">
      <!-- Left: Project Switcher -->
      <div class="flex align-items-center gap-2">
         <!-- Project Switcher -->
         <p-select 
            [options]="projectService.projects()" 
            [(ngModel)]="projectService.currentProjectId" 
            optionLabel="name" 
            optionValue="id"
            placeholder="Select Project"
            styleClass="border-none shadow-none font-bold text-lg p-0 bg-transparent text-default">
            <ng-template pTemplate="selectedItem" let-selectedOption>
                <div class="flex align-items-center gap-2">
                    <span class="font-bold text-lg text-default">{{ selectedOption?.name }}</span>
                    <span class="text-xs font-medium text-secondary bg-surface-ground px-2 py-1 border-round uppercase">{{ selectedOption?.key }}</span>
                </div>
            </ng-template>
            <ng-template pTemplate="item" let-option>
                <div class="flex flex-column">
                    <span class="font-bold">{{ option.name }}</span>
                    <span class="text-xs text-500">{{ option.key }} - {{ option.category }}</span>
                </div>
            </ng-template>
        </p-select>
      </div>

      <!-- Right: Global Actions & Search & Profile -->
      <div class="flex align-items-center gap-2 md:gap-3">
        
        <p-button [icon]="isDarkMode ? 'pi pi-sun' : 'pi pi-moon'" 
                  [text]="true" 
                  [rounded]="true" 
                  [style]="{ transition: 'transform 0.5s', transform: isDarkMode ? 'rotate(180deg)' : 'rotate(0deg)' }"
                  (onClick)="toggleTheme()"></p-button>
        
        <p-button label="Create" icon="pi pi-plus" (onClick)="createIssue()" styleClass="p-button-sm hidden sm:flex"></p-button>
        <p-button icon="pi pi-plus" (onClick)="createIssue()" styleClass="p-button-rounded p-button-text sm:hidden"></p-button>



        <p-iconfield iconPosition="left" class="hidden md:block">
            <p-inputicon styleClass="pi pi-search" />
            <input type="text" pInputText placeholder="Search..." class="p-inputtext-sm" />
        </p-iconfield>
        <button pButton icon="pi pi-search" class="p-button-rounded p-button-text md:hidden"></button>
        
        <p-menu #menu [model]="userMenuItems" [popup]="true"></p-menu>
        <p-avatar 
          [label]="getInitials(authService.currentUser()?.name)"
          shape="circle" 
          styleClass="cursor-pointer bg-primary text-white"
          (click)="menu.toggle($event)">
        </p-avatar>
      </div>
    </div>
  `
})
export class NavbarComponent implements OnInit {
  authService = inject(AuthService);
  projectService = inject(ProjectService);
  workspaceService = inject(WorkspaceService);
  notificationService = inject(NotificationService);
  issueService = inject(IssueService);
  isDarkMode = false;

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    if (this.isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }

  ngOnInit() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      this.isDarkMode = savedTheme === 'dark';
    } else {
      this.isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    if (this.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  createIssue() {
    this.issueService.showCreateDialog.set(true);
  }

  openNotification(note: any) {
    if (!note.read) {
      this.notificationService.markAsRead(note.id);
    }
    // Logic to navigate to link would go here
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

  userMenuItems: MenuItem[] = [
    { label: 'Profile', icon: 'pi pi-user' },
    { label: 'Settings', icon: 'pi pi-cog' },
    { separator: true },
    {
      label: 'Logout',
      icon: 'pi pi-sign-out',
      command: () => this.authService.logout()
    }
  ];
}
