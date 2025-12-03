import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-container">
      <h1>AutoProctor Dashboard</h1>
      <div class="actions">
        <a routerLink="/exam" class="start-btn">Start New Exam Session</a>
      </div>
      
      <div class="info-box">
        <h3>Instructions</h3>
        <ul>
          <li>Click "Start New Exam Session" to begin.</li>
          <li>Allow camera and microphone permissions when prompted.</li>
          <li>A unique Test Attempt ID will be generated for you.</li>
          <li>Try switching tabs or looking away to test proctoring features.</li>
        </ul>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      max-width: 800px;
      margin: 50px auto;
      text-align: center;
      font-family: sans-serif;
    }
    .start-btn {
      display: inline-block;
      background-color: #007bff;
      color: white;
      padding: 15px 30px;
      text-decoration: none;
      border-radius: 5px;
      font-size: 1.2rem;
      margin: 20px 0;
    }
    .info-box {
      background-color: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      text-align: left;
      margin-top: 30px;
    }
  `]
})
export class DashboardComponent {}
