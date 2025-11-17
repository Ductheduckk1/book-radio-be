import { ViewColumn, ViewEntity } from 'typeorm';

@ViewEntity({
  name: 'trending_books',
  expression: `
    SELECT t.id,
           t.title,
           COALESCE(play.play_count, 0) AS play_count,
           COALESCE(l.like_count, 0) AS like_count,
           (COALESCE(play.play_count, 0) * 1 +
            COALESCE(l.like_count, 0) * 2) AS score
    FROM public.books t
    LEFT JOIN (
        SELECT book_id, COUNT(*) AS play_count
        FROM public.reading_history
        WHERE created_at >= now() - interval '7 days'
        GROUP BY book_id
    ) play ON play.book_id = t.id
    LEFT JOIN (
        SELECT book_id, COUNT(*) AS like_count
        FROM public.likes
        WHERE created_at >= now() - interval '7 days'
        GROUP BY book_id
    ) l ON l.book_id = t.id
    WHERE t.deleted_at IS NULL
    ORDER BY score DESC
  `,
})
export class TrendingBookView {
  @ViewColumn()
  id: number;

  @ViewColumn()
  title: string;

  @ViewColumn()
  play_count: number;

  @ViewColumn()
  like_count: number;

  @ViewColumn()
  add_count: number;

  @ViewColumn()
  score: number;
}
