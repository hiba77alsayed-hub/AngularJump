import { Component, inject, OnInit, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TaskService, Task } from '../../core/services/task.service';
import { AuthService } from '../../core/services/auth.service';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-task-list',
  imports: [FormsModule], 
  template: `
    <div class="task-container">
      @if (isLoading()) {
        <div class="loading-overlay">Loading...</div>
      }
      <header>
        <h3>Task List (Welcome, {{ authService.currentUser()?.email }})</h3>
        <button (click)="authService.logout()">Logout</button>
      </header>

      @if (authService.isAdmin()) {
        <div class="add-task">
          <h4>Add New Task</h4>
          <div class="form-group">
              <input [(ngModel)]="newTaskTitle" placeholder="Task Title">
              <select [(ngModel)]="selectedUserId">
                  <option [value]="null" disabled selected>Select User</option>
                  @for (user of users(); track user.id) {
                    <option [value]="user.id">{{ user.email }} ({{ user.role }})</option>
                  }
              </select>
              <button (click)="addTask()" [disabled]="!newTaskTitle || !selectedUserId">Add Task</button>
          </div>
        </div>
      }

      <div class="tasks-section">
        @if (tasks().length > 0) {
          <ul>
            @for (task of tasks(); track task.id) {
              <li>
                <div class="task-info">
                    <span class="task-title">{{ task.title }}</span>
                    @if (authService.isAdmin()) {
                      <span class="assigned-to">
                          Assigned to: {{ getUserEmail(task.userId) }}
                      </span>
                    }
                </div>
                @if (authService.isAdmin()) {
                  <button (click)="deleteTask(task.id)" class="delete-btn">Delete</button>
                }
              </li>
            }
          </ul>
        } @else {
          <p class="no-tasks">No tasks found for your account.</p>
        }
      </div>
    </div>
  `,
  styles: [`
    .task-container { position: relative; max-width: 700px; margin: 50px auto; padding: 20px; border: 1px solid #ccc; border-radius: 8px; font-family: sans-serif; background: white; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 2px solid #eee; padding-bottom: 10px; }
    .add-task { margin-bottom: 30px; padding: 20px; background: #f8f9fa; border-radius: 8px; border: 1px solid #e9ecef; }
    .form-group { display: flex; gap: 10px; flex-wrap: wrap; }
    input, select { padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; }
    input { flex: 2; min-width: 200px; }
    select { flex: 1; min-width: 150px; }
    ul { list-style: none; padding: 0; }
    li { display: flex; justify-content: space-between; padding: 15px; border-bottom: 1px solid #eee; align-items: center; }
    li:last-child { border-bottom: none; }
    .task-info { display: flex; flex-direction: column; }
    .task-title { font-weight: 500; font-size: 16px; }
    .assigned-to { font-size: 12px; color: #6c757d; margin-top: 4px; }
    button { padding: 10px 20px; cursor: pointer; border-radius: 4px; border: 1px solid #ccc; transition: all 0.2s; }
    .add-task button { background: #28a745; color: white; border: none; font-weight: bold; }
    .add-task button:hover { background: #218838; }
    .add-task button:disabled { background: #6c757d; cursor: not-allowed; }
    .delete-btn { background: #dc3545; color: white; border: none; padding: 6px 12px; font-size: 13px; }
    .delete-btn:hover { background: #c82333; }
    .no-tasks { text-align: center; color: #6c757d; padding: 20px; }
    .loading-overlay { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(255,255,255,0.7); display: flex; justify-content: center; align-items: center; z-index: 1000; font-weight: bold; color: #007bff; }
  `]
})
export class TaskListComponent implements OnInit {
  protected taskService = inject(TaskService);
  protected authService = inject(AuthService);
  private destroyRef = inject(DestroyRef);
  
  tasks = signal<Task[]>([]);
  users = signal<any[]>([]);
  isLoading = signal(false);
  newTaskTitle = '';
  selectedUserId: number | null = null;

  ngOnInit() {
    this.loadTasks();
    if (this.authService.isAdmin()) {
      this.loadUsers();
    }
  }

  loadTasks() {
    this.isLoading.set(true);
    this.taskService.getTasks().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error loading tasks:', err);
        this.isLoading.set(false);
      }
    });
  }

  loadUsers() {
    this.isLoading.set(true);
    this.authService.getUsers().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (users) => {
        this.users.set(users);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error loading users:', err);
        this.isLoading.set(false);
      }
    });
  }

  getUserEmail(userId: number): string {
    const user = this.users().find(u => u.id === userId);
    return user ? user.email : `User ID: ${userId}`;
  }

  addTask() {
    if (!this.newTaskTitle.trim() || !this.selectedUserId) return;
    this.isLoading.set(true);
    this.taskService.addTask({ 
      title: this.newTaskTitle, 
      userId: Number(this.selectedUserId) 
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.newTaskTitle = '';
        this.selectedUserId = null;
        this.loadTasks();
      },
      error: () => this.isLoading.set(false)
    });
  }

  deleteTask(id: number) {
    if (confirm('Are you sure you want to delete this task?')) {
      this.isLoading.set(true);
      this.taskService.deleteTask(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => this.loadTasks(),
        error: () => this.isLoading.set(false)
      });
    }
  }
}

