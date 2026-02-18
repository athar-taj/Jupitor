import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IssueService } from '../../core/services/issue.service';
import { Epic } from '../../core/models/epic.model';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TooltipModule } from 'primeng/tooltip';
import { AvatarModule } from 'primeng/avatar';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { DialogModule } from 'primeng/dialog';
import { DatePickerModule } from 'primeng/datepicker';
import { ColorPickerModule } from 'primeng/colorpicker';

type TimelineView = 'weekly' | 'monthly' | 'quarterly';

interface TimelineColumn {
    label: string;
    subLabel?: string;
    date: Date;
    width: number;
}

@Component({
    selector: 'app-timeline',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        SelectModule,
        InputTextModule,
        IconFieldModule,
        InputIconModule,
        TooltipModule,
        AvatarModule,
        TagModule,
        DividerModule,
        DialogModule,
        DatePickerModule,
        ColorPickerModule
    ],
    template: `
    <div class="h-full flex flex-column bg-surface-ground overflow-hidden">
        <!-- Timeline Header -->
        <div class="px-3 md:px-4 py-3 border-bottom-1 border-default flex flex-column xl:flex-row justify-content-between align-items-start xl:align-items-center bg-surface-card shadow-sm z-5 gap-3">
            <div class="flex flex-column md:flex-row align-items-start md:align-items-center gap-3 w-full xl:w-auto">
                <div class="flex align-items-center gap-2 mr-4 flex-shrink-0">
                    <i class="pi pi-chart-line text-primary text-xl"></i>
                    <h2 class="m-0 text-xl font-bold text-900 line-height-1">Timeline</h2>
                </div>
                
                <!-- Filters -->
                <div class="flex flex-column sm:flex-row align-items-start sm:align-items-center gap-2 w-full md:w-auto">
                    <p-select [options]="statusOptions" [ngModel]="statusFilter()" (ngModelChange)="statusFilter.set($event)" placeholder="Status" styleClass="w-full sm:w-10rem p-select-sm border-none bg-surface-ground hover:bg-surface-200"></p-select>
                    <p-iconfield iconPosition="left" class="w-full sm:w-auto">
                        <p-inputicon styleClass="pi pi-search" />
                        <input type="text" pInputText [ngModel]="searchQuery()" (ngModelChange)="searchQuery.set($event)" placeholder="Search epics..." class="p-inputtext-sm border-none bg-surface-ground hover:bg-surface-200 w-full sm:w-15rem text-default" />
                    </p-iconfield>
                </div>
            </div>

            <div class="flex flex-column lg:flex-row align-items-start lg:align-items-center gap-3 w-full xl:w-auto">
                <!-- View Switcher -->
                <div class="flex bg-surface-ground border-round p-1 w-full lg:w-auto overflow-x-auto">
                    <button *ngFor="let view of views" 
                            (click)="currentView.set(view.value)"
                            [class]="'p-button p-button-text p-button-sm border-none font-bold ' + (currentView() === view.value ? 'bg-surface-card shadow-1 text-default' : 'text-secondary font-medium')"
                            style="padding: 0.4rem 0.8rem; min-width: 80px; flex: 1;">
                        {{ view.label }}
                    </button>
                    <button (click)="goToToday()" class="p-button p-button-text p-button-sm border-none text-secondary font-medium ml-2 px-3" pTooltip="Go to Today">
                        Today
                    </button>
                </div>

                <div class="flex gap-2 w-full lg:w-auto justify-content-between lg:justify-content-end">
                    <p-button icon="pi pi-download" label="Export" [text]="true" severity="secondary" size="small" (onClick)="exportTimeline()"></p-button>
                    <p-button icon="pi pi-plus" label="Add Epic" size="small" (onClick)="showAddEpic = true"></p-button>
                </div>
            </div>
        </div>

        <!-- Add Epic Dialog -->
        <p-dialog
  [(visible)]="showAddEpic"
  header="Create New Epic"
  [modal]="true"
  [style]="{ width: '450px' }"
  styleClass="p-fluid">

  <ng-template pTemplate="content">

    <!-- Epic Title -->
    <div class="field mb-3 w-full">
      <label for="title" class="block font-bold mb-2">Epic Title</label>
      <input
        id="title"
        type="text"
        pInputText
        class="w-full"
        [(ngModel)]="newEpic.title"
        placeholder="e.g. Design System"
        required />
    </div>

    <!-- Description -->
    <div class="field mb-3 w-full">
      <label for="description" class="block font-bold mb-2">Description</label>
      <textarea
        id="description"
        pInputText
        class="w-full"
        [(ngModel)]="newEpic.description"
        rows="3"
        placeholder="Briefly describe the epic...">
      </textarea>
    </div>

    <!-- Dates -->
    <div class="grid mb-3">
      <div class="col-6">
        <label class="block font-bold mb-2">Start Date</label>
        <p-datepicker
          [(ngModel)]="newEpic.startDate"
          appendTo="body"
          styleClass="w-full">
        </p-datepicker>
      </div>

      <div class="col-6">
        <label class="block font-bold mb-2">End Date</label>
        <p-datepicker
          [(ngModel)]="newEpic.endDate"
          appendTo="body"
          styleClass="w-full">
        </p-datepicker>
      </div>
    </div>

    <!-- Epic Color -->
    <div class="field mb-3">
      <label class="block font-bold mb-2">Epic Color</label>

      <div class="flex flex-wrap gap-2 align-items-center">
        <div
          *ngFor="let c of epicColors"
          class="w-2rem h-2rem border-round cursor-pointer hover:shadow-2"
          [style.backgroundColor]="c"
          [style.border]="newEpicColor === c ? '2px solid #000' : '1px solid #dee2e6'"
          (click)="newEpicColor = c">
        </div>

        <div class="flex align-items-center gap-2 ml-3 border-left-1 border-200 pl-3">
          <p-colorPicker [(ngModel)]="newEpicColor" appendTo="body"></p-colorPicker>
          <span class="text-xs text-600">Custom</span>
        </div>
      </div>
    </div>

  </ng-template>

  <ng-template pTemplate="footer">
    <p-button
      label="Cancel"
      icon="pi pi-times"
      [text]="true"
      (onClick)="showAddEpic = false">
    </p-button>

    <p-button
      label="Create"
      icon="pi pi-check"
      (onClick)="saveEpic()"
      [disabled]="!newEpic.title || !newEpic.startDate || !newEpic.endDate">
    </p-button>
  </ng-template>

</p-dialog>

        <!-- Timeline Content -->
        <div class="flex-grow-1 overflow-hidden flex">
            <!-- Left Sidebar: Epics List -->
            <div class="flex-shrink-0 border-right-1 border-default bg-surface-card flex flex-column" style="width: 320px;">
                <div class="p-3 font-bold text-xs text-secondary uppercase border-bottom-1 border-default flex align-items-center justify-content-between h-4rem bg-surface-card">
                    <span>Epics & Teams</span>
                    <i class="pi pi-sort-alt cursor-pointer"></i>
                </div>
                <div class="overflow-y-auto flex-grow-1 custom-scrollbar">
                    <div *ngFor="let epic of filteredEpics()" class="p-3 border-bottom-1 border-default hover:bg-surface-ground cursor-pointer transition-colors h-4rem flex align-items-center gap-3">
                        <div class="w-1rem h-2rem border-round" [style.backgroundColor]="epic.color"></div>
                        <div class="flex flex-column flex-grow-1 overflow-hidden">
                            <span class="text-sm font-bold text-default truncate">{{ epic.title }}</span>
                            <div class="flex align-items-center gap-2 mt-1">
                                <p-tag [value]="epic.status" [severity]="getStatusSeverity(epic.status)" styleClass="text-xs py-0"></p-tag>
                                <span class="text-xs text-500">{{ epic.id }}</span>
                            </div>
                        </div>
                        <!-- Team/User Avatars -->
                        <div class="flex -space-x-2">
                            <p-avatar label="DU" shape="circle" styleClass="border-2 border-white bg-blue-500 text-white text-xs"></p-avatar>
                            <p-avatar label="JS" shape="circle" styleClass="border-2 border-white bg-orange-500 text-white text-xs"></p-avatar>
                        </div>
                    </div>
                    <!-- Empty State -->
                     <div *ngIf="filteredEpics().length === 0" class="p-4 text-center text-500">
                        <i class="pi pi-search text-2xl mb-2"></i>
                        <p class="m-0 text-sm">No epics found</p>
                     </div>
                </div>
            </div>

            <!-- Right: Gantt Grid -->
            <div class="flex-grow-1 overflow-x-auto overflow-y-hidden custom-scrollbar bg-surface-ground relative" #timelineGrid>
                <!-- Grid Header -->
                <div class="flex border-bottom-1 border-default sticky top-0 z-4 bg-surface-card h-4rem">
                    <div *ngFor="let col of timelineColumns()" 
                         [style.minWidth.px]="col.width" 
                         [style.width.px]="col.width"
                         class="border-right-1 border-default p-2 flex flex-column justify-content-center text-center">
                        <span class="text-xs font-bold text-default">{{ col.label }}</span>
                        <span class="text-xs text-secondary mt-1" *ngIf="col.subLabel">{{ col.subLabel }}</span>
                    </div>
                </div>

                <!-- Grid Columns (Vertical Lines) -->
                <div class="absolute top-0 bottom-0 flex z-1 pointer-events-none mt-4rem">
                    <div *ngFor="let col of timelineColumns()" 
                         [style.minWidth.px]="col.width"
                         [style.width.px]="col.width"
                         class="border-right-1 border-default h-full opacity-50">
                    </div>
                </div>

                <!-- Today Marker -->
                <div *ngIf="todayPosition"
                     class="absolute top-0 bottom-0 border-left-2 border-primary z-3 pointer-events-none"
                     [style.left.px]="todayPosition"
                     [style.marginTop.px]="64">
                    <div class="bg-primary text-white text-xs font-bold px-1 py-1 border-round-bottom shadow-1">Today</div>
                </div>

                <!-- Epic Bars Container -->
                <div class="relative z-2 py-3 mt-1" [style.height.px]="filteredEpics().length * 64">
                    <div *ngFor="let epic of filteredEpics(); let i = index" 
                         class="absolute h-2rem border-round shadow-1 cursor-pointer hover:shadow-2 transition-shadow flex align-items-center px-3"
                         [style.top.px]="i * 64"
                         [style.left.px]="getEpicLeft(epic)"
                         [style.width.px]="getEpicWidth(epic)"
                         [style.backgroundColor]="epic.color + '22'"
                         [style.borderLeft]="'4px solid ' + epic.color"
                         pTooltip="{{ epic.title }}: {{ epic.startDate | date:'MMM d' }} - {{ epic.endDate | date:'MMM d' }}"
                         tooltipPosition="top">
                        <span class="text-xs font-bold text-900 truncate" [style.color]="epic.color">{{ epic.title }}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
    `,
    styles: [`
        .custom-scrollbar::-webkit-scrollbar { height: 8px; width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #dfe1e6; border-radius: 4px; }
        .truncate { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .-space-x-2 > * { margin-left: -0.5rem; }
    `]
})
export class TimelineComponent implements OnInit {
    private issueService = inject(IssueService);

