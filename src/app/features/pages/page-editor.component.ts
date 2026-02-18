import { Component, inject, signal, computed, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PageService } from '../../core/services/page.service';
import { Page, PageBlock, PageType, PageVisibility, PageStatus } from '../../core/models/page.model';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { InplaceModule } from 'primeng/inplace';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { TooltipModule } from 'primeng/tooltip';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';
import { PopoverModule } from 'primeng/popover';
import { ListboxModule } from 'primeng/listbox';
import { ColorPickerModule } from 'primeng/colorpicker';
import { IssueService } from '../../core/services/issue.service';

@Component({
    selector: 'app-page-editor',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterLink,
        ButtonModule,
        InputTextModule,
        TextareaModule,
        SelectModule,
        InplaceModule,
        TagModule,
        DividerModule,
        TooltipModule,
        MenuModule,
        PopoverModule,
        ListboxModule,
        ColorPickerModule
    ],
    template: `
    <div class="h-full flex flex-column overflow-hidden bg-white" (mousedown)="lastClickPos = $event">
        <!-- Floating Style Toolbar -->
        <div *ngIf="activeBlockIndex !== null" 
             class="absolute z-10 bg-white shadow-3 border-round p-2 flex gap-2 align-items-center animate-fadein"
             [style.top.px]="toolbarPosition.y"
             [style.left.px]="toolbarPosition.x">
            <button pButton icon="pi pi-bold" class="p-button-text p-button-secondary p-button-sm" 
                    [class.p-button-primary]="currentBlockMetadata.bold" (click)="toggleStyle('bold')"></button>
            <button pButton icon="pi pi-italic" class="p-button-text p-button-secondary p-button-sm"
                    [class.p-button-primary]="currentBlockMetadata.italic" (click)="toggleStyle('italic')"></button>
            <button pButton icon="pi pi-underline" class="p-button-text p-button-secondary p-button-sm"
                    [class.p-button-primary]="currentBlockMetadata.underline" (click)="toggleStyle('underline')"></button>
            <p-divider layout="vertical"></p-divider>
            <p-colorPicker [(ngModel)]="currentBlockMetadata.color" (onChange)="onBlockChange()"></p-colorPicker>
            <button pButton icon="pi pi-face-smile" class="p-button-text p-button-secondary p-button-sm" (click)="emojiPicker.toggle($event)"></button>
        </div>

        <p-popover #emojiPicker>
            <div class="grid m-0" style="width: 200px;">
                <div *ngFor="let e of emojis" class="col-3 p-2 cursor-pointer hover:surface-100 text-center text-xl" (click)="addEmoji(e); emojiPicker.hide()">
                    {{e}}
                </div>
            </div>
        </p-popover>

        <p-popover #mentionPicker>
             <p-listbox [options]="mentionUsers" optionLabel="name" (onChange)="onMentionSelected($event); mentionPicker.hide()" styleClass="border-none w-15rem"></p-listbox>
        </p-popover>

        <!-- Editor Header/Toolbar -->
        <div class="px-4 py-2 border-bottom-1 border-200 flex justify-content-between align-items-center bg-surface-0 shadow-sm z-5">
            <div class="flex align-items-center gap-2">
                <a routerLink="/app/pages" class="p-button p-button-text p-button-secondary p-button-sm " style="text-decoration: none;"    >
                    <i class="pi pi-arrow-left"></i>
                </a>
                <p-divider layout="vertical" styleClass="mx-2"></p-divider>
                <div class="flex align-items-center gap-2">
                    <i class="pi pi-file text-primary"></i>
                    <span class="font-bold text-700">{{ page()?.name || 'Untitled Page' }}</span>
                </div>
            </div>
            <div class="flex align-items-center gap-3">
                <span class="text-xs text-500 italic" *ngIf="isAutoSaving">Saving...</span>
                <p-tag [value]="page()?.status" [severity]="getStatusSeverity(page()?.status || '')" styleClass="text-xs font-bold"></p-tag>
                <p-button label="Publish" size="small" (onClick)="publishPage()" *ngIf="page()?.status === 'DRAFT'"></p-button>
                <p-button icon="pi pi-cog" styleClass="p-button-text p-button-secondary p-button-sm" (onClick)="menu.toggle($event)"></p-button>
                <p-menu #menu [model]="pageSettingsMenu" [popup]="true" appendTo="body"></p-menu>
            </div>
        </div>

        <!-- Editor Content -->
        <div class="flex-grow-1 overflow-y-auto custom-scrollbar bg-surface-ground">
            <div class="mx-auto bg-white shadow-2 my-4 border-round p-6" style="max-width: 900px; min-height: 100vh;">
                <!-- Page Title -->
                <div class="mb-5">
                    <input 
                        type="text" 
                        [(ngModel)]="pageName" 
                        (ngModelChange)="onNameChange($event)"
                        placeholder="Page Title" 
                        class="w-full text-4xl font-bold border-none outline-none text-900 border-bottom-1 border-transparent hover:border-200 transition-colors py-2"
                        style="font-family: var(--heading-font);"
                    />
                    <textarea 
                        [(ngModel)]="pageDescription"
                        (ngModelChange)="onDescriptionChange($event)"
                        placeholder="Add a description..." 
                        class="w-full mt-2 border-none outline-none text-600 resize-none overflow-hidden"
                        rows="1"
                        (input)="adjustHeight($event)"
                    ></textarea>
                </div>

                <p-divider></p-divider>

                <!-- Blocks List -->
                <div class="flex flex-column gap-4 mt-5">
                    <div *ngFor="let block of blocks(); let i = index" class="group relative">
                        <!-- Block Actions: Side Menu -->
                        <div class="absolute -left-10 top-0 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button pButton icon="pi pi-bars" class="p-button-text p-button-secondary p-button-sm cursor-move"></button>
                        </div>

                        <!-- Render Block Based on Type -->
                        <ng-container [ngSwitch]="block.type">
                            <div *ngSwitchCase="'heading'">
                                <input 
                                    [(ngModel)]="block.content.text" 
                                    (ngModelChange)="onBlockChange()"
                                    (focus)="onBlockFocus(i, $event)"
                                    [class]="'w-full border-none outline-none bg-transparent font-bold text-900 ' + (block.content.level === 1 ? 'text-2xl' : 'text-xl')"
                                    placeholder="Heading..."
                                />
                            </div>
                            <div *ngSwitchCase="'paragraph'">
                                <textarea 
                                    [(ngModel)]="block.content.text" 
                                    (ngModelChange)="onBlockChange()"
                                    (focus)="onBlockFocus(i, $event)"
                                    class="w-full border-none outline-none bg-transparent text-700 line-height-3 resize-none"
                                    placeholder="Type something..."
                                    (input)="adjustHeight($event)"
                                ></textarea>
                            </div>
                            <div *ngSwitchCase="'code'" class="bg-900 border-round p-3 relative">
                                <span class="absolute top-2 right-4 text-xs text-400 uppercase font-bold">{{ block.content.language }}</span>
                                <textarea 
                                    [(ngModel)]="block.content.code" 
                                    (ngModelChange)="onBlockChange()"
                                    class="w-full border-none outline-none bg-transparent text-white font-mono text-sm resize-none"
                                    spellcheck="false"
                                    (input)="adjustHeight($event)"
                                ></textarea>
                            </div>
                            <div *ngSwitchCase="'badge'">
                                <div class="flex gap-2 align-items-center">
                                    <input 
                                        [(ngModel)]="block.content.text" 
                                        (ngModelChange)="onBlockChange()"
                                        class="font-bold uppercase text-xs border-1 border-300 border-round px-2 py-1 outline-none"
                                        [style.borderColor]="'var(--' + block.content.severity + '-color)'"
                                        [style.color]="'var(--' + block.content.severity + '-color)'"
                                    />
                                </div>
                            </div>
                            <div *ngSwitchCase="'divider'">
                                <p-divider></p-divider>
                            </div>
                            <div *ngSwitchCase="'dynamic'" class="flex align-items-center gap-2 p-2 bg-blue-50 border-round border-1 border-blue-200">
                                <i class="pi pi-database text-blue-600"></i>
                                <span class="text-xs font-bold text-blue-800 uppercase">Field:</span>
                                <p-select 
                                    [options]="dynamicProperties" 
                                    [(ngModel)]="block.content.property" 
                                    (onChange)="onBlockChange()"
                                    styleClass="flex-grow-1 border-none bg-transparent h-2rem text-sm"
                                    placeholder="Select field..."
                                    appendTo="body"
                                ></p-select>
                                <span class="text-xs font-bold text-blue-300 ml-auto px-2">DYNAMIC DATA</span>
                            </div>
                            <div *ngSwitchCase="'image'" class="flex flex-column gap-2 mt-2">
                                <div *ngIf="!block.content.url" class="border-2 border-dashed border-200 border-round p-5 text-center bg-surface-50 cursor-pointer hover:border-primary transition-colors" (click)="triggerImageUpload(i)">
                                    <i class="pi pi-image text-4xl text-400 mb-2"></i>
                                    <p class="m-0 text-600">Click to upload or enter image URL</p>
                                    <input type="text" pInputText [(ngModel)]="block.content.url" (ngModelChange)="onBlockChange()" placeholder="https://..." class="mt-3 w-5" (click)="$event.stopPropagation()"/>
                                </div>
                                <div *ngIf="block.content.url" class="relative group-image">
                                    <img [src]="block.content.url" class="w-full border-round shadow-1" />
                                    <div class="absolute top-2 right-2 opacity-0 group-image-hover:opacity-100 transition-opacity">
                                        <button pButton icon="pi pi-times" class="p-button-rounded p-button-danger p-button-sm" (click)="block.content.url = ''; onBlockChange()"></button>
                                    </div>
                                </div>
                            </div>
                            <div *ngSwitchCase="'mention'" class="inline-flex align-items-center gap-1 bg-surface-100 px-2 py-1 border-round border-1 border-300">
                                <i class="pi pi-user text-xs text-primary"></i>
                                <span class="text-sm font-bold text-900">{{ block.content.label }}</span>
                            </div>
                        </ng-container>

                        <!-- Render metadata-based styles -->
                        <div *ngIf="['paragraph', 'heading'].includes(block.type)" 
                             class="mt-1" 
                             [ngStyle]="{
                                'color': block.metadata?.color,
                                'font-weight': block.metadata?.bold ? 'bold' : 'normal',
                                'font-style': block.metadata?.italic ? 'italic' : 'normal',
                                'text-decoration': block.metadata?.underline ? 'underline' : 'none'
                             }">
                             <span *ngIf="block.metadata?.emoji" class="mr-2">{{ block.metadata?.emoji }}</span>
                        </div>

                        <!-- Delete Block Button -->
                        <div class="absolute -right-10 top-0 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button pButton icon="pi pi-trash" class="p-button-text p-button-danger p-button-sm" (click)="deleteBlock(i)"></button>
                        </div>
                    </div>

                    <!-- Add Block Area -->
                    <div class="mt-4 border-top-1 border-100 pt-4">
                        <div class="flex gap-2">
                            <button pButton
                                    label="H"
                                    class="p-button-outlined p-button-secondary p-button-sm font-bold"
                                    pTooltip="Heading"
                                    (click)="addBlock('heading')">
                            </button>
                            <button pButton icon="pi pi-align-left" class="p-button-outlined p-button-secondary p-button-sm" pTooltip="Paragraph" (click)="addBlock('paragraph')"></button>
                            <button pButton icon="pi pi-code" class="p-button-outlined p-button-secondary p-button-sm" pTooltip="Code" (click)="addBlock('code')"></button>
                            <button pButton icon="pi pi-tag" class="p-button-outlined p-button-secondary p-button-sm" pTooltip="Badge" (click)="addBlock('badge')"></button>
                            <button pButton icon="pi pi-database" class="p-button-outlined p-button-secondary p-button-sm" pTooltip="Dynamic Data" (click)="addBlock('dynamic')"></button>
                            <button pButton icon="pi pi-image" class="p-button-outlined p-button-secondary p-button-sm" pTooltip="Image" (click)="addBlock('image')"></button>
                            <button pButton icon="pi pi-at" class="p-button-outlined p-button-secondary p-button-sm" pTooltip="Mention" (click)="triggerMention($event)"></button>
                            <button pButton icon="pi pi-minus" class="p-button-outlined p-button-secondary p-button-sm" pTooltip="Divider" (click)="addBlock('divider')"></button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    `,
    styles: [`
        :host {
            font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }
        :host ::ng-deep .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        :host ::ng-deep .custom-scrollbar::-webkit-scrollbar-thumb { background: #dfe1e6; border-radius: 4px; }
    `]
})
export class PageEditorComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private pageService = inject(PageService);
    private router = inject(Router);
    private issueService = inject(IssueService);

    pageId = '';
    page = signal<Page | null>(null);

    // Binding variables for the editor
    pageName = '';
    pageDescription = '';
    blocks = signal<PageBlock[]>([]);

    isAutoSaving = false;

    // Advanced Editor State
    activeBlockIndex: number | null = null;
    toolbarPosition = { x: 0, y: 0 };
    lastClickPos = { x: 0, y: 0 };
    mentionUsers: any[] = [];
    emojis = ['🚀', '🔥', '💡', '✅', '⚠️', '🎯', '🏗️', '📊'];

    get currentBlockMetadata() {
        if (this.activeBlockIndex === null) return {};
        const block = this.blocks()[this.activeBlockIndex];
        if (!block.metadata) block.metadata = {};
        return block.metadata;
    }

    dynamicProperties = [
        'Project Name',
        'Project Key',
        'Issue Status',
        'Issue Priority',
        'Issue Assignee',
        'Issue Due Date'
    ];

    pageSettingsMenu: MenuItem[] = [
        { label: 'Page Settings', icon: 'pi pi-cog' },
        { label: 'Duplicate Page', icon: 'pi pi-copy', command: () => this.duplicatePage() },
        { separator: true },
        { label: 'Archive Page', icon: 'pi pi-archive', command: () => this.archivePage() },
        { label: 'Delete Page', icon: 'pi pi-trash', styleClass: 'text-red-500', command: () => this.deletePage() }
    ];

    ngOnInit() {
        this.route.params.subscribe(params => {
            this.pageId = params['id'];
            this.loadPage();
        });
    }

    loadPage() {
        const p = this.pageService.getPageById(this.pageId);
        if (p) {
            this.page.set(p);
            this.pageName = p.name;
            this.pageDescription = p.description || '';
            this.blocks.set([...p.content.blocks]);
        } else {
            this.router.navigate(['/app/pages']);
        }
    }

    onNameChange(name: string) {
        this.pageName = name;
        this.autoSave();
    }

    onDescriptionChange(desc: string) {
        this.pageDescription = desc;
        this.autoSave();
    }

    onBlockChange() {
        this.autoSave();
    }

    addBlock(type: PageBlock['type']) {
        const id = 'block_' + Math.random().toString(36).substr(2, 9);
        let content: any = {};

        switch (type) {
            case 'heading': content = { level: 2, text: '' }; break;
            case 'paragraph': content = { text: '' }; break;
            case 'code': content = { language: 'Angular', code: '' }; break;
            case 'badge': content = { text: 'Badge', severity: 'info' }; break;
            case 'divider': content = {}; break;
            case 'dynamic': content = { property: 'Project Name' }; break;
            case 'image': content = { url: '' }; break;
            case 'mention': return; // Handled by triggerMention
        }

        this.blocks.update(b => [...b, { id, type, content }]);
        this.autoSave();
    }

    @ViewChild('mentionPicker') mentionPicker!: any;

    triggerMention(event: any) {
        this.mentionUsers = this.issueService.users();
        this.mentionPicker.toggle(event);
    }

    onBlockFocus(index: number, event: any) {
        this.activeBlockIndex = index;
        const rect = event.target.getBoundingClientRect();
        this.toolbarPosition = {
            x: rect.left,
            y: rect.top - 50
        };
    }

    toggleStyle(style: 'bold' | 'italic' | 'underline') {
        if (this.activeBlockIndex !== null) {
            const block = this.blocks()[this.activeBlockIndex];
            if (!block.metadata) block.metadata = {};
            block.metadata[style] = !block.metadata[style];
            this.autoSave();
        }
    }

    addEmoji(emoji: string) {
        if (this.activeBlockIndex !== null) {
            const block = this.blocks()[this.activeBlockIndex];
            if (!block.metadata) block.metadata = {};
            block.metadata.emoji = emoji;
            this.autoSave();
        }
    }

    onMentionSelected(event: any) {
        const user = event.value;
        const id = 'block_' + Math.random().toString(36).substr(2, 9);
        this.blocks.update(b => [...b, { id, type: 'mention', content: { label: user.name, id: user.id } }]);
        this.autoSave();
    }

    triggerImageUpload(index: number) {
        // Placeholder for actual upload logic
        const url = prompt('Enter image URL:');
        if (url) {
            this.blocks()[index].content.url = url;
            this.onBlockChange();
        }
    }

    deleteBlock(index: number) {
        this.blocks.update(b => b.filter((_, i) => i !== index));
        this.autoSave();
    }

    autoSave() {
        this.isAutoSaving = true;
        this.pageService.updatePage(this.pageId, {
            name: this.pageName,
            description: this.pageDescription,
            content: { blocks: this.blocks() }
        });
        setTimeout(() => this.isAutoSaving = false, 500);
    }

    publishPage() {
        this.pageService.updatePage(this.pageId, { status: 'PUBLISHED' });
        this.loadPage();
    }

    duplicatePage() {
        const newPage = this.pageService.duplicatePage(this.pageId);
        if (newPage) this.router.navigate(['/app/pages', newPage.id]);
    }

    archivePage() {
        this.pageService.updatePage(this.pageId, { status: 'ARCHIVED' });
        this.loadPage();
    }

    deletePage() {
        if (confirm('Are you sure you want to delete this page?')) {
            this.pageService.deletePage(this.pageId);
            this.router.navigate(['/app/pages']);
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

    adjustHeight(event: any) {
        const element = event.target;
        element.style.height = 'auto';
        element.style.height = (element.scrollHeight) + 'px';
    }
}
