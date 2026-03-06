import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  template: `
    <div class="login-container">
      <h2>Login</h2>
      <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label>Email</label>
          <input type="email" formControlName="email" placeholder="Enter your email">
          @if (loginForm.get('email')?.touched && loginForm.get('email')?.errors?.['email']) {
            <small class="error-text">Please enter a valid email address.</small>
          }
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" formControlName="password" placeholder="Enter your password">
          @if (loginForm.get('password')?.touched && loginForm.get('password')?.errors?.['required']) {
            <small class="error-text">Password is required.</small>
          }
        </div>
        <button type="submit" [disabled]="loginForm.invalid">Login</button>
      </form>
    </div>
  `,
  styles: [`
    .login-container { 
      max-width: 400px; 
      margin: 100px auto; 
      padding: 30px; 
      border: 1px solid #e0e0e0; 
      border-radius: 12px; 
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      background-color: #ffffff;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }
    h2 { text-align: center; color: #333; margin-bottom: 25px; }
    .form-group { margin-bottom: 20px; }
    label { display: block; margin-bottom: 8px; font-weight: 600; color: #555; font-size: 14px; }
    input { 
      width: 100%; 
      padding: 12px; 
      box-sizing: border-box; 
      border: 1px solid #ddd; 
      border-radius: 6px; 
      font-size: 15px;
      transition: border-color 0.2s;
    }
    input:focus { outline: none; border-color: #007bff; }
    button { 
      width: 100%; 
      padding: 12px; 
      background: #007bff; 
      color: white; 
      border: none; 
      cursor: pointer; 
      border-radius: 6px; 
      font-size: 16px; 
      font-weight: bold;
      transition: background 0.3s;
    }
    button:hover:not(:disabled) { background: #0056b3; }
    button:disabled { background: #ccc; cursor: not-allowed; }
    .error-text { color: #dc3545; font-size: 12px; margin-top: 5px; display: block; }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  onSubmit() {
    if (this.loginForm.valid) {
      const credentials = {
        email: this.loginForm.value.email!,
        password: this.loginForm.value.password!
      };
      
      this.authService.login(credentials).subscribe({
        next: () => this.router.navigate(['/tasks']),
        error: (err) => console.error('Login failed:', err)
      });
    }
  }
}



















// import { Component, inject } from '@angular/core';
// import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
// import { AuthService } from '../../core/services/auth.service';
// import { Router } from '@angular/router';
// import { CommonModule } from '@angular/common';

// @Component({
//   standalone: true,
//   selector: 'app-login',
//   imports: [CommonModule, ReactiveFormsModule],
//   template: `
//     <div class="login-container">
//       <h2>Login</h2>
//       <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
//         <div>
//           <label>Email</label>
//           <input type="email" formControlName="email">
//         </div>
//         <div>
//           <label>Password</label>
//           <input type="password" formControlName="password">
//         </div>
//         <button type="submit" [disabled]="loginForm.invalid">Login</button>
//       </form>
//     </div>
//   `,
//   styles: [`
//     .login-container { max-width: 400px; margin: 100px auto; padding: 20px; border: 1px solid #ccc; border-radius: 8px; }
//     div { margin-bottom: 15px; }
//     input { width: 100%; padding: 8px; box-sizing: border-box; }
//     button { width: 100%; padding: 10px; background: #007bff; color: white; border: none; cursor: pointer; }
//     button:disabled { background: #ccc; }
//   `]
// })
// export class LoginComponent {
//   private fb = inject(FormBuilder);
//   private authService = inject(AuthService);
//   private router = inject(Router);

//   loginForm = this.fb.group({
//     email: ['', [Validators.required, Validators.email]],
//     password: ['', Validators.required]
//   });

//   onSubmit() {
//     if (this.loginForm.valid) {
//       this.authService.login(this.loginForm.value).subscribe({
//         next: () => this.router.navigate(['/tasks']),
//         error: (err) => console.error('Login failed:', err)
//       });
//     }
//   }
// }
