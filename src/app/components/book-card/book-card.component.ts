import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';

import { BookSummary } from '../../models/book.model';
import { BookService } from '../../services/book.service';

@Component({
  selector: 'app-book-card',
  standalone: true,
  imports: [MatCardModule, MatChipsModule, MatIconModule],
  templateUrl: './book-card.component.html',
  styleUrl: './book-card.component.scss',
})
export class BookCardComponent {
  @Input({ required: true }) book!: BookSummary;
  @Output() selected = new EventEmitter<BookSummary>();

  constructor(private bookService: BookService) {}

  get coverUrl(): string {
    return this.bookService.coverUrl(this.book.coverId, 'M');
  }

  get authors(): string {
    return this.book.authorName.length > 0
      ? this.book.authorName.slice(0, 2).join(', ')
      : 'Autor desconocido';
  }

  onClick(): void {
    this.selected.emit(this.book);
  }
}
