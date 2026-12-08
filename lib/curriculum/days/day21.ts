import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, orderq, predictq, tf } from "../helpers";

export const day21: Lesson = {
  day: 21,
  week: 5,
  title: "Embeddings and semantic search",
  subtitle: "Turn text into vectors, compare meaning with cosine similarity, and rank results the way a search product does.",
  domains: ["ai", "rag"],
  minutes: 120,
  objectives: [
    "Explain what an embedding represents and why its dimensions are model-specific.",
    "Calculate cosine similarity from a dot product and vector magnitudes.",
    "Distinguish semantic search from keyword search and choose the right tool.",
    "Rank documents by similarity and apply a relevance threshold.",
    "Identify practical limits: normalization, language, chunk length, cost, and index freshness.",
  ],
  prerequisites: ["Day 16: what a model learns and how inference works", "Day 20: context assembly and product constraints"],
  why: "A language model on its own cannot search your notes. Embeddings turn meaning into numbers so a product can find relevant passages before the model answers. This is the retrieval half of RAG, and it decides whether the final answer is grounded in evidence or invented from general patterns.",
  analogy:
    "Imagine a huge library where every book is placed on a shelf according to its topic. Books about the same idea sit close together even when they use different words. An embedding is the coordinate of a book on that shelf. Cosine similarity measures the angle between two directions from the center, so it compares topic direction rather than physical distance.",
  simpler:
    "An embedding is a list of numbers that represents meaning. Similar meanings produce similar lists. Cosine similarity is a score from -1 to 1 that tells you how closely two lists point in the same direction.",
  telugu:
    "Embedding అంటే పదం లేదా వాక్యం అర్థాన్ని సంఖ్యల జాబితాగా మార్చడం. ఒకే అర్థం ఉన్న వాక్యాల vectors ఒకదానికొకటి దగ్గరగా ఉంటాయి. Cosine similarity రెండు vectors మధ్య కోణాన్ని స్కోర్‌గా ఇస్తుంది; ఇది అర్థం ఎంత దగ్గరగా ఉందో చెబుతుంది, సమాధానం నిజమా కాదా అని కాదు.",
  realProduct:
    "Search inside a documentation assistant, duplicate detection for support tickets, and related-lesson suggestions all rely on embeddings. The product embeds content once, embeds the user query at request time, and ranks stored vectors by similarity. A threshold then decides whether any result is relevant enough to show.",
  sections: [
    {
      id: "d21-s1",
      title: "Meaning as coordinates",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "An **embedding** is a fixed-length list of numbers that represents the meaning of text. The list is also called a **vector**, and its length is the **dimension**. A model that produces 384 numbers per input has 384 dimensions; another model might produce 1536. The numbers themselves are not labels such as topic or sentiment. They are coordinates in a learned space where texts with similar meaning tend to be close.\n\nEmbedding models are trained on large collections of text pairs. During training, the model learns to place paraphrases and related passages near each other. You do not program those relationships by hand. You call the model, receive a vector, and store it.\n\nA toy example makes the shape concrete. A three-dimensional vector such as `[0.9, 0.1, 0.0]` could represent an animal-related sentence in an imaginary model. `[0.8, 0.2, 0.1]` is another animal-related sentence, while `[0.1, 0.1, 0.9]` sits in a different region. Real models use hundreds or thousands of dimensions, but the idea is the same: meaning becomes geometry.",
        },
        {
          type: "diagram",
          id: "embeddings",
          caption: "Text is converted into vectors, and similar meanings occupy nearby regions of the space.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Individual dimensions are not readable features",
          content:
            "You cannot inspect dimension 12 of a 1536-dimensional vector and conclude that it means 'formal tone'. The meaning is distributed across the whole vector. Treat the vector as a coordinate, not as a table of human-labeled attributes.",
        },
        {
          type: "check",
          question: mcq(
            "d21-c1",
            "Embeddings",
            "rag",
            "What does an embedding model return for a piece of text?",
            [
              "A short human-written summary",
              "A fixed-length vector of numbers",
              "A list of keywords sorted by frequency",
              "A confidence score between 0 and 1",
            ],
            1,
            "The model returns a numeric vector. The length is fixed by the model, and the position encodes learned meaning rather than a summary or keyword list.",
          ),
        },
      ],
    },
    {
      id: "d21-s2",
      title: "Cosine similarity by hand",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "To compare two vectors you need a score. **Cosine similarity** measures the angle between them. It ignores overall length and asks whether the two vectors point in the same direction.\n\nThe formula has three parts. The **dot product** multiplies matching positions and adds the results. The **magnitude** of a vector is the square root of the sum of its squared values, also called the L2 norm. Cosine similarity is the dot product divided by the product of the two magnitudes.\n\nThe result ranges from `-1` to `1`. A value near `1` means the vectors point in almost the same direction. A value near `0` means they are roughly perpendicular. A value near `-1` means opposite directions. Many text embedding models place most real sentences in a positive range, so a score of `0.35` may be weak in one dataset and strong in another. Thresholds must be tuned on your own data.\n\n**Cosine distance** is a related value: `1 - cosine_similarity`. Database indexes often sort by distance, so smaller distance means closer. Zero-length vectors have no direction, so similarity is undefined; handle them before dividing.",
        },
        {
          type: "code",
          language: "python",
          title: "Cosine similarity in plain Python",
          code: `import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    length_a = math.sqrt(sum(x * x for x in a))
    length_b = math.sqrt(sum(y * y for y in b))
    if length_a == 0 or length_b == 0:
        return 0.0
    return dot / (length_a * length_b)

print(round(cosine([1, 2, 3], [2, 4, 6]), 3))
print(round(cosine([1, 0], [0, 1]), 3))
print(round(cosine([1, 0], [-1, 0]), 3))`,
          output: "1.0\n0.0\n-1.0",
          explanation:
            "The first pair points in exactly the same direction, so the score is 1. The second pair is perpendicular, so the score is 0. The third pair points in opposite directions, so the score is -1.",
        },
        {
          type: "check",
          question: mcq(
            "d21-c2",
            "Cosine similarity",
            "rag",
            "What is the cosine similarity of the vectors [1, 0] and [0, 1]?",
            ["1", "0", "-1", "Undefined"],
            1,
            "The dot product is 1*0 + 0*1 = 0. Both magnitudes are 1, so the score is 0. The vectors are perpendicular and share no direction.",
          ),
        },
      ],
    },
    {
      id: "d21-s3",
      title: "Semantic versus keyword search",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "**Keyword search** matches the literal words in a query against the words in a document. A common ranking method is **BM25**, which rewards frequent query terms while reducing the influence of very common words. Keyword search is predictable and excellent for exact identifiers: error codes, product names, file names, SQL keywords, and quoted phrases.\n\n**Semantic search** embeds the query and the documents, then ranks by vector similarity. It can find a passage that never uses the query's exact words. A search for \"why does my code repeat forever\" can match a section titled \"infinite loops\" because the meanings are close.\n\nNeither method dominates. Semantic search can miss a rare token that carries the entire intent, such as a specific invoice number. Keyword search can miss a paraphrase. Many production systems run both and merge the results, which is called **hybrid search**. Day 24 covers the merge and reranking steps in detail.",
        },
        {
          type: "compare",
          leftTitle: "Keyword search",
          left: [
            "Matches literal terms",
            "Strong for codes, names, and exact phrases",
            "Easy to explain why a result appeared",
            "Weak when the user paraphrases the wording",
          ],
          rightTitle: "Semantic search",
          right: [
            "Matches learned meaning",
            "Strong for paraphrases and natural questions",
            "Can retrieve passages with no shared words",
            "Can miss rare identifiers and exact constraints",
          ],
        },
        {
          type: "table",
          headers: ["Query", "Likely winner", "Reason"],
          rows: [
            ["\"ERR_CONNECTION_REFUSED\"", "Keyword", "The exact token is the signal"],
            ["\"how do I stop a loop that never ends\"", "Semantic", "The user paraphrases the concept"],
            ["\"invoice INV-2049\"", "Keyword", "A unique identifier must match exactly"],
            ["\"explain borrowing without the jargon\"", "Semantic", "The intent is conceptual, not lexical"],
          ],
        },
        {
          type: "check",
          question: mcq(
            "d21-c3",
            "Search strategy",
            "rag",
            "A user searches for a specific error code from a log file. Which approach is the safer default?",
            [
              "Semantic search only",
              "Keyword search, optionally combined with semantic search",
              "Random sampling of documents",
              "Ask the model to guess the meaning of the code",
            ],
            1,
            "Exact identifiers carry meaning in their characters. Keyword matching protects against a semantic model treating similar-looking codes as equivalent.",
          ),
        },
      ],
    },
    {
      id: "d21-s4",
      title: "Models, dimensions, and normalization",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "Every embedding model defines its own vector space. Vectors from two different models are not comparable even if they happen to have the same dimension. Store the model name and version alongside every vector so you can detect drift and re-embed deliberately when you upgrade.\n\nA model also has an input limit. Long passages are truncated or rejected, so chunking comes before embedding. Day 24 covers chunking strategy. Some models are trained for asymmetric search, where a short query and a long passage use different prefixes or prompts. Read the model documentation instead of assuming that queries and documents are encoded identically.\n\n**Normalization** rescales a vector to unit length by dividing each component by its magnitude. After normalization, the dot product of two vectors equals their cosine similarity. This is convenient because databases can use a fast inner-product index and still rank by cosine. Normalization does not change the angle between vectors, only their length.",
        },
        {
          type: "code",
          language: "python",
          title: "Normalizing a vector",
          code: `import math

def normalize(vector):
    length = math.sqrt(sum(value * value for value in vector))
    if length == 0:
        return [0.0 for _ in vector]
    return [value / length for value in vector]

a = normalize([3, 4])
b = normalize([6, 8])
print(a)
print(round(sum(x * y for x, y in zip(a, b)), 3))`,
          output: "[0.6, 0.8]\n1.0",
          explanation:
            "The vector [3, 4] has length 5, so each component is divided by 5. Both vectors point in the same direction, so their normalized dot product is 1.0.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Never mix vector spaces",
          content:
            "If you re-embed documents with a new model but keep querying with an old model, the scores become meaningless. The system may still return results, which makes the bug harder to notice. Record the model and dimension, and re-embed the whole collection when they change.",
        },
        {
          type: "check",
          question: tf(
            "d21-c4",
            "Normalization",
            "rag",
            "For two non-zero vectors that have both been normalized to unit length, their dot product equals their cosine similarity.",
            true,
            "Cosine similarity divides the dot product by both magnitudes. After normalization both magnitudes are 1, so the division has no effect.",
          ),
        },
      ],
    },
    {
      id: "d21-s5",
      title: "Limits and production costs",
      minutes: 10,
      blocks: [
        {
          type: "text",
          content:
            "Embeddings are useful, but they are not a truth machine. A high similarity score means the texts are close in the model's learned space. It does not prove that a passage answers the question or that its claim is correct. Always keep a threshold and a way to show the retrieved evidence to the user.\n\nCosts appear at three points. **Embedding cost** is paid when documents are ingested and again for every query. **Storage cost** grows with the number of vectors and the dimension. **Latency** grows with the search method and the size of the candidate set. A model upgrade can force a full re-embedding job, so plan for it before the corpus becomes large.\n\nStale indexes are a quiet failure. A document may be edited or deleted while its old chunk vector remains searchable. Ingestion must update and delete vectors together with the source document. Record timestamps and source IDs so you can audit what the retriever is returning.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "Start with a small, labeled test set",
          content:
            "Before tuning a threshold, collect ten questions with known relevant passages. Measure how often the correct passage appears in the top results. Without that baseline you cannot tell whether a change improved retrieval or merely moved the scores around.",
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Ranking documents by cosine similarity",
      language: "python",
      code: `import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    length_a = math.sqrt(sum(x * x for x in a))
    length_b = math.sqrt(sum(y * y for y in b))
    if length_a == 0 or length_b == 0:
        return 0.0
    return dot / (length_a * length_b)

docs = [
    ("intro", [1, 0]),
    ("guide", [1, 1]),
    ("faq", [0, 1]),
    ("unrelated", [-1, -1]),
]
query = [1, 1]
scored = []
for name, vector in docs:
    scored.append((cosine(query, vector), name))
scored.sort(key=lambda pair: -pair[0])
for score, name in scored:
    if score >= 0.5:
        print(f"{name}: {score:.3f}")`,
      output: "guide: 1.000\nintro: 0.707\nfaq: 0.707",
      walkthrough: [
        "Each document vector is compared with the query vector using the same cosine function.",
        "The guide vector points in exactly the same direction as the query, so it scores 1.0.",
        "Intro and faq are tied at about 0.707. Python's sort is stable, so their original order is preserved.",
        "The unrelated document scores -1 and is removed by the 0.5 threshold.",
      ],
    },
    {
      title: "Why normalization makes dot products comparable",
      language: "python",
      code: `import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    length_a = math.sqrt(sum(x * x for x in a))
    length_b = math.sqrt(sum(y * y for y in b))
    return dot / (length_a * length_b)

a = [2, 0]
b = [5, 0]
c = [0, 3]

print(round(cosine(a, b), 3))
print(round(cosine(a, c), 3))
print(round((a[0] * b[0] + a[1] * b[1]) / (math.sqrt(4) * math.sqrt(25)), 3))`,
      output: "1.0\n0.0\n1.0",
      walkthrough: [
        "Vectors a and b point along the same axis even though b is longer, so cosine similarity is 1.0.",
        "Vector c points along a different axis, so the score is 0.0.",
        "The manual calculation in the final line matches the function, showing that the magnitude division removes the effect of length.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Comparing vectors produced by two different embedding models.",
      why: "Each model has its own coordinate system. The numbers may have the same dimension but they do not describe the same space.",
      fix: "Embed the query and the documents with the same model, and store the model name and version with every vector.",
    },
    {
      mistake: "Using a raw dot product and calling it cosine similarity.",
      why: "The dot product grows with vector length, so long or high-magnitude vectors can outrank closer meanings.",
      fix: "Normalize both vectors first, or divide the dot product by the product of their magnitudes.",
    },
    {
      mistake: "Treating a high similarity score as proof that an answer is correct.",
      why: "Similarity measures distance in a learned space. A passage can be topically close while being outdated, incomplete, or wrong.",
      fix: "Use similarity for ranking, add a relevance threshold, and require the final answer to cite retrieved evidence that actually supports the claim.",
    },
  ],
  guidedPractice: {
    title: "Build a small semantic search script",
    steps: [
      "Create a file named embeddings.py and write a cosine(a, b) function using math.sqrt and a loop or sum().",
      "Test it with identical, perpendicular, and opposite vectors. Confirm the scores are 1, 0, and -1.",
      "Choose an embedding model you can access and embed five short sentences about different topics.",
      "Save the vectors to a JSON file together with the sentence text and the model name.",
      "Embed a new question that paraphrases one of the sentences without reusing its exact words.",
      "Rank the five stored vectors and print the top three with their scores.",
      "Run a keyword search over the same sentences and write down one query where the two methods disagree.",
    ],
  },
  exercise: exercise({
    id: "d21-cosine-topk",
    kind: "code",
    title: "Rank documents with cosine similarity",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(query, docs, k) that returns the ids of at most k documents ranked by cosine similarity to query. Each document is a dictionary with an id and a vector. Skip vectors whose length does not match the query and vectors with zero length.",
    requirements: [
      "Compute cosine similarity with pure Python math; do not use NumPy or scikit-learn.",
      "Sort by similarity from highest to lowest.",
      "Keep the original input order when two documents have the same score.",
      "Skip documents whose vector length differs from the query length.",
      "Skip documents whose vector magnitude is zero.",
      "Return at most k ids. If k is zero or negative, return an empty list.",
    ],
    starter: `import math

def solve(query, docs, k):
    if k <= 0:
        return []
    results = []
    for doc in docs:
        # Compute the similarity and keep a (score, id) pair.
        pass
    # Sort by score, highest first, then return up to k ids.
    return []`,
    solution: `import math

def solve(query, docs, k):
    if k <= 0:
        return []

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
    for doc in docs:
        score = cosine(query, doc["vector"])
        if score is not None:
            scored.append((score, doc["id"]))

    scored.sort(key=lambda pair: -pair[0])
    return [doc_id for _, doc_id in scored[:k]]`,
    tests: [
      functionTest(
        "Ranks the closest documents",
        [[1, 0], [
          { id: "a", vector: [1, 0] },
          { id: "b", vector: [1, 1] },
          { id: "c", vector: [0, 1] },
          { id: "d", vector: [-1, 0] },
        ], 3],
        ["a", "b", "c"],
      ),
      functionTest(
        "Returns only the top result",
        [[1, 0], [
          { id: "a", vector: [1, 0] },
          { id: "b", vector: [1, 1] },
          { id: "c", vector: [0, 1] },
          { id: "d", vector: [-1, 0] },
        ], 1],
        ["a"],
      ),
      functionTest(
        "Skips zero and mismatched vectors",
        [[1, 0], [
          { id: "a", vector: [1, 0] },
          { id: "b", vector: [1, 1] },
          { id: "c", vector: [0, 1] },
          { id: "d", vector: [-1, 0] },
          { id: "z", vector: [0, 0] },
          { id: "m", vector: [1, 0, 0] },
        ], 10],
        ["a", "b", "c", "d"],
        true,
      ),
      functionTest(
        "Keeps input order when scores tie",
        [[1, 0], [
          { id: "x", vector: [1, 0] },
          { id: "y", vector: [2, 0] },
        ], 2],
        ["x", "y"],
      ),
      functionTest(
        "Non-positive k returns an empty list",
        [[1, 0], [{ id: "a", vector: [1, 0] }], 0],
        [],
      ),
      functionTest("Empty document list returns an empty list", [[1, 0], [], 5], []),
    ],
    hints: [
      "The dot product is the sum of x * y for each matching pair of positions.",
      "A vector's magnitude is math.sqrt(sum(value * value for value in vector)).",
      "Return None from your cosine helper for invalid vectors, then skip those results.",
      "Python's sort is stable, so sorting only by the negative score preserves input order for ties.",
    ],
    edgeCases: [
      "k larger than the number of valid documents must not crash.",
      "A zero vector has no direction and must be skipped.",
      "A dimension mismatch must be skipped rather than compared partially.",
      "Ties keep the order in which documents appeared in the input.",
    ],
  }),
  quiz: [
    mcq(
      "d21-q1",
      "Embeddings",
      "rag",
      "Which statement best describes an embedding?",
      [
        "A compressed copy of the original text",
        "A fixed-length numeric vector that represents learned meaning",
        "A list of the most frequent words in a document",
        "A score that proves a document is factually correct",
      ],
      1,
      "Embeddings are numeric vectors produced by a model. They encode learned relationships, not a readable summary or a truth score.",
    ),
    predictq(
      "d21-q2",
      "Cosine similarity",
      "rag",
      "What does this program print?",
      `import math
a = [1, 0]
b = [1, 1]
dot = a[0] * b[0] + a[1] * b[1]
norm_a = math.sqrt(a[0] ** 2 + a[1] ** 2)
norm_b = math.sqrt(b[0] ** 2 + b[1] ** 2)
print(round(dot / (norm_a * norm_b), 2))`,
      "python",
      ["0.71"],
      "The dot product is 1. The magnitudes are 1 and the square root of 2, so the score is about 0.707, which rounds to 0.71.",
    ),
    tf(
      "d21-q3",
      "Search strategy",
      "rag",
      "Semantic search is always better than keyword search.",
      false,
      "Semantic search can miss exact identifiers and rare tokens. Keyword search is often safer for codes, names, and quoted phrases.",
    ),
    mcq(
      "d21-q4",
      "Vector compatibility",
      "rag",
      "You store 768-dimensional vectors from model A, then query with model B, which also returns 768 dimensions. What is the main risk?",
      [
        "The database will reject every query",
        "The vectors are not comparable because the models use different spaces",
        "Cosine similarity becomes a keyword score",
        "The query automatically becomes longer",
      ],
      1,
      "Dimension equality does not imply a shared coordinate system. Different models learn different spaces, so the scores are not meaningful.",
    ),
    fillq(
      "d21-q5",
      "Similarity measures",
      "rag",
      "The similarity measure that divides the dot product by the product of the vector magnitudes is ______ similarity.",
      "cosine",
      "Cosine similarity normalizes the dot product by both vector lengths, leaving only the angle between the vectors.",
    ),
    orderq(
      "d21-q6",
      "Semantic search pipeline",
      "rag",
      "Put the semantic search steps in the correct order.",
      [
        "Split the source documents into chunks",
        "Embed each chunk with one chosen model",
        "Store the vectors with their metadata",
        "Embed the user query with the same model",
        "Rank stored vectors by similarity",
        "Return the top-k chunks",
      ],
      "Documents must be embedded and stored before a query can be compared. The query uses the same model, and the final step returns the best matches.",
    ),
    mcq(
      "d21-q7",
      "Normalization",
      "rag",
      "Why do some systems normalize vectors before storing them?",
      [
        "To reduce every vector to a single number",
        "So an inner-product index can rank by cosine similarity",
        "To translate the text into another language",
        "To guarantee that every retrieved document is relevant",
      ],
      1,
      "After normalization, the dot product equals cosine similarity. That lets a system use an inner-product index without losing the cosine ranking.",
    ),
    mcq(
      "d21-q8",
      "Index freshness",
      "rag",
      "A document is edited, but its old embedding remains in the index. What is the most likely product symptom?",
      [
        "Queries become faster than expected",
        "The retriever can return outdated text that conflicts with the current document",
        "The embedding dimension changes automatically",
        "Cosine similarity turns into Euclidean distance",
      ],
      1,
      "The index still contains the old chunk vector and text. Retrieval can surface stale evidence, so ingestion must update or delete vectors with the source.",
    ),
  ],
  summary: [
    "An embedding is a fixed-length numeric vector that places text in a learned meaning space.",
    "Cosine similarity compares direction, not length, and ranges from -1 to 1.",
    "Normalization makes the dot product equal to cosine similarity.",
    "Semantic search handles paraphrases; keyword search handles exact identifiers; hybrid search combines them.",
    "Similarity is a ranking signal, not proof of correctness; thresholds must be tuned on labeled examples.",
    "Store the embedding model and dimension with the vectors so upgrades and stale data are detectable.",
  ],
  cheatsheet: [
    { term: "Embedding", def: "A numeric vector representing learned meaning." },
    { term: "Dimension", def: "The number of values in a vector, fixed by the model." },
    { term: "Cosine similarity", def: "Dot product divided by the product of vector magnitudes." },
    { term: "Cosine distance", def: "1 minus cosine similarity; smaller means closer." },
    { term: "Normalization", def: "Scaling a vector to unit length without changing its direction." },
    { term: "Top-k", def: "The k highest-ranked results returned by a search." },
  ],
  glossary: [
    { term: "Vector", def: "An ordered list of numbers used to represent an item mathematically." },
    { term: "Semantic search", def: "Retrieval that ranks items by learned meaning rather than exact word overlap." },
    { term: "Dot product", def: "The sum of the products of matching vector components." },
    { term: "Magnitude", def: "The length of a vector, equal to the square root of the sum of squared components." },
    { term: "Approximate nearest neighbor", def: "A search method that finds close vectors quickly without guaranteeing the exact closest result." },
    { term: "Hybrid search", def: "Combining keyword and vector retrieval to cover both exact terms and paraphrased meaning." },
  ],
  resources: [
    {
      title: "OpenAI — Embeddings guide",
      url: "https://platform.openai.com/docs/guides/embeddings",
      note: "Read the overview and the similarity example. Focus on how vectors are used for search, not on provider-specific pricing.",
    },
    {
      title: "Sentence Transformers — Semantic search",
      url: "https://www.sbert.net/",
      note: "Open the semantic search material for a practical encoder example. Compare the query and document encoding steps with this lesson.",
    },
    {
      title: "scikit-learn — cosine_similarity",
      url: "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html",
      note: "Use the formula and examples as a reference after you write your own version. Do not replace the exercise with the library call.",
    },
  ],
  optionalChallenge:
    "Build a semantic search over at least twenty short sentences using a real embedding model. Create five queries, record the top three results for each, and run the same queries through a keyword search. Write a short table of queries where the two methods disagree and explain which result a user would prefer.",
};
