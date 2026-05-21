import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, MatToolbarModule, MatIconModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  private router = inject(Router);
  title = 'PWA Books';

  goHome(): void {
    if (this.router.url === '/' || this.router.url === '') {
      window.location.assign(window.location.pathname);
    } else {
      this.router.navigateByUrl('/');
    }
  }
}
