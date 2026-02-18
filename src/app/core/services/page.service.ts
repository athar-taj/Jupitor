import { Injectable, signal, computed } from '@angular/core';
import { Page, PageListItem } from '../models/page.model';
import { AuthService } from './auth.service';
import { ProjectService } from './project.service';

@Injectable({
    providedIn: 'root'
})
export class PageService {
    private _pages = signal<Page[]>([]);
    readonly pages = this._pages.asReadonly();

    constructor(
        private authService: AuthService,
        private projectService: ProjectService
    ) {
        this.initializeMockPages();
    }

    private initializeMockPages() {
        const currentUser = this.authService.currentUser()!;
        const mockPages: Page[] = [
            {
                id: 'page_1',
                name: 'Product Roadmap Q1',
                description: 'High-level goals and milestones for the first quarter.',
                type: 'GLOBAL_PAGE',
                content: {
                    blocks: [
                        { id: 'b1', type: 'heading', content: { level: 1, text: 'Product Roadmap Q1' } },
                        { id: 'b2', type: 'paragraph', content: { text: 'This document outlines our key priorities.' } },
                        { id: 'b3', type: 'badge', content: { text: 'Confidential', severity: 'danger' } }
                    ]
                },
                ownerId: currentUser.id,
                visibility: 'ORGANIZATION',
                status: 'PUBLISHED',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: 'page_2',
                name: 'API Documentation',
                description: 'Technical specs for the core API.',
                type: 'PROJECT_PAGE',
                projectId: 'p1',
                content: {
                    blocks: [
                        { id: 'b1', type: 'heading', content: { level: 2, text: 'Getting Started' } },
                        { id: 'b2', type: 'code', content: { language: 'typescript', code: 'const api = new JupiterAPI();' } }
                    ]
                },
                ownerId: 'u2', // Jane Smith
                visibility: 'PROJECT',
                status: 'PUBLISHED',
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ];
        this._pages.set(mockPages);
    }

    getPages() {
        return this.pages();
    }

    getPageById(id: string) {
        return this.pages().find(p => p.id === id);
    }

    getPagesByProject(projectId: string) {
        return this.pages().filter(p => p.projectId === projectId);
    }

    getPagesByIssue(issueId: string) {
        return this.pages().filter(p => p.issueId === issueId);
    }

    getUnlinkedPages(issueId: string) {
        return this.pages().filter(p => p.issueId !== issueId && p.type !== 'GLOBAL_PAGE');
    }

    linkPageToIssue(pageId: string, issueId: string) {
        this.updatePage(pageId, { issueId });
    }

    createPage(page: Omit<Page, 'id' | 'createdAt' | 'updatedAt'>) {
        const newPage: Page = {
            ...page,
            id: `page_${Math.floor(Math.random() * 10000)}`,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        this._pages.update(pages => [...pages, newPage]);
        return newPage;
    }

    updatePage(id: string, updates: Partial<Page>) {
        this._pages.update(pages =>
            pages.map(p => p.id === id ? { ...p, ...updates, updatedAt: new Date() } : p)
        )
    }

    deletePage(id: string) {
        this._pages.update(pages => pages.filter(p => p.id !== id));
    }

    duplicatePage(id: string) {
        const page = this.getPageById(id);
        if (page) {
            const { id: _, ...rest } = page;
            return this.createPage({
                ...rest,
                name: `${page.name} (Copy)`
            });
        }
        return null;
    }
}
