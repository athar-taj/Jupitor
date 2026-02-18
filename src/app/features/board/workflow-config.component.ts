import { Component, inject, computed, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { FormsModule } from '@angular/forms';
import { WorkflowService, WorkflowRule } from '../../core/services/workflow.service';
import { IssueStatus } from '../../core/models/issue.model';

@Component({
    selector: 'app-workflow-config',
    standalone: true,
    imports: [CommonModule, DialogModule, ButtonModule, CheckboxModule, CardModule, FormsModule, DividerModule],
    template: `
    <p-dialog 
        header="Workflow Configuration" 
        [(visible)]="visible" 
        [modal]="true" 
        [style]="{width: '80vw', maxWidth: '1000px'}" 
        [draggable]="false" 
        [resizable]="false">
        
        <div class="flex flex-column gap-5 p-2">
            <div class="text-secondary mb-2">
                Define allowed status transitions and active rules for this board.
            </div>

            <!-- RULES ENGINE SECTION -->
             <div class="bg-surface-ground p-4 border-round-xl border-1 border-default">
                <h3 class="text-lg font-bold mt-0 mb-3 text-default flex align-items-center gap-2">
                    <i class="pi pi-cog text-primary"></i> Board Rules
                </h3>
                <div class="grid">
                    <div *ngFor="let rule of rules()" class="col-12 md:col-6 lg:col-4">
                        <div class="flex align-items-start gap-2 p-3 bg-surface-card border-round shadow-1 border-1 border-default h-full cursor-pointer hover:shadow-2 transition-all block"
                             (click)="toggleRule(rule.id, !rule.enabled)">
                            <p-checkbox 
                                [binary]="true" 
                                [ngModel]="rule.enabled" 
                                (onChange)="toggleRule(rule.id, $event.checked)"
                                (click)="$event.stopPropagation()"
                                [style]="{'margin-top': '2px'}">
                            </p-checkbox>
                            <div>
                                <div class="font-bold text-default mb-1">{{ rule.name }}</div>
                                <div class="text-sm text-secondary line-height-3">{{ rule.description }}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <p-divider></p-divider>

            <!-- TRANSITION MAP EDITOR -->
            <div class="flex flex-column gap-3">
                 <h3 class="text-lg font-bold m-0 text-default flex align-items-center gap-2">
                    <i class="pi pi-directions text-primary"></i> Transition Map
                </h3>
                <div class="grid">
                    <div *ngFor="let status of allStatuses" class="col-12 px-2">
                        <div class="p-3 border-1 border-default border-round-xl bg-surface-card shadow-1 hover:shadow-2 transition-all">
                            <div class="flex align-items-center gap-3 mb-3 pb-2 border-bottom-1 border-default">
                                <span class="font-bold text-sm uppercase text-secondary w-3rem">FROM</span>
                                <span class="text-lg font-bold text-default px-3 py-1 border-round bg-surface-ground">{{ status }}</span>
                            </div>
                            
                            <div class="flex flex-wrap gap-3">
                                <div *ngFor="let target of allStatuses">
                                    <div *ngIf="status !== target" 
                                         class="flex align-items-center gap-2 px-3 py-2 border-round-lg border-1 transition-all cursor-pointer select-none"
                                         [ngClass]="isAllowed(status, target) ? 'bg-primary border-primary shadow-1' : 'bg-surface-ground border-default opacity-60 hover:opacity-100 hover:bg-surface-200'"
                                         (click)="toggleTransition(status, target)">
                                        
                                        <i class="pi" [ngClass]="isAllowed(status, target) ? 'pi-check-circle text-white' : 'pi-ban text-secondary'"></i>
                                        <span class="font-medium text-sm" [ngClass]="isAllowed(status, target) ? 'text-white' : 'text-secondary'">To {{ target }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>

        <ng-template pTemplate="footer">
            <p-button label="Close" icon="pi pi-check" (onClick)="visible = false" styleClass="p-button-text"></p-button>
        </ng-template>
    </p-dialog>
  `,
    styles: []
})
export class WorkflowConfigComponent {
    workflowService = inject(WorkflowService);

    visible = false;

    // We can pull these from the model or service, sticking to strings for now
    allStatuses = ['Backlog', 'To Do', 'In Progress', 'Testing', 'Blocked', 'Done'];

    rules = this.workflowService.getRules();
    transitionMap = this.workflowService.getTransitionMap();

    show() {
        this.visible = true;
    }

    isAllowed(from: string, to: string): boolean {
        return this.transitionMap()[from]?.includes(to) ?? false;
    }

    toggleTransition(from: string, to: string) {
        const currentMap = this.transitionMap();
        const currentTargets = currentMap[from] || [];

        let newTargets: string[];
        if (currentTargets.includes(to)) {
            newTargets = currentTargets.filter(t => t !== to);
        } else {
            newTargets = [...currentTargets, to];
        }

        const newMap = { ...currentMap, [from]: newTargets };
        this.workflowService.updateTransitionMap(newMap);
    }

    toggleRule(id: string, enabled: boolean) {
        this.workflowService.toggleRule(id, enabled);
    }
}
