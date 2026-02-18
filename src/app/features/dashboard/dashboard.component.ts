import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ProgressBarModule } from 'primeng/progressbar';
import { AvatarModule } from 'primeng/avatar';
import { DashboardService } from '../../core/services/dashboard.service';
import { WorkspaceService } from '../../core/services/workspace.service';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, CardModule, ChartModule, TableModule, ButtonModule, TagModule, ProgressBarModule, AvatarModule],
    template: `
    <div class="p-2 md:p-4 flex flex-column gap-4 h-full overflow-y-auto w-full">
      
      <!-- Header -->
      <div class="flex flex-column sm:flex-row justify-content-between align-items-start sm:align-items-center gap-3">
        <div>
            <h1 class="text-2xl md:text-3xl font-bold m-0 text-default">Dashboard</h1>
            <p class="text-sm md:text-base text-secondary m-0 mt-1">Overview for {{ workspaceService.activeWorkspace().name }}</p>
        </div>
        <div class="flex gap-2 w-full sm:w-auto">
            <p-button label="Last 7 Days" icon="pi pi-calendar" styleClass="p-button-outlined p-button-sm w-full sm:w-auto"></p-button>
            <p-button label="Filter" icon="pi pi-filter" styleClass="p-button-outlined p-button-sm w-full sm:w-auto"></p-button>
        </div>
      </div>

      <!-- Summary Metrics -->
      <div class="grid">
        <div class="col-12 sm:col-6 lg:col-3">
            <div class="bg-surface-card shadow-1 p-3 border-round border-left-3 border-green-500 cursor-pointer hover:opacity-90 transition-opacity">
                <div class="text-default font-medium mb-2 text-sm md:text-base">Completed</div>
                <div class="text-2xl md:text-3xl font-bold text-green-600">{{ service.stats().completed7Days }}</div>
                <div class="text-xs text-secondary mt-1">last 7 days</div>
            </div>
        </div>
        <div class="col-12 sm:col-6 lg:col-3">
            <div class="bg-surface-card shadow-1 p-3 border-round border-left-3 border-blue-500 cursor-pointer hover:opacity-90 transition-opacity">
                <div class="text-default font-medium mb-2 text-sm md:text-base">Updated</div>
                <div class="text-2xl md:text-3xl font-bold text-blue-600">{{ service.stats().updated7Days }}</div>
                <div class="text-xs text-secondary mt-1">last 7 days</div>
            </div>
        </div>
        <div class="col-12 sm:col-6 lg:col-3">
            <div class="bg-surface-card shadow-1 p-3 border-round border-left-3 border-purple-500 cursor-pointer hover:opacity-90 transition-opacity">
                <div class="text-default font-medium mb-2 text-sm md:text-base">Created</div>
                <div class="text-2xl md:text-3xl font-bold text-purple-600">{{ service.stats().created7Days }}</div>
                <div class="text-xs text-secondary mt-1">last 7 days</div>
            </div>
        </div>
        <div class="col-12 sm:col-6 lg:col-3">
            <div class="bg-surface-card shadow-1 p-3 border-round border-left-3 border-yellow-500 cursor-pointer hover:opacity-90 transition-opacity">
                <div class="text-default font-medium mb-2 text-sm md:text-base">Due Soon</div>
                <div class="text-2xl md:text-3xl font-bold text-yellow-600">{{ service.stats().dueNext7Days }}</div>
                <div class="text-xs text-secondary mt-1">next 7 days</div>
            </div>
        </div>
      </div>

      <div class="grid">
        <!-- Status Overview -->
        <div class="col-12 lg:col-4">
            <p-card header="Status Overview" styleClass="h-full bg-surface-card border-default text-default">
                 <div class="flex justify-content-center align-items-center h-20rem">
                    <p-chart type="doughnut" [data]="service.statusDistribution()" [options]="chartOptions" height="250px"></p-chart>
                 </div>
            </p-card>
        </div>

        <!-- Priority Breakdown -->
        <div class="col-12 lg:col-4">
            <p-card header="Priority Breakdown" styleClass="h-full bg-surface-card border-default text-default">
                 <div class="flex justify-content-center align-items-center h-20rem">
                    <p-chart type="bar" [data]="service.priorityBreakdown()" [options]="barOptions" height="250px"></p-chart>
                 </div>
            </p-card>
        </div>

        <!-- Work Types -->
        <div class="col-12 lg:col-4">
            <p-card header="Types of Work" styleClass="h-full bg-surface-card border-default text-default">
                <div class="flex flex-column gap-4 py-2">
                    <div *ngFor="let item of service.typeDistribution(); trackBy: trackByType">
                        <div class="flex justify-content-between mb-1">
                            <span class="font-medium text-default">{{ item.type }}</span>
                            <span class="text-secondary">{{ item.count }} ({{ item.percentage }}%)</span>
                        </div>
                        <p-progressBar [value]="item.percentage" [showValue]="false" [style]="{'height': '8px'}"></p-progressBar>
                    </div>
                </div>
            </p-card>
        </div>
      </div>

      <div class="grid">
        <!-- Recent Activity -->
        <div class="col-12 lg:col-8">
            <p-card header="Recent Activity" styleClass="h-full bg-surface-card border-default text-default">
                <div class="flex flex-column gap-3 max-h-24rem overflow-y-auto pr-2">
                    <div *ngFor="let activity of service.recentActivity(); trackBy: trackByActivity" class="flex align-items-start gap-3 p-2 border-bottom-1 border-default">
                          <p-avatar [label]="activity.actor[0]" shape="circle" size="normal" styleClass="bg-primary text-white flex-shrink-0"></p-avatar>
                          <div class="flex flex-column gap-1 overflow-hidden w-full">
                              <div class="text-sm">
                                  <span class="font-bold text-default">{{ activity.actor }}</span> 
                                  <span class="text-secondary mx-1">{{ activity.action }}</span> 
                                  <span class="font-medium text-primary cursor-pointer hover:underline text-overflow-ellipsis white-space-nowrap block sm:inline">{{ activity.target }}</span>
                              </div>
                              <span class="text-xs text-secondary">{{ activity.timestamp | date:'medium' }}</span>
                          </div>
                      </div>
                      <div *ngIf="service.recentActivity().length === 0" class="text-center text-secondary py-4">
                          No recent activity
                      </div>
                  </div>
              </p-card>
          </div>

          <!-- Team Workload -->
          <div class="col-12 lg:col-4">
             <p-card header="Team Workload" styleClass="h-full bg-surface-card border-default text-default">
                <div class="flex flex-column gap-3">
                    <div *ngFor="let person of service.workload().assigneeCounts | keyvalue; trackBy: trackByPerson" class="flex align-items-center justify-content-between">
                        <div class="flex align-items-center gap-2">
                            <p-avatar shape="circle" [label]="person.key[0]" styleClass="bg-gray-200 text-700"></p-avatar>
                            <span class="text-default font-medium">{{ person.key }}</span>
                        </div>
                        <span class="font-bold text-secondary">{{ person.value }} items</span>
                    </div>
                    <div *ngIf="service.workload().unassigned > 0" class="flex align-items-center justify-content-between border-top-1 border-default pt-3">
                         <div class="flex align-items-center gap-2">
                            <p-avatar shape="circle" icon="pi pi-question" styleClass="bg-yellow-100 text-yellow-600"></p-avatar>
                            <span class="text-default font-medium">Unassigned</span>
                        </div>
                        <span class="font-bold text-yellow-600">{{ service.workload().unassigned }} items</span>
                    </div>
                </div>
             </p-card>
          </div>
      </div>
      
      <!-- Epic Progress -->
      <div class="grid">
          <div class="col-12">
              <p-card header="Epic Progress" styleClass="bg-surface-card border-default text-default">
                  <div class="grid">
                      <div *ngFor="let epic of service.epicProgress(); trackBy: trackByEpic" class="col-12 md:col-6 xl:col-4">
                          <div class="border-1 border-default border-round p-3 surface-50 dark:bg-gray-800">
                              <div class="font-bold text-lg mb-2 text-default">{{ epic.name }}</div>
                              <div class="flex justify-content-between text-sm text-secondary mb-2">
                                  <span>Progress</span>
                                  <span>{{ epic.completed }}%</span>
                              </div>
                              <p-progressBar [value]="epic.completed" [showValue]="false"></p-progressBar>
                          </div>
                      </div>
                  </div>
              </p-card>
          </div>
      </div>
    </div>
  `
})
export class DashboardComponent {
    service = inject(DashboardService);
    workspaceService = inject(WorkspaceService);

    chartOptions = {
        plugins: {
            legend: {
                position: 'right',
                labels: {
                    usePointStyle: true
                }
            }
        },
        cutout: '60%'
    };

    barOptions = {
        plugins: {
            legend: {
                display: false
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: '#ebedef'
                }
            },
            x: {
                grid: {
                    display: false
                }
            }
        }
    };

    trackByType(index: number, item: any): any {
        return item.type;
    }

    trackByActivity(index: number, item: any): any {
        return item.id || index; // Fallback if id missing
    }

    trackByPerson(index: number, item: any): any {
        return item.key;
    }

    trackByEpic(index: number, item: any): any {
        return item.id || item.name;
    }
}
