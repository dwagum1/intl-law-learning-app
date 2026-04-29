import { Pool } from "pg";

export interface OfficialDocumentHit {
  sourceId: string;
  title: string;
  court: string;
  year: number;
  excerpt: string;
  url: string;
  rank: number;
}

let pool: Pool | null = null;

function getPool(): Pool | null {
  if (!process.env.DATABASE_URL) {
    return null;
  }
  if (!pool) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }
  return pool;
}

function buildPseudoEmbedding(text: string, dimensions = 1536): string {
  const vector = Array.from({ length: dimensions }, () => 0);
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    vector[i % dimensions] += (code % 97) / 97;
  }
  const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  const normalized = vector.map((value) => value / magnitude);
  return `[${normalized.join(",")}]`;
}

/**
 * Retrieves top legal-document chunks using PostgreSQL full-text ranking.
 * Tables are designed to support pgvector, but this baseline keeps ranking
 * reliable even before embeddings are populated.
 */
export async function retrieveOfficialDocumentHits(
  question: string,
  limit = 4,
): Promise<OfficialDocumentHit[]> {
  const db = getPool();
  if (!db || !question.trim()) {
    return [];
  }

  const query = `
    WITH q AS (
      SELECT websearch_to_tsquery('english', $1) AS tsq
    )
    SELECT
      c.id::text AS source_id,
      d.title,
      d.court,
      d.year,
      c.content,
      d.source_url,
      ts_rank_cd(c.search_vector, q.tsq) AS rank,
      CASE
        WHEN c.embedding IS NULL THEN 0
        ELSE (1 - (c.embedding <=> $3::vector))
      END AS vector_score
    FROM legal_document_chunks c
    JOIN legal_documents d ON d.id = c.document_id
    JOIN q ON true
    WHERE c.search_vector @@ q.tsq
    ORDER BY (ts_rank_cd(c.search_vector, q.tsq) + CASE WHEN c.embedding IS NULL THEN 0 ELSE (1 - (c.embedding <=> $3::vector)) END) DESC, d.year DESC
    LIMIT $2;
  `;

  const queryEmbedding = buildPseudoEmbedding(question);

  const result = await db.query<{
    source_id: string;
    title: string;
    court: string;
    year: number;
    content: string;
    source_url: string;
    rank: number;
    vector_score: number;
  }>(query, [question, limit, queryEmbedding]);

  return result.rows.map((row) => ({
    sourceId: row.source_id,
    title: row.title,
    court: row.court,
    year: row.year,
    excerpt: row.content.slice(0, 700),
    url: row.source_url,
    rank: row.rank + row.vector_score,
  }));
}
