import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSliderModule } from '@angular/material/slider';
import { MatTabsModule } from '@angular/material/tabs';
import { FormsModule } from '@angular/forms';

import { BookDetail, BookSummary } from '../../models/book.model';
import { BookService } from '../../services/book.service';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatExpansionModule,
    MatIconModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatSliderModule,
    MatTabsModule,
  ],
  templateUrl: './detail.component.html',
  styleUrl: './detail.component.scss',
})
export class DetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private bookService = inject(BookService);
  private translator = inject(TranslationService);

  summary?: BookSummary;
  detail?: BookDetail;
  loading = true;
  error = false;
  showAllDetails = false;

  descriptionEs = '';
  descriptionTranslating = false;
  descriptionTranslated = false;

  ngOnInit(): void {
    const navState = this.router.getCurrentNavigation()?.extras.state as
      | { summary?: BookSummary }
      | undefined;
    const historyState = (history.state ?? {}) as { summary?: BookSummary };
    this.summary = navState?.summary ?? historyState.summary;

    const workId = this.route.snapshot.paramMap.get('id');
    if (!workId) {
      this.error = true;
      this.loading = false;
      return;
    }

    this.bookService
      .getBookByKey(workId)
      .pipe(
        catchError(() => {
          this.error = true;
          return of(undefined);
        })
      )
      .subscribe((detail) => {
        this.detail = detail;
        this.loading = false;
        this.prepareDescription();
      });
  }

  back(): void {
    this.router.navigate(['/']);
  }

  toggleAllDetails(): void {
    this.showAllDetails = !this.showAllDetails;
  }

  get coverUrl(): string {
    const coverId =
      this.detail?.covers?.[0] ?? this.summary?.coverId ?? undefined;
    return this.bookService.coverUrl(coverId, 'L');
  }

  get title(): string {
    return this.detail?.title ?? this.summary?.title ?? 'Detalle del libro';
  }

  get authors(): string {
    return this.summary?.authorName?.length
      ? this.summary.authorName.join(', ')
      : 'Autor desconocido';
  }

  get subjects(): string[] {
    return (this.detail?.subjects ?? this.summary?.subject ?? []).slice(0, 12);
  }

  private prepareDescription(): void {
    const raw = this.detail?.description?.trim();
    if (!raw) {
      this.descriptionEs = 'Sin descripción disponible.';
      return;
    }
    if (this.isSpanish(raw)) {
      this.descriptionEs = raw;
      return;
    }

    this.descriptionTranslating = true;
    this.translator.translate(raw, 'en', 'es').subscribe({
      next: (translated) => {
        this.descriptionEs = translated || raw;
        this.descriptionTranslated = true;
        this.descriptionTranslating = false;
      },
      error: () => {
        this.descriptionEs = raw;
        this.descriptionTranslating = false;
      },
    });
  }

  private isSpanish(text: string): boolean {
    const accents = /[áéíóúñ¿¡üÁÉÍÓÚÑÜ]/;
    const stopwords =
      /\b(el|la|los|las|un|una|unos|unas|de|del|en|y|que|por|para|con|sin|sobre|este|esta|estos|estas|es|son|fue|ser)\b/i;
    return accents.test(text) || stopwords.test(text);
  }
}
