export interface BookSummary {
  key: string;
  title: string;
  authorName: string[];
  firstPublishYear?: number;
  coverId?: number;
  isbn: string[];
  publisher: string[];
  language: string[];
  numberOfPagesMedian?: number;
  subject: string[];
  ratingsAverage?: number;
  ratingsCount?: number;
  editionCount?: number;
  popularityScore: number;
  readerRating: number;
}

export interface BookDetail {
  key: string;
  title: string;
  description?: string;
  covers: number[];
  subjects: string[];
  firstPublishDate?: string;
}