    currentView = signal<TimelineView>('monthly');
    searchQuery = signal('');
    statusFilter = signal('All Status');
    showAddEpic = false;
    newEpicColor = '#ffc107';
    epicColors = ['#ffc107', '#007bff', '#28a745', '#dc3545', '#6610f2', '#e83e8c'];

    newEpic: any = {
        title: '',
        description: '',
        color: '#3b82f6',
        status: 'To Do',
        startDate: new Date(),
        endDate: new Date(Date.now() + 86400000 * 30) // 1 month from now
    };

    views: { label: string, value: TimelineView }[] = [
        { label: 'Weekly', value: 'weekly' },
        { label: 'Monthly', value: 'monthly' },
        { label: 'Quarterly', value: 'quarterly' }
    ];

    statusOptions = [
        'All Status',
        'To Do',
        'In Progress',
        'Completed'
    ];

    startDate = signal(new Date());
    today = new Date();
    columnWidth = 100;

    filteredEpics = computed(() => {
        let epics = this.issueService.epics().filter(e => e.startDate && e.endDate);

        if (this.statusFilter() !== 'All Status') {
            epics = epics.filter(e => e.status === this.statusFilter());
        }

        if (this.searchQuery()) {
            const query = this.searchQuery().toLowerCase();
            epics = epics.filter(e => e.title.toLowerCase().includes(query) || e.id.toLowerCase().includes(query));
        }

        return epics;
    });

