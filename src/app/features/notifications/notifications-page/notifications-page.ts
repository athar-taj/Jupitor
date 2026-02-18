import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../core/services/notification.service';
import { ButtonModule } from 'primeng/button';
import { BadgeModule } from 'primeng/badge';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-notifications-page',
  standalone: true,
  imports: [CommonModule, ButtonModule, BadgeModule, CardModule],
  template: `
    <div class="h-full flex flex-column p-4 overflow-y-auto bg-surface-ground">
       <div class="flex flex-column sm:flex-row justify-content-between align-items-start sm:align-items-center mb-4 gap-3">
            <div>
                <h1 class="text-2xl font-bold m-0 text-default">Notifications</h1>
                <p class="text-secondary m-0 mt-1">Updates and alerts for your workspace</p>
            </div>
            <p-button label="Mark all read" icon="pi pi-check" size="small" [outlined]="true" severity="secondary" styleClass="w-full sm:w-auto" (onClick)="markAllRead()"></p-button>
       </div>

       <div class="flex flex-column gap-3">
            <div *ngFor="let note of notificationService.activeNotifications()" 
                 class="flex flex-column gap-1 p-3 border-round bg-surface-card shadow-1 cursor-pointer transition-colors border-left-4"
                 [ngClass]="{
                    'border-primary': !note.read,
                    'border-transparent': note.read,
                    'hover:bg-green-50 dark:hover:bg-green-900': true
                 }"
                 (click)="markAsRead(note)">
                 
                 <div class="flex align-items-center justify-content-between">
                    <span class="font-bold text-default">{{ note.title }}</span>
                    <span class="text-xs text-secondary">{{ note.timestamp | date:'medium' }}</span>
                 </div>
                 <p class="text-sm text-secondary m-0">{{ note.message }}</p>
            </div>

            <div *ngIf="notificationService.activeNotifications().length === 0" class="text-center py-8">
                <i class="pi pi-bell-slash text-4xl text-200 mb-3"></i>
                <div class="text-600 font-medium">No notifications</div>
            </div>
       </div>
    </div>
  `
})
export class NotificationsPageComponent {
  notificationService = inject(NotificationService);

  markAllRead() {
    this.notificationService.markAllAsRead();
  }

  markAsRead(note: any) {
    if (!note.read) {
      this.notificationService.markAsRead(note.id);
    }
  }
}

