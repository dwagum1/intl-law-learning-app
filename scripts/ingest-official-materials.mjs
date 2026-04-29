import { Pool } from "pg";

const seed = [
  {
    sourceId: "icj-corfu-1949",
    title: "Corfu Channel (Merits)",
    court: "ICJ",
    year: 1949,
    sourceUrl: "https://www.icj-cij.org/case/1",
    doctrineTags: ["State Responsibility", "Due Diligence", "Evidence"],
    content:
      "The Court held Albania internationally responsible for failing to notify shipping of a known minefield in its territorial waters. The decision emphasized inferential evidence and the duty not to knowingly allow territory to be used for acts contrary to the rights of other states.",
  },
  {
    sourceId: "icj-nicaragua-1986",
    title: "Military and Paramilitary Activities in and against Nicaragua",
    court: "ICJ",
    year: 1986,
    sourceUrl: "https://www.icj-cij.org/case/70",
    doctrineTags: ["Use of Force", "Non-Intervention", "Self-Defense"],
    content:
      "The judgment found that support for armed groups and the mining of ports violated principles of non-intervention and the prohibition on use of force. The Court addressed the requirements for collective self-defense and the overlap between Charter norms and customary international law.",
  },
  {
    sourceId: "itlos-saiga-1999",
    title: "M/V Saiga (No. 2)",
    court: "ITLOS",
    year: 1999,
    sourceUrl: "https://www.itlos.org/en/main/cases/list-of-cases/case-no-2/",
    doctrineTags: ["Law of the Sea", "Hot Pursuit", "Use of Force at Sea"],
    content:
      "ITLOS addressed the legality of arrest and detention in maritime enforcement and discussed necessity and proportionality in the use of force at sea. The ruling is frequently used in teaching law-of-the-sea enforcement standards.",
  },
  {
    sourceId: "pca-scs-2016",
    title: "South China Sea Arbitration Award",
    court: "PCA",
    year: 2016,
    sourceUrl: "https://pca-cpa.org/en/cases/7/",
    doctrineTags: ["Law of the Sea", "Maritime Entitlements", "UNCLOS"],
    content:
      "The tribunal interpreted UNCLOS provisions concerning maritime entitlements, the legal status of features, and obligations relating to marine environmental protection. The award is a major modern authority on interpretation of UNCLOS in contested waters.",
  },
  {
    sourceId: "un-charter-article-2-4",
    title: "UN Charter Article 2(4)",
    court: "United Nations Charter",
    year: 1945,
    sourceUrl: "https://www.un.org/en/about-us/un-charter/full-text",
    doctrineTags: ["Use of Force", "UN Charter", "Collective Security"],
    content:
      "Article 2(4) requires all members to refrain from the threat or use of force against the territorial integrity or political independence of any state. This provision is central to modern jus ad bellum analysis.",
  },
];

function splitIntoChunks(text, chunkSize = 450) {
  const chunks = [];
  let idx = 0;
  for (let start = 0; start < text.length; start += chunkSize) {
    chunks.push({ chunkIndex: idx++, content: text.slice(start, start + chunkSize) });
  }
  return chunks;
}

function buildPseudoEmbedding(text, dimensions = 1536) {
  const vector = Array.from({ length: dimensions }, () => 0);
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    vector[i % dimensions] += (code % 97) / 97;
  }
  const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  const normalized = vector.map((value) => value / magnitude);
  return `[${normalized.join(",")}]`;
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required.");
  }
  const pool = new Pool({ connectionString });

  for (const doc of seed) {
    const insertDoc = await pool.query(
      `
      INSERT INTO legal_documents (source_id, title, court, year, source_url, doctrine_tags)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (source_id)
      DO UPDATE SET
        title = EXCLUDED.title,
        court = EXCLUDED.court,
        year = EXCLUDED.year,
        source_url = EXCLUDED.source_url,
        doctrine_tags = EXCLUDED.doctrine_tags,
        updated_at = NOW()
      RETURNING id
      `,
      [doc.sourceId, doc.title, doc.court, doc.year, doc.sourceUrl, doc.doctrineTags],
    );

    const documentId = insertDoc.rows[0].id;
    await pool.query("DELETE FROM legal_document_chunks WHERE document_id = $1", [documentId]);

    const chunks = splitIntoChunks(doc.content);
    for (const chunk of chunks) {
      await pool.query(
        `
        INSERT INTO legal_document_chunks (document_id, chunk_index, content, embedding)
        VALUES ($1, $2, $3, $4::vector)
        `,
        [documentId, chunk.chunkIndex, chunk.content, buildPseudoEmbedding(chunk.content)],
      );
    }
  }

  await pool.end();
  console.log(`Ingested ${seed.length} official legal documents.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
