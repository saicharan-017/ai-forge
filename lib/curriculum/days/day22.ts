import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, orderq, predictq, tf } from "../helpers";

export const day22: Lesson = {
  day: 22,
  week: 5,
  title: "Vector databases",
  subtitle: "Store embeddings with metadata, search them through approximate indexes, and choose sensible trade-offs.",
  domains: ["rag", "backend", "ai"],
  minutes: 120,
  objectives: [
    "Explain what a vector database adds beyond a list of vectors in memory.",
    "Compare exact nearest-neighbor search with approximate indexes such as HNSW and IVF.",
    "Apply metadata filters and namespaces without leaking data across users.",
    "Write pgvector schema, upsert, and similarity query statements.",
    "Evaluate recall, latency, and storage cost for a retrieval workload.",
  ],
  prerequisites: ["Day 21: embeddings and cosine similarity", "Day 13: SQL tables, joins, and indexes"],
  why: "A search feature that scans every vector in Python works for a demo and fails as the corpus grows. A vector database persists vectors, handles concurrent updates, filters by metadata, and uses an index to keep queries fast. Choosing the index and filter strategy is a product decision because it affects relevance, latency, and infrastructure cost.",
  analogy:
    "A library catalog stores a card for every book and a map of where each book sits. The catalog is the database; the map is the index. An approximate index is a quick route through the shelves that usually reaches the right area but can miss a distant book. Metadata filters are rules such as 'only the science floor' or 'only books added this year'.",
  simpler:
    "A vector database stores vectors and information about each item, then finds the closest vectors to a query. An index makes that search fast by accepting a small chance of missing an exact match.",
  telugu:
    "Vector database అంటే embeddings మరియు వాటి metadata ను భద్రపరిచి, query vector కు దగ్గరగా ఉన్న వాటిని వేగంగా వెతికే వ్యవస్థ. ANN index పూర్తి ఖచ్చితత్వాన్ని కాకుండా వేగాన్ని ఎక్కువగా ఇస్తుంది. Namespace మరియు metadata filters ద్వారా ఒక వినియోగదారుకు సంబంధించిన డేటాను మాత్రమే చూపించాలి.",
  realProduct:
    "A documentation assistant may store thousands of chunks and must answer within a normal page-load budget. The database returns the nearest chunks, applies a tenant filter, and records similarity scores for the interface. Without access control at the query layer, retrieval can surface another customer's private document even if the model never intended to reveal it.",
  sections: [
    {
      id: "d22-s1",
      title: "From a list of vectors to a database",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "In the previous lesson, similarity search was a loop over a Python list. That is **exact search**: every vector is compared, so the best match is guaranteed, but the work grows with the collection size. A **vector database** adds the parts a product needs: durable storage, concurrent reads and writes, metadata fields, filtering, backups, and access control.\n\nA vector row usually contains an identifier, the vector itself, the original text or a pointer to it, and metadata such as document title, section, language, tenant, and update time. The metadata is not decoration. It powers filters and citations, and it lets you delete every chunk that belongs to a removed document.\n\n**Exact k-nearest-neighbor search** (kNN) compares the query against all candidates. **Approximate nearest-neighbor search** (ANN) uses an index to examine a smaller set of likely candidates. ANN trades a small amount of recall for a large reduction in work. The right choice depends on corpus size, latency targets, and how costly a missed result is.",
        },
        {
          type: "diagram",
          id: "database",
          caption: "A vector table stores ids, vectors, text, and metadata; an index narrows the search before exact scoring.",
        },
        {
          type: "table",
          headers: ["Property", "Exact search", "Approximate search"],
          rows: [
            ["Result quality", "Returns the true nearest neighbors", "Usually returns close neighbors, may miss some"],
            ["Query cost", "Grows with every stored vector", "Grows with index parameters and candidate count"],
            ["Build cost", "No index build", "Index construction and memory overhead"],
            ["Best fit", "Small collections, offline jobs, evaluation", "Large collections with latency requirements"],
          ],
        },
        {
          type: "check",
          question: mcq(
            "d22-c1",
            "Vector database basics",
            "rag",
            "What is the main reason to move vector search from an in-memory Python list to a vector database?",
            [
              "The database makes embeddings more accurate",
              "It adds persistence, filtering, concurrency, and indexed search",
              "It removes the need for an embedding model",
              "It guarantees that every retrieved passage is correct",
            ],
            1,
            "The embedding model still determines meaning and quality. The database provides storage, metadata filters, concurrent access, and faster search.",
          ),
        },
      ],
    },
    {
      id: "d22-s2",
      title: "How ANN indexes work",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**HNSW** (Hierarchical Navigable Small World) builds a layered graph. Each vector is a node connected to nearby nodes. A query enters at a sparse upper layer, moves toward closer nodes, then descends into denser layers for a finer search. The search explores a limited number of neighbors, controlled by parameters such as the graph degree and the search breadth. More exploration usually improves recall and costs more time.\n\n**IVF** (Inverted File) groups vectors into lists using a clustering step. At query time, the search visits only the lists whose centers are closest to the query. The number of visited lists is a parameter: more lists improve recall and increase work. IVF indexes need representative data to build good clusters.\n\nBoth methods are approximate. A relevant vector can sit just outside the explored region and never be scored. Production teams measure **recall@k** on a labeled set: for each query, does the correct chunk appear in the returned top k? They also track latency percentiles and index build time. A configuration that looks fast but misses evidence is not a good retrieval system.\n\nIndex parameters interact with filtering. If a filter removes most candidates, the index may explore many neighbors before finding enough matches. Some databases support iterative scans or filtered graph traversal to soften this. It is safer to test with realistic filters than to assume the default plan is fine.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Approximate means it can miss",
          content:
            "ANN is not a guarantee. A missed chunk becomes a missing citation or an unsupported answer, and the model cannot cite what it never received. Keep an exact-search path for evaluation and for small or high-stakes collections.",
        },
        {
          type: "check",
          question: tf(
            "d22-c2",
            "ANN indexes",
            "backend",
            "An HNSW index always returns the exact nearest neighbor.",
            false,
            "HNSW explores a limited portion of the graph. It is fast and usually accurate, but it is approximate and can miss the exact closest vector.",
          ),
        },
      ],
    },
    {
      id: "d22-s3",
      title: "Metadata filters and namespaces",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "A **metadata filter** restricts search to rows that satisfy a condition, such as `language = 'en'`, `document_id = 42`, or `updated_at > '2026-01-01'`. Filters turn a general index into a product feature: search only the current course, only documents the user can access, or only the section about billing.\n\nA **namespace** is a coarse partition, often one per tenant or per environment. It keeps collections logically separate and makes accidental cross-customer retrieval less likely. A namespace is not a replacement for authorization. The server must still verify that the authenticated user may access that namespace before running the query.\n\nFilter placement matters. **Pre-filtering** narrows the candidate set before the vector search. It prevents unauthorized rows from being scored, but a selective filter can leave too few candidates for the ANN index. **Post-filtering** searches first and removes rows afterward. It can return fewer than k results because many candidates may be filtered out. Test with the filters your users actually use and check whether you still receive enough evidence.",
        },
        {
          type: "compare",
          leftTitle: "Pre-filter",
          left: [
            "Applies conditions before ranking",
            "Avoids scoring rows the user cannot see",
            "Can starve an ANN index when the filter is very selective",
            "Usually the safer default for access control",
          ],
          rightTitle: "Post-filter",
          right: [
            "Ranks first, then removes rows",
            "Always evaluates the full candidate set",
            "Can return fewer than k results",
            "Requires care so hidden rows never reach the response",
          ],
        },
        {
          type: "code",
          language: "sql",
          title: "Namespace filter in a similarity query",
          code: `select c.id, c.section, c.content,
       1 - (c.embedding <=> $1::vector) as cosine_similarity
from chunks c
join documents d on d.id = c.document_id
where d.namespace = $2
order by c.embedding <=> $1::vector
limit $3;`,
          explanation:
            "The namespace condition restricts the rows before ranking. The order clause uses cosine distance so the smallest distance comes first. The select list computes similarity for display and later thresholding.",
        },
        {
          type: "check",
          question: mcq(
            "d22-c3",
            "Namespaces",
            "backend",
            "What is the safest role for a namespace in a multi-tenant application?",
            [
              "It replaces authentication and permission checks",
              "It partitions data, while the server still verifies access",
              "It encrypts every vector automatically",
              "It guarantees that filters never remove relevant rows",
            ],
            1,
            "A namespace reduces accidental mixing, but authorization must still be enforced by the server and database policies. Partitioning alone is not access control.",
          ),
        },
      ],
    },
    {
      id: "d22-s4",
      title: "pgvector in practice",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**pgvector** is a PostgreSQL extension that adds a vector column type and distance operators. It lets one database hold relational metadata and embeddings together, which simplifies transactions and permissions. Enable it with `create extension if not exists vector;` in a database where you have permission to install extensions.\n\nA column is declared with a fixed dimension, for example `vector(1536)`. Every inserted vector must match that dimension. The dimension must match the embedding model. Changing the model usually means creating a new column or table and re-embedding the corpus, because old and new vectors cannot be compared.\n\nThe main distance operators are `<->` for Euclidean distance, `<#>` for negative inner product, and `<=>` for cosine distance. For cosine distance, smaller is closer. Create an index with the matching operator class: `vector_l2_ops`, `vector_ip_ops`, or `vector_cosine_ops`. An index built with the wrong operator class will not serve the query you wrote.",
        },
        {
          type: "code",
          language: "sql",
          title: "Schema, HNSW index, and upsert",
          code: `create extension if not exists vector;

create table documents (
  id bigint generated always as identity primary key,
  namespace text not null,
  title text not null,
  updated_at timestamptz not null default now()
);

create table chunks (
  id bigint generated always as identity primary key,
  document_id bigint not null references documents(id) on delete cascade,
  chunk_index integer not null,
  section text not null,
  content text not null,
  embedding vector(1536) not null,
  unique (document_id, chunk_index)
);

create index chunks_embedding_hnsw
  on chunks using hnsw (embedding vector_cosine_ops)
  with (m = 16, ef_construction = 64);

insert into chunks (document_id, chunk_index, section, content, embedding)
values ($1, $2, $3, $4, $5::vector)
on conflict (document_id, chunk_index) do update set
  section = excluded.section,
  content = excluded.content,
  embedding = excluded.embedding;`,
          explanation:
            "The unique constraint gives the upsert a stable target, so re-ingesting a document replaces the existing chunk instead of duplicating it. The HNSW index is built for cosine distance, matching the query operator.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Storage is predictable",
          content:
            "PostgreSQL's vector type stores each dimension as a 4-byte float by default, so a 1536-dimension vector is roughly 6 KB before row and index overhead. Multiplying dimension by vector count gives a useful lower bound for planning storage.",
        },
        {
          type: "check",
          question: tf(
            "d22-c4",
            "pgvector operators",
            "backend",
            "In pgvector, the <=> operator returns cosine distance, so a smaller value means the vectors are closer.",
            true,
            "Cosine distance is 1 minus cosine similarity. Sorting ascending by <=> places the most similar vectors first.",
          ),
        },
      ],
    },
    {
      id: "d22-s5",
      title: "Cost, latency, and evaluation",
      minutes: 10,
      blocks: [
        {
          type: "text",
          content:
            "Treat retrieval as a measured system, not a guessed one. Build a small labeled set of queries with known relevant chunks. For each configuration, record **recall@k**, median and tail latency, index build time, and storage. Change one variable at a time: index type, graph parameters, chunk size, embedding model, or filter strategy.\n\nLatency has several parts: embedding the query, network round trips, index search, metadata filtering, and returning text. A database query that finishes quickly can still produce a slow feature if the embedding call is slow. Measure the whole request path.\n\nWatch for silent quality drift. Re-embedding a corpus, changing a model, or adding many short chunks can shift score distributions. Re-run the evaluation set after every ingestion or model change, and keep the previous configuration's results so the comparison is honest.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "Capacity planning checklist",
          content:
            "Estimate rows = documents × chunks per document. Estimate raw vector bytes = rows × dimensions × 4. Add index memory, text storage, and backups. Then test the largest realistic filter and the largest realistic result set.",
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Filtered search with a metadata dictionary",
      language: "python",
      code: `import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    length_a = math.sqrt(sum(x * x for x in a))
    length_b = math.sqrt(sum(y * y for y in b))
    if length_a == 0 or length_b == 0:
        return None
    return dot / (length_a * length_b)

chunks = [
    {"id": "a", "vector": [1, 0], "meta": {"track": "python", "level": 1}},
    {"id": "b", "vector": [1, 1], "meta": {"track": "python", "level": 2}},
    {"id": "c", "vector": [1, 1], "meta": {"track": "sql", "level": 2}},
]
query = [1, 0]
scored = []
for chunk in chunks:
    if chunk["meta"].get("track") != "python":
        continue
    score = cosine(query, chunk["vector"])
    if score is not None:
        scored.append((score, chunk["id"]))
scored.sort(key=lambda pair: -pair[0])
print([chunk_id for _, chunk_id in scored[:2]])`,
      output: "['a', 'b']",
      walkthrough: [
        "The filter runs before scoring, so the SQL chunk never enters the candidate list.",
        "The Python chunk with vector [1, 0] scores 1.0 and ranks first.",
        "The Python chunk with vector [1, 1] scores about 0.707 and ranks second.",
        "Sorting by the negative score keeps the highest similarity at the front.",
      ],
    },
    {
      title: "Upsert and query an embedding",
      language: "sql",
      code: `insert into chunks (document_id, chunk_index, section, content, embedding)
values (7, 0, 'Setup', 'Install the package and run the test suite.', $1::vector)
on conflict (document_id, chunk_index) do update set
  content = excluded.content,
  embedding = excluded.embedding;

select id, section,
       1 - (embedding <=> $2::vector) as cosine_similarity
from chunks
where document_id = 7
order by embedding <=> $2::vector
limit 3;`,
      output: "id | section | cosine_similarity\n12 | Setup   | 0.83\n13 | Usage   | 0.71\n14 | Errors  | 0.64",
      walkthrough: [
        "The upsert targets the unique pair of document and chunk index, so repeated ingestion refreshes the row.",
        "The query restricts to one document and orders by cosine distance ascending.",
        "The select list converts distance back into similarity for display.",
        "The sample output is illustrative; your own scores depend on the model and text.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Building an index with vector_l2_ops but querying with the cosine operator.",
      why: "The index is organized for a different distance measure, so the planner may not use it, or the ranking may not match the requested metric.",
      fix: "Match the operator class to the distance operator: vector_cosine_ops with <=>, vector_l2_ops with <->, and vector_ip_ops with <#>.",
    },
    {
      mistake: "Filtering after retrieval without checking that enough rows remain.",
      why: "A strict filter can remove most of the top candidates, so the response contains fewer chunks than expected or misses the best permitted evidence.",
      fix: "Prefer pre-filtering for access rules, request extra candidates, and test recall with the filters real users apply.",
    },
    {
      mistake: "Changing the embedding model without re-embedding stored documents.",
      why: "The query vector and stored vectors then live in different spaces, so similarity scores no longer describe meaningful closeness.",
      fix: "Record model and dimension metadata, create a new table or column, re-embed the corpus, evaluate, then switch traffic atomically.",
    },
  ],
  guidedPractice: {
    title: "Set up a small pgvector collection",
    steps: [
      "Create a local PostgreSQL database and enable the vector extension.",
      "Create a documents table and a chunks table with a vector column whose dimension matches your embedding model.",
      "Ingest three short documents as chunks and store title, section, and chunk index metadata.",
      "Insert the chunks with an upsert keyed on document and chunk index, then run the same ingestion twice and confirm there are no duplicates.",
      "Embed three test questions and run a cosine-distance query ordered ascending with limit 3.",
      "Add a namespace or tenant column and repeat the query with a filter. Confirm that rows outside the namespace do not appear.",
      "Record recall@3 for five questions with known relevant chunks before changing any index parameter.",
    ],
  },
  exercise: exercise({
    id: "d22-filtered-topk",
    kind: "code",
    title: "Filtered vector search",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(chunks, query, filters, k) that returns the ids of at most k chunks ranked by cosine similarity after applying metadata filters. Each chunk has an id, a vector, and a metadata dictionary. A filter value may be a single value for equality or a list for membership.",
    requirements: [
      "A chunk matches only when every filter key exists in its metadata.",
      "For a single filter value, the metadata value must be equal.",
      "For a list filter value, the metadata value must appear in the list.",
      "Skip vectors whose length differs from the query and vectors with zero magnitude.",
      "Sort by similarity from highest to lowest, keeping input order for ties.",
      "Return at most k ids. If k is zero or negative, return an empty list.",
    ],
    starter: `import math

def solve(chunks, query, filters, k):
    if k <= 0:
        return []

    def matches(metadata):
        # Check every filter key.
        return True

    scored = []
    for chunk in chunks:
        if not matches(chunk["metadata"]):
            continue
        # Compute the similarity and keep (score, id).
        pass
    # Sort and return up to k ids.
    return []`,
    solution: `import math

def solve(chunks, query, filters, k):
    if k <= 0:
        return []

    def matches(metadata):
        for key, wanted in filters.items():
            if key not in metadata:
                return False
            actual = metadata[key]
            if isinstance(wanted, list):
                if actual not in wanted:
                    return False
            elif actual != wanted:
                return False
        return True

    def cosine(a, b):
        if len(a) != len(b):
            return None
        dot = sum(x * y for x, y in zip(a, b))
        length_a = math.sqrt(sum(x * x for x in a))
        length_b = math.sqrt(sum(y * y for y in b))
        if length_a == 0 or length_b == 0:
            return None
        return dot / (length_a * length_b)

    scored = []
    for chunk in chunks:
        if not matches(chunk["metadata"]):
            continue
        score = cosine(query, chunk["vector"])
        if score is not None:
            scored.append((score, chunk["id"]))

    scored.sort(key=lambda pair: -pair[0])
    return [chunk_id for _, chunk_id in scored[:k]]`,
    tests: [
      functionTest(
        "Ranks without filters",
        [[
          { id: "c1", vector: [1, 0], metadata: { track: "python", level: 1 } },
          { id: "c2", vector: [0, 1], metadata: { track: "sql", level: 1 } },
          { id: "c3", vector: [1, 1], metadata: { track: "python", level: 2 } },
          { id: "c4", vector: [-1, 0], metadata: { track: "sql", level: 2 } },
        ], [1, 0], {}, 2],
        ["c1", "c3"],
      ),
      functionTest(
        "Filters by one metadata value",
        [[
          { id: "c1", vector: [1, 0], metadata: { track: "python", level: 1 } },
          { id: "c2", vector: [0, 1], metadata: { track: "sql", level: 1 } },
          { id: "c3", vector: [1, 1], metadata: { track: "python", level: 2 } },
          { id: "c4", vector: [-1, 0], metadata: { track: "sql", level: 2 } },
        ], [1, 0], { track: "sql" }, 5],
        ["c2", "c4"],
      ),
      functionTest(
        "Applies multiple filters",
        [[
          { id: "c1", vector: [1, 0], metadata: { track: "python", level: 1 } },
          { id: "c2", vector: [0, 1], metadata: { track: "sql", level: 1 } },
          { id: "c3", vector: [1, 1], metadata: { track: "python", level: 2 } },
          { id: "c4", vector: [-1, 0], metadata: { track: "sql", level: 2 } },
        ], [1, 0], { track: "python", level: 2 }, 5],
        ["c3"],
      ),
      functionTest(
        "Supports membership filters",
        [[
          { id: "c1", vector: [1, 0], metadata: { track: "python", level: 1 } },
          { id: "c2", vector: [0, 1], metadata: { track: "sql", level: 1 } },
          { id: "c3", vector: [1, 1], metadata: { track: "python", level: 2 } },
          { id: "c4", vector: [-1, 0], metadata: { track: "sql", level: 2 } },
        ], [1, 0], { level: [2] }, 5],
        ["c3", "c4"],
      ),
      functionTest(
        "Returns empty when no metadata matches",
        [[{ id: "c1", vector: [1, 0], metadata: { track: "python" } }], [1, 0], { track: "go" }, 5],
        [],
      ),
      functionTest(
        "Skips invalid vectors",
        [[
          { id: "c1", vector: [1, 0], metadata: { track: "python" } },
          { id: "bad", vector: [0, 0], metadata: { track: "python" } },
          { id: "also-bad", vector: [1, 0, 0], metadata: { track: "python" } },
        ], [1, 0], {}, 5],
        ["c1"],
        true,
      ),
      functionTest(
        "Non-positive k returns empty",
        [[{ id: "c1", vector: [1, 0], metadata: {} }], [1, 0], {}, 0],
        [],
      ),
    ],
    hints: [
      "Write matches(metadata) first and test it separately from the similarity math.",
      "isinstance(wanted, list) distinguishes a membership filter from an equality filter.",
      "Reuse the cosine helper from Day 21, returning None for invalid vectors.",
      "Filtering before scoring mirrors a pre-filter and keeps the candidate set honest.",
    ],
    edgeCases: [
      "A filter key that is missing from metadata must not match.",
      "An empty filters dictionary matches every chunk.",
      "k larger than the number of matches returns all matches.",
      "Cosine similarity can be negative; negative scores still rank below positive ones.",
    ],
  }),
  quiz: [
    mcq(
      "d22-q1",
      "Vector databases",
      "backend",
      "Which problem does a vector database solve that a plain Python list does not?",
      [
        "It improves the embedding model's language understanding",
        "It provides persistent storage, metadata filtering, concurrency, and indexed search",
        "It removes the need to chunk documents",
        "It guarantees that retrieved text is factually correct",
      ],
      1,
      "The database is infrastructure for storing and querying vectors. It does not change the model or guarantee the quality of the underlying text.",
    ),
    mcq(
      "d22-q2",
      "ANN indexes",
      "backend",
      "What does an approximate nearest-neighbor index give up in exchange for speed?",
      [
        "The ability to store metadata",
        "A guarantee of returning the exact closest vector",
        "The ability to update rows",
        "The need for an embedding model",
      ],
      1,
      "ANN explores a limited candidate region. It is usually close to exact, but it can miss the true nearest neighbor.",
    ),
    tf(
      "d22-q3",
      "Namespaces",
      "backend",
      "A namespace can keep one tenant's vectors separate from another tenant's vectors.",
      true,
      "A namespace partitions data into separate logical groups. Authorization must still be enforced by the application and database policies.",
    ),
    predictq(
      "d22-q4",
      "Ranking",
      "rag",
      "What does this program print?",
      `docs = [("a", 0.90), ("b", 0.80), ("c", 0.95)]
ranked = sorted(docs, key=lambda item: -item[1])
print(ranked[0][0])`,
      "python",
      ["c"],
      "Sorting by the negative score puts the largest score first. The pair with 0.95 is c, so c is printed.",
    ),
    fillq(
      "d22-q5",
      "Retrieval evaluation",
      "rag",
      "The fraction of relevant items that a retrieval system actually returns is called ____@k.",
      "recall",
      "Recall@k measures coverage: of all relevant items, how many appeared in the top k results.",
    ),
    orderq(
      "d22-q6",
      "Similarity query",
      "backend",
      "Put the steps of a namespace-filtered vector query in order.",
      [
        "Connect to the database with a query vector",
        "Restrict rows to the allowed namespace",
        "Order the remaining rows by cosine distance",
        "Limit the result to k rows",
        "Return ids, text, and similarity scores",
      ],
      "Filtering first protects access and narrows the candidates. Ordering by distance ranks them, and the limit returns the requested number.",
    ),
    mcq(
      "d22-q7",
      "Filtering strategy",
      "backend",
      "Why can post-filtering return fewer than k results?",
      [
        "The database deletes rows during the query",
        "Some of the top candidates are removed by the filter",
        "Cosine distance becomes negative",
        "The query vector changes dimension",
      ],
      1,
      "Post-filtering ranks first and removes disallowed rows afterward. If many top candidates fail the filter, fewer than k remain.",
    ),
    mcq(
      "d22-q8",
      "Model upgrades",
      "backend",
      "You switch to a new embedding model with a different dimension. What is the correct migration?",
      [
        "Insert the new vectors into the same column without changes",
        "Create a new column or table, re-embed the corpus, evaluate, then switch",
        "Divide the old vectors by the new dimension",
        "Query both models and average the distances",
      ],
      1,
      "Different models and dimensions are not comparable. A parallel collection lets you re-embed and evaluate before switching traffic.",
    ),
  ],
  summary: [
    "A vector database adds persistence, metadata, filtering, concurrency, and indexed search to embeddings.",
    "Exact search guarantees the nearest neighbors; ANN indexes trade a little recall for speed.",
    "HNSW uses a layered graph, while IVF searches only the closest clusters.",
    "Metadata filters and namespaces shape results, but authorization must still be enforced explicitly.",
    "pgvector stores fixed-dimension vectors and supports cosine, inner-product, and Euclidean operators.",
    "Measure recall@k, latency, build time, and storage on your own data before choosing a configuration.",
  ],
  cheatsheet: [
    { term: "kNN", def: "Exact search that compares a query against every candidate." },
    { term: "ANN", def: "Approximate nearest-neighbor search that examines a subset of candidates." },
    { term: "HNSW", def: "A layered graph index for approximate vector search." },
    { term: "IVF", def: "An index that clusters vectors into lists and searches the closest lists." },
    { term: "<=>", def: "pgvector cosine-distance operator; smaller means closer." },
    { term: "Namespace", def: "A coarse partition such as a tenant or environment." },
  ],
  glossary: [
    { term: "Recall@k", def: "The share of relevant items found within the top k results." },
    { term: "Pre-filter", def: "Applying metadata conditions before vector ranking." },
    { term: "Post-filter", def: "Removing rows after vector ranking has produced candidates." },
    { term: "Upsert", def: "Insert a row or update it when a unique key already exists." },
    { term: "Operator class", def: "The index definition that matches an index to a distance operator." },
    { term: "Index build", def: "The process of constructing a search index over stored vectors." },
  ],
  resources: [
    {
      title: "pgvector — README",
      url: "https://github.com/pgvector/pgvector",
      note: "Read the installation, distance operator, index, and filtering sections. Use the examples as reference for your own schema.",
    },
    {
      title: "Supabase — Vector columns",
      url: "https://supabase.com/docs/guides/ai/vector-columns",
      note: "Read the schema and similarity search examples. Compare the SQL with the queries in this lesson.",
    },
    {
      title: "PostgreSQL — Indexes",
      url: "https://www.postgresql.org/docs/current/indexes.html",
      note: "Review why indexes speed up reads and what they cost on writes. This background applies directly to vector indexes.",
    },
  ],
  optionalChallenge:
    "Add a second metadata field such as updated_at and implement a recency tie-break for chunks with nearly equal similarity. Create ten labeled queries and compare recall@3 and median latency before and after the change. Report the result honestly, including any queries that got worse.",
};