    timelineColumns = computed(() => {
        const columns: TimelineColumn[] = [];
        const view = this.currentView();
        const start = new Date(this.startDate());

        // Adjust start date to be back a bit to see context
        if (view === 'weekly') {
            start.setDate(start.getDate() - 21); // 3 weeks back
            for (let i = 0; i < 12; i++) {
                const date = new Date(start);
                date.setDate(date.getDate() + i * 7);
                columns.push({
                    label: `Week ${this.getWeekNumber(date)}`,
                    subLabel: `${date.toLocaleString('default', { month: 'short' })} ${date.getDate()}`,
                    date: date,
                    width: 150
                });
            }
        } else if (view === 'monthly') {
            start.setMonth(start.getMonth() - 2); // 2 months back
            start.setDate(1);
            for (let i = 0; i < 12; i++) {
                const date = new Date(start);
                date.setMonth(date.getMonth() + i);
                columns.push({
                    label: date.toLocaleString('default', { month: 'long' }),
                    subLabel: date.getFullYear().toString(),
                    date: date,
                    width: 200
                });
            }
        } else if (view === 'quarterly') {
            start.setMonth(start.getMonth() - 6); // 2 quarters back
            start.setDate(1);
            for (let i = 0; i < 8; i++) {
                const date = new Date(start);
                date.setMonth(date.getMonth() + i * 3);
                const q = Math.floor(date.getMonth() / 3) + 1;
                columns.push({
                    label: `Q${q}`,
                    subLabel: date.getFullYear().toString(),
                    date: date,
                    width: 300
                });
            }
        }

        return columns;
    });

