import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';

interface MyMemoryResponse {
  responseData: {
    translatedText: string;
    match: number;
  };
  responseStatus: number;
}

@Injectable({ providedIn: 'root' })
export class TranslationService {
  private http = inject(HttpClient);
  private endpoint = 'https://api.mymemory.translated.net/get';
  private cache = new Map<string, Observable<string>>();
  private readonly maxChunkSize = 480;

  translate(text: string, from = 'en', to = 'es'): Observable<string> {
    const trimmed = text.trim();
    if (!trimmed) {
      return of('');
    }
    const key = `${from}|${to}|${trimmed}`;
    const cached = this.cache.get(key);
    if (cached) {
      return cached;
    }

    const chunks = this.splitInChunks(trimmed, this.maxChunkSize);
    const result$ = forkJoin(
      chunks.map((chunk) => this.translateChunk(chunk, from, to))
    ).pipe(
      map((parts) => parts.join(' ').trim()),
      shareReplay(1)
    );

    this.cache.set(key, result$);
    return result$;
  }

  private translateChunk(
    chunk: string,
    from: string,
    to: string
  ): Observable<string> {
    return this.http
      .get<MyMemoryResponse>(this.endpoint, {
        params: { q: chunk, langpair: `${from}|${to}` },
      })
      .pipe(
        map((res) => res?.responseData?.translatedText ?? chunk),
        catchError(() => of(chunk))
      );
  }

  private splitInChunks(text: string, size: number): string[] {
    if (text.length <= size) {
      return [text];
    }
    const sentences = text.split(/(?<=[.!?])\s+/);
    const chunks: string[] = [];
    let current = '';
    for (const sentence of sentences) {
      const candidate = (current + ' ' + sentence).trim();
      if (candidate.length > size) {
        if (current) chunks.push(current.trim());
        current = sentence;
      } else {
        current = candidate;
      }
    }
    if (current) chunks.push(current.trim());
    return chunks;
  }
}
