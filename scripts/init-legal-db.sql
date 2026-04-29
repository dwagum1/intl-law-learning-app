CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS legal_documents (
  id BIGSERIAL PRIMARY KEY,
  source_id TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  court TEXT NOT NULL,
  year INT NOT NULL,
  source_url TEXT NOT NULL,
  doctrine_tags TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS legal_document_chunks (
  id BIGSERIAL PRIMARY KEY,
  document_id BIGINT NOT NULL REFERENCES legal_documents(id) ON DELETE CASCADE,
  chunk_index INT NOT NULL,
  content TEXT NOT NULL,
  embedding VECTOR(1536),
  search_vector tsvector GENERATED ALWAYS AS (to_tsvector('english', content)) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS legal_chunk_unique_idx
  ON legal_document_chunks(document_id, chunk_index);

CREATE INDEX IF NOT EXISTS legal_chunks_search_idx
  ON legal_document_chunks USING GIN (search_vector);

CREATE INDEX IF NOT EXISTS legal_chunks_embedding_idx
  ON legal_document_chunks USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);