    get todayPosition(): number | null {
        const cols = this.timelineColumns();
        if (cols.length === 0) return null;

        const start = cols[0].date.getTime();
        const end = cols[cols.length - 1].date.getTime() + this.getColDuration(this.currentView());
        const now = this.today.getTime();

        if (now < start || now > end) return null;

        const totalWidth = cols.reduce((sum, col) => sum + col.width, 0);
        return ((now - start) / (end - start)) * totalWidth;
    }

    ngOnInit() {
        const date = new Date();
        date.setDate(1);
        this.startDate.set(date); // Start of month
    }

    goToToday() {
        const date = new Date();
        date.setDate(1);
        this.startDate.set(date);
    }

    saveEpic() {
        this.issueService.createEpic({
            title: this.newEpic.title,
            description: this.newEpic.description,
            color: this.newEpic.color,
            status: this.newEpic.status as any,
            startDate: this.newEpic.startDate,
            endDate: this.newEpic.endDate
        });
        this.showAddEpic = false;
        this.resetNewEpic();
    }

    private resetNewEpic() {
        this.newEpic = {
            title: '',
            description: '',
            color: '#3b82f6',
            status: 'To Do',
            startDate: new Date(),
            endDate: new Date(Date.now() + 86400000 * 30)
        };
    }

    exportTimeline() {
        alert('Timeline data exported successfully (JSON/CSV simulation)!');
    }

    getEpicLeft(epic: Epic): number {
        if (!epic.startDate) return 0;
        const cols = this.timelineColumns();
        if (cols.length === 0) return 0;

        const gridStart = cols[0].date.getTime();
        const gridEnd = cols[cols.length - 1].date.getTime() + this.getColDuration(this.currentView());
        const epicStart = epic.startDate.getTime();

        if (epicStart < gridStart) return 0;

        const totalWidth = cols.reduce((sum, col) => sum + col.width, 0);
        return ((epicStart - gridStart) / (gridEnd - gridStart)) * totalWidth;
    }

    getEpicWidth(epic: Epic): number {
        if (!epic.startDate || !epic.endDate) return 0;
        const cols = this.timelineColumns();
        if (cols.length === 0) return 0;

        const gridStart = cols[0].date.getTime();
        const gridEnd = cols[cols.length - 1].date.getTime() + this.getColDuration(this.currentView());

        const start = Math.max(epic.startDate.getTime(), gridStart);
        const end = Math.min(epic.endDate.getTime(), gridEnd);

        if (start >= end) return 0;

        const totalWidth = cols.reduce((sum, col) => sum + col.width, 0);
        return ((end - start) / (gridEnd - gridStart)) * totalWidth;
    }

    private getColDuration(view: TimelineView): number {
        if (view === 'weekly') return 7 * 86400000;
        if (view === 'monthly') return 30 * 86400000; // Rough approximation
        return 90 * 86400000; // Rough approximation
    }

    private getWeekNumber(d: Date): number {
        const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
        date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7));
        const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
        const weekNo = Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
        return weekNo;
    }

    getStatusSeverity(status: string): any {
        switch (status) {
            case 'Completed': return 'success';
            case 'In Progress': return 'info';
            case 'To Do': return 'secondary';
            default: return 'secondary';
        }
    }
}
