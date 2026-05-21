import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';

import { BookSummary } from '../../models/book.model';

@Component({
  selector: 'app-book-grid',
  standalone: true,
  imports: [MatTableModule, MatIconModule],
  templateUrl: './book-grid.component.html',
  styleUrl: './book-grid.component.scss',
})
export class BookGridComponent {
  @Input({ required: true }) books: BookSummary[] = [];
  @Output() selected = new EventEmitter<BookSummary>();

  readonly displayedColumns = ['title', 'author', 'year', 'editions'];

  authors(book: BookSummary): string {
    return book.authorName.length > 0
      ? book.authorName.slice(0, 2).join(', ')
      : 'Autor desconocido';
  }

  onRowClick(book: BookSummary): void {
    this.selected.emit(book);
  }
}
