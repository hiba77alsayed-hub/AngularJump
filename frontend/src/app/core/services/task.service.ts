import { Injectable } from '@angular/core';
import { BaseService } from './base.service';
import { Observable } from 'rxjs';

export interface Task {
  id: number;
  title: string;
  userId: number;
}

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  constructor(private base: BaseService) {}

  getTasks(): Observable<Task[]> {
    return this.base.get<Task[]>('tasks');
  }

  addTask(task: Partial<Task>): Observable<Task> {
    return this.base.post<Task>('tasks', task);
  }

  deleteTask(id: number): Observable<any> {
    return this.base.delete<any>(`tasks/${id}`);
  }
}
