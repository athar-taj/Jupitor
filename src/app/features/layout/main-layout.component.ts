import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './sidebar.component';
import { NavbarComponent } from './navbar.component';
import { ToastModule } from 'primeng/toast';
import { IssueDialogComponent } from '../issues/issue-dialog.component';
import { IssueService } from '../../core/services/issue.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, NavbarComponent, ToastModule, IssueDialogComponent],
  template: `
    <div class="flex h-screen overflow-hidden relative">
      <!-- Sidebar -->
      <app-sidebar class="flex-shrink-0 h-full z-5 border-right-1 border-default bg-surface-ground transition-all transition-duration-300
                          fixed top-0 left-0 shadow-8
                          lg:relative lg:z-auto lg:shadow-none">
      </app-sidebar>

      <div class="flex flex-column flex-grow-1 h-full min-w-0 transition-all transition-duration-300 mobile-content-margin lg:ml-0">
        <!-- Navbar -->
        <app-navbar class="flex-shrink-0"></app-navbar>

        <!-- Main Content -->
        <main class="flex-grow-1 overflow-auto bg-surface-ground p-2 md:p-4">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
    <p-toast></p-toast>
    <app-issue-dialog 
        [(visible)]="showCreateDialog"
        (save)="onSaveIssue($event)">
    </app-issue-dialog>
  `,
  styles: [`
    @media screen and (max-width: 991px) {
        .mobile-content-margin {
            margin-left: 4rem;
        }
    }
  `]
})
export class MainLayoutComponent {
  issueService = inject(IssueService);

  get showCreateDialog() {
    return this.issueService.showCreateDialog();
  }
  set showCreateDialog(val: boolean) {
    this.issueService.showCreateDialog.set(val);
  }

  onSaveIssue(issueData: any) {
    this.issueService.createIssue(issueData);
    this.issueService.showCreateDialog.set(false);
  }
}
