import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { BookDetail, BookSummary } from '../models/book.model';

interface SearchResponse {
  docs: SearchDoc[];
  numFound: number;
}

interface SearchDoc {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  isbn?: string[];
  publisher?: string[];
  language?: string[];
  number_of_pages_median?: number;
  subject?: string[];
  ratings_average?: number;
  ratings_count?: number;
  edition_count?: number;
}

interface WorkResponse {
  key: string;
  title: string;
  description?: string | { value: string };
  covers?: number[];
  subjects?: string[];
  first_publish_date?: string;
}

@Injectable({ providedIn: 'root' })
export class BookService {
  private http = inject(HttpClient);
  private baseUrl = 'https://openlibrary.org';
  private placeholder = 'https://placehold.co/200x300?text=Sin+portada';

  searchBooks(query: string, limit: number = 24): Observable<BookSummary[]> {
    return this.http
      .get<SearchResponse>(`${this.baseUrl}/search.json`, {
        params: {
          q: query,
          limit,
          language: 'spa',
          fields: this.searchFields(),
        },
      })
      .pipe(map((res) => (res.docs ?? []).map((d) => this.mapSummary(d))));
  }

  getBookByKey(workId: string): Observable<BookDetail> {
    return this.http
      .get<WorkResponse>(`${this.baseUrl}/works/${workId}.json`)
      .pipe(map((res) => this.mapDetail(res)));
  }

  coverUrl(coverId: number | undefined, size: 'S' | 'M' | 'L' = 'M'): string {
    return coverId
      ? `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`
      : this.placeholder;
  }

  private mapSummary(d: SearchDoc): BookSummary {
    const workId = (d.key || '').replace('/works/', '');
    return {
      key: workId,
      title: d.title ?? 'Sin título',
      authorName: d.author_name ?? [],
      firstPublishYear: d.first_publish_year,
      coverId: d.cover_i,
      isbn: (d.isbn ?? []).slice(0, 5),
      publisher: (d.publisher ?? []).slice(0, 5),
      language: d.language ?? [],
      numberOfPagesMedian: d.number_of_pages_median,
      subject: (d.subject ?? []).slice(0, 8),
      ratingsAverage: d.ratings_average,
      ratingsCount: d.ratings_count,
      editionCount: d.edition_count,
      popularityScore: this.computePopularity(d),
      readerRating: Math.round((d.ratings_average ?? 3.5) * 10) / 10,
    };
  }

  private mapDetail(res: WorkResponse): BookDetail {
    let description: string | undefined;
    if (typeof res.description === 'string') {
      description = res.description;
    } else if (res.description && 'value' in res.description) {
      description = res.description.value;
    }

    return {
      key: (res.key || '').replace('/works/', ''),
      title: res.title,
      description,
      covers: res.covers ?? [],
      subjects: res.subjects ?? [],
      firstPublishDate: res.first_publish_date,
    };
  }

  private computePopularity(d: SearchDoc): number {
    const editions = d.edition_count ?? 1;
    const ratings = d.ratings_count ?? 0;
    const raw = Math.log10(editions + 1) * 25 + Math.log10(ratings + 1) * 15;
    return Math.min(100, Math.round(raw));
  }

  private searchFields(): string {
    return [
      'key',
      'title',
      'author_name',
      'first_publish_year',
      'cover_i',
      'isbn',
      'publisher',
      'language',
      'number_of_pages_median',
      'subject',
      'ratings_average',
      'ratings_count',
      'edition_count',
    ].join(',');
  }
}
