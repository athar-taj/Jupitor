import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { PageService } from '../../core/services/page.service';
import { PageCreateDialogComponent } from './page-create-dialog.component';
import { Page, PageType, PageVisibility } from '../../core/models/page.model';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { MenuModule } from 'primeng/menu';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { MenuItem } from 'primeng/api';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-pages-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        TableModule,
        ButtonModule,
        InputTextModule,
        TagModule,
        TooltipModule,
        MenuModule,
        FormsModule,
        IconFieldModule,
        InputIconModule,
        PageCreateDialogComponent
    ],
    template: `
    <div class="p-4 h-full flex flex-column overflow-hidden">
        <app-page-create-dialog 
            [(visible)]="showCreateDialog" 
            (created)="onPageCreated($event)"
        ></app-page-create-dialog>

        <div class="flex flex-column sm:flex-row justify-content-between align-items-start sm:align-items-center mb-4 gap-3">
            <div>
                <h1 class="text-2xl font-bold m-0 text-900 line-height-1">Pages</h1>
                <p class="text-600 mt-2">Manage documentation, roadmap and custom pages.</p>
            </div>
            <div class="flex w-full sm:w-auto">
                <p-button label="Create Page" icon="pi pi-plus" (onClick)="createNewPage()" styleClass="w-full sm:w-auto"></p-button>
            </div>
        </div>

        <div class="surface-card border-1 border-200 border-round-lg flex-grow-1 overflow-hidden flex flex-column">
            <div class="p-3 border-bottom-1 border-200 bg-surface-50 flex gap-3">
                <p-iconfield iconPosition="left" class="flex-grow-1">
                    <p-inputicon styleClass="pi pi-search" />
                    <input pInputText type="text" [(ngModel)]="searchQuery" placeholder="Search pages..." class="w-half" />
                </p-iconfield>
            </div>

            <p-table 
                [value]="filteredPages()" 
                [paginator]="true" 
                [rows]="10" 
                styleClass="p-datatable-sm p-datatable-striped flex-grow-1 overflow-auto p-4"
                responsiveLayout="scroll">
                <ng-template pTemplate="header">
                    <tr>
                        <th style="width: 30%">Name</th>
                        <th>Type</th>
                        <th>Usage</th>
                        <th>Visibility</th>
                        <th>Status</th>
                        <th>Last Updated</th>
                        <th style="width: 10%">Actions</th>
                    </tr>
                </ng-template>
                <ng-template pTemplate="body" let-page>
                    <tr class="cursor-pointer hover:surface-50 transition-colors" (click)="editPage(page)">
                        <td>
                            <div class="flex flex-column">
                                <span class="font-bold text-900">{{ page.name }}</span>
                                <span class="text-xs text-500 truncate w-15rem">{{ page.description }}</span>
                            </div>
                        </td>
                        <td>
                            <p-tag [value]="page.type.replace('_', ' ')" severity="secondary" styleClass="text-xs"></p-tag>
                        </td>
                        <td>
                             <div class="flex align-items-center gap-2">
                                <i class="pi" [ngClass]="page.projectId ? 'pi-folder' : 'pi-globe'"></i>
                                <span class="text-xs font-bold">{{ page.issueId ? 'Issue: ' + page.issueId : (page.projectId ? 'Project: ' + page.projectId : 'Global') }}</span>
                             </div>
                        </td>
                        <td>
                            <div class="flex align-items-center gap-2">
                                <i class="pi" [ngClass]="getVisibilityIcon(page.visibility)"></i>
                                <span class="text-sm">{{ page.visibility }}</span>
                            </div>
                        </td>
                        <td>
                            <p-tag [value]="page.status" [severity]="getStatusSeverity(page.status)" styleClass="text-xs font-bold"></p-tag>
                        </td>
                        <td>
                            <span class="text-sm text-600">{{ page.updatedAt | date:'mediumDate' }}</span>
                        </td>
                        <td>
                             <button pButton icon="pi pi-ellipsis-h" class="p-button-text p-button-secondary p-button-sm" (click)="$event.stopPropagation(); selectedPage = page; menu.toggle($event)"></button>
                             <p-menu #menu [model]="pageMenuItems" [popup]="true" appendTo="body"></p-menu>
                        </td>
                    </tr>
                </ng-template>
                <ng-template pTemplate="emptymessage">
                    <tr>
                        <td colspan="6" class="text-center p-5">
                            <i class="pi pi-file-o text-4xl text-200 mb-3"></i>
                            <div class="text-600">No pages found. Create your first page!</div>
                        </td>
                    </tr>
                </ng-template>
            </p-table>
        </div>
    </div>
    `
})
export class PagesDashboardComponent {
    private pageService = inject(PageService);
    private router = inject(Router);
    private authService = inject(AuthService);

    searchQuery = '';
    selectedPage: Page | null = null;
    showCreateDialog = false;

    pages = this.pageService.pages;

    filteredPages = computed(() => {
        const query = this.searchQuery.toLowerCase();
        const all = this.pages();
        if (!query) return all;
        return all.filter(p =>
            p.name.toLowerCase().includes(query) ||
            p.description?.toLowerCase().includes(query)
        );
    });

    pageMenuItems: MenuItem[] = [
        { label: 'Edit', icon: 'pi pi-pencil', command: () => this.editPage(this.selectedPage!) },
        { label: 'Duplicate', icon: 'pi pi-copy', command: () => this.duplicatePage(this.selectedPage!) },
        { separator: true },
        { label: 'Delete', icon: 'pi pi-trash', styleClass: 'text-red-500', command: () => this.deletePage(this.selectedPage!) }
    ];

    createNewPage() {
        this.showCreateDialog = true;
    }

    onPageCreated(data: any) {
        const newPage = this.pageService.createPage({
            ...data,
            content: { blocks: [] },
            ownerId: this.authService.currentUser()?.id || 'u1',
            status: 'DRAFT'
        });
        this.router.navigate(['/app/pages', newPage.id]);
    }

    editPage(page: Page) {
        this.router.navigate(['/app/pages', page.id]);
    }

    deletePage(page: Page) {
        if (confirm(`Are you sure you want to delete "${page.name}"?`)) {
            this.pageService.deletePage(page.id);
        }
    }

    duplicatePage(page: Page) {
        this.pageService.duplicatePage(page.id);
    }

    getVisibilityIcon(visibility: PageVisibility): string {
        switch (visibility) {
            case 'PRIVATE': return 'pi-lock';
            case 'PROJECT': return 'pi-folder';
            case 'ORGANIZATION': return 'pi-globe';
            case 'SHARED': return 'pi-users';
            default: return 'pi-file';
        }
    }

    getStatusSeverity(status: string): 'success' | 'warn' | 'danger' | 'info' {
        switch (status) {
            case 'PUBLISHED': return 'success';
            case 'DRAFT': return 'warn';
            case 'ARCHIVED': return 'info';
            default: return 'info';
        }
    }
}
