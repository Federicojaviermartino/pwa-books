import {
  animate,
  query,
  stagger,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { BookCardComponent } from '../../components/book-card/book-card.component';
import { BookGridComponent } from '../../components/book-grid/book-grid.component';
import { BookSummary } from '../../models/book.model';
import { BookService } from '../../services/book.service';

type ViewMode = 'cards' | 'table';
type ErrorKind = 'rate-limit' | 'network' | 'unknown';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    BookCardComponent,
    BookGridComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  animations: [
    trigger('listAnimation', [
      transition('* => *', [
        query(
          ':enter',
          [
            style({ opacity: 0, transform: 'translateY(20px)' }),
            stagger(50, [
              animate(
                '300ms ease-out',
                style({ opacity: 1, transform: 'translateY(0)' })
              ),
            ]),
          ],
          { optional: true }
        ),
      ]),
    ]),
  ],
})
export class HomeComponent implements OnInit {
  private bookService = inject(BookService);
  private router = inject(Router);
  private readonly defaultQuery = 'novela';

  books: BookSummary[] = [];
  loading = false;
  query = '';
  lastSearchedTerm = '';
  view: ViewMode = 'cards';
  errorKind: ErrorKind | null = null;
  hasSearched = false;

  ngOnInit(): void {
    this.runSearch(this.defaultQuery);
  }

  search(): void {
    const term = this.query.trim() || this.defaultQuery;
    if (!this.query.trim()) {
      this.query = '';
    }
    this.runSearch(term);
  }

  private runSearch(term: string): void {
    this.lastSearchedTerm = term;
    this.hasSearched = true;
    this.loading = true;
    this.errorKind = null;
    this.bookService.searchBooks(term).subscribe({
      next: (books) => {
        this.books = books;
        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.books = [];
        this.errorKind = this.classifyError(err);
        this.loading = false;
      },
    });
  }

  goToDetail(book: BookSummary): void {
    this.router.navigate(['/book', book.key], {
      state: { summary: book },
    });
  }

  private classifyError(err: HttpErrorResponse): ErrorKind {
    if (err.status === 429 || err.status === 403) {
      return 'rate-limit';
    }
    if (err.status === 0) {
      return 'network';
    }
    return 'unknown';
  }
}
