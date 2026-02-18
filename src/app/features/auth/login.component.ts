import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { FloatLabelModule } from 'primeng/floatlabel';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, CardModule, InputTextModule, ButtonModule, FloatLabelModule, FormsModule],
  template: `
    <div class="flex align-items-center justify-content-center min-h-screen bg-blue-50">
      <p-card header="Jupiter Login" [style]="{ width: '360px' }" styleClass="shadow-4">
        <div class="flex flex-column gap-4 mt-4">
          <p-floatlabel>
            <input pInputText id="username" [(ngModel)]="username" class="w-full" />
            <label for="username">Username</label>
          </p-floatlabel>
          
          <p-floatlabel>
            <input pInputText id="password" type="password" [(ngModel)]="password" class="w-full" />
            <label for="password">Password</label>
          </p-floatlabel>

          <p-button label="Sign In" (onClick)="onLogin()" styleClass="w-full"></p-button>
          
          <div class="text-center text-500 text-sm">
            <p>Demo: Click 'Sign In' to enter</p>
          </div>
        </div>
      </p-card>
    </div>
  `
})
export class LoginComponent {
  username = '';
  password = '';

  private authService = inject(AuthService);

  onLogin() {
    this.authService.login();
  }
}
