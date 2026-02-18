import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';

@Component({
  selector: 'app-code',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule, DividerModule],
  template: `
    <div class="p-6 h-full overflow-y-auto bg-surface-ground">
      <!-- Latest repositories section -->
      <!-- Latest repositories section -->
      <div class="flex flex-column sm:flex-row justify-content-between align-items-start sm:align-items-center mb-1 gap-2">
        <h2 class="text-xl font-bold m-0 text-default">Latest repositories</h2>
        <div class="flex w-full sm:w-auto justify-content-end">
             <button pButton icon="pi pi-ellipsis-h" class="p-button-text p-button-secondary"></button>
        </div>
      </div>
      <p class="text-secondary text-sm mb-4">The most recent repositories with commits, branches, or pull requests linked to this space.</p>

      <div class="bg-surface-card border-round p-4 mb-6 border-1 border-default">
        <p class="text-secondary font-bold text-xs uppercase mb-3 px-2">Showing 4 of 4</p>
        <div class="grid px-2">
          <div *ngFor="let repo of repositories" class="col-12 md:col-6 lg:col-3 p-2">
            <div class="h-full bg-surface-ground border-1 border-default border-round p-3 shadow-1 hover:shadow-2 transition-shadow cursor-pointer">
              <div class="flex align-items-center gap-2 mb-3">
                <i [class]="repo.icon + ' text-2xl'" [style.color]="repo.color"></i>
                <span class="font-bold text-default">{{ repo.name }} connected</span>
              </div>
              <p class="text-secondary text-xs line-height-3 mb-3">
                Not seeing your repositories? <a href="#" class="text-primary no-underline hover:underline">Use keys</a> to link them or <a href="#" class="text-primary no-underline hover:underline">check the app configuration</a>
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Linked pull requests section -->
      <h2 class="text-xl font-bold m-0 text-default">Linked pull requests</h2>
      <p class="text-secondary text-sm mb-4">Your team's linked pull requests from the last 30 days, limited to your repository access. <a href="#" class="text-primary no-underline hover:underline">Learn more</a></p>

      <div class="flex flex-column align-items-center justify-content-center py-8 bg-surface-card border-round border-1 border-default mt-4" style="min-height: 400px;">
        <!-- Illustration Placeholder -->
        <div class="relative mb-4 flex flex-column align-items-center">
             <div class="w-16rem h-8rem bg-surface-ground border-round shadow-2 flex flex-column overflow-hidden">
                <div class="h-2rem bg-surface-card border-bottom-1 border-default flex align-items-center px-2 gap-2">
                    <div class="w-1rem h-0.5rem bg-primary border-round"></div>
                    <div class="w-4rem h-0.5rem bg-surface-200 border-round"></div>
                </div>
                <div class="flex-grow-1 p-3 flex flex-column gap-2">
                    <div class="flex align-items-center gap-2">
                        <div class="w-1rem h-1rem bg-surface-200 border-circle"></div>
                        <div class="w-3rem h-0.5rem bg-surface-200 border-round"></div>
                    </div>
                    <div class="w-full h-0.5rem bg-surface-200 border-round border-1 border-default"></div>
                    <div class="w-8rem h-0.5rem bg-surface-200 border-round border-1 border-default"></div>
                </div>
             </div>
             <div class="w-14rem h-4rem bg-gray-900 border-round mt-[-2rem] shadow-4 p-2 flex align-items-center gap-3">
                <i class="pi pi-code text-green-400"></i>
                <div class="flex flex-column gap-1">
                    <span class="text-xs font-mono text-green-400 line-height-1">$ git commit -m "kan-1 Update"</span>
                </div>
             </div>
        </div>
        
        <h3 class="text-xl font-bold text-default mb-2 mt-4">No pull requests yet</h3>
        <p class="text-secondary text-center max-w-28rem line-height-3 px-4" style="max-width: 500px;">
          View and filter the latest pull requests linked to work items in this space. To get started, add work item keys to pull request titles in your connected development tool. <a href="#" class="text-primary no-underline hover:underline">Learn more</a>
        </p>
      </div>
    </div>
  `,
  styles: []
})
export class CodeComponent {
  repositories = [
    { name: 'GitHub', icon: 'pi pi-github', color: '#24292e' },
    { name: 'Gitlab', icon: 'pi pi-gitlab', color: '#e24329' },
    { name: 'Bitbucket', icon: 'pi pi-bitbucket', color: '#0052cc' },
    { name: 'Azure DevOps', icon: 'pi pi-microsoft', color: '#0078d4' }
  ];
}
