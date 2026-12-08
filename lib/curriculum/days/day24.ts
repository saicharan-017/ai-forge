import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day24: Lesson = {
  day: 24,
  week: 5,
  title: "Documents and retrieval quality",
  subtitle: "Parse real files, chunk them with overlap, combine search methods, and measure what retrieval misses.",
  domains: ["rag", "backend", "ai"],
  minutes: 120,
  objectives: [
    "Ingest and clean text from common document formats.",
    "Choose chunk size, boundaries, and overlap for a corpus.",
    "Attach metadata that supports filtering, citations, and deletion.",
    "Combine keyword and vector search, then rerank the candidates.",
    "Measure retrieval quality with recall@k and inspect failures.",
  ],
  prerequisites: ["Day 21: embeddings", "Day 22: vector indexes", "Day 23: RAG pipeline and grounding"],
  why: "Retrieval quality is mostly decided before generation. A parser that drops a table or a chunker that splits a definition from its example gives the model fragments that cannot support an answer. Without a labeled evaluation set, a team cannot tell whether a change improved the product or merely changed the scores.",
  analogy:
    "Preparing a meal has stages that cannot be skipped. Ingredients must be fresh, chopping must produce usable pieces, seasoning must match the dish, and someone must taste the result. A talented chef cannot rescue rotten ingredients. In RAG, parsing is the ingredient stage, chunking is the chopping, metadata is the labeling, and evaluation is the tasting.",
  simpler:
    "Break documents into small labeled pieces, search those pieces in more than one way, and test the system with questions whose answers you already know.",
  telugu:
    "మంచి RAG వ్యవస్థ రహస్యం మంచి documents మరియు మంచి chunks లో ఉంటుంది. పెద్ద document ను అర్థవంతమైన భాగాలుగా కత్తిరించి, ప్రతి భాగానికి title, section మరియు source metadata జోడించాలి. keyword మరియు vector search రెండింటిని కలిపి, మీ స్వంత ప్రశ్నలతో recall@k ను కొలవాలి.",
  realProduct:
    "A study assistant that ingests lecture notes must preserve headings and page numbers so citations are useful. A support search product may combine exact error-code matching with semantic search. Both need a small evaluation set, because a demo with three questions can hide a retrieval problem that appears on the fourth.",
  sections: [
    {
      id: "d24-s1",
      title: "Ingestion and parsing",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "**Ingestion** turns source files into clean text plus metadata. A good pipeline keeps the document title, section headings, page numbers, source URL or path, and update time. Those fields become filters and citations later.\n\nEach format has failure modes. PDF extraction can interleave columns, repeat headers and footers, or lose table structure. HTML extraction can include navigation and cookie banners unless you isolate the main content. Word documents carry lists and tables that may flatten into unreadable text. Scanned PDFs need optical character recognition, which introduces recognition errors. Markdown and plain text are easier, but headings still need to become structure rather than stray punctuation.\n\nCleaning should be deliberate: normalize whitespace, remove repeated boilerplate, repair obvious hyphenation, and drop empty pages. Do not over-clean. Aggressive rules can delete meaningful symbols from code samples or formulas. Keep the raw source so you can re-parse when the extractor improves.",
        },
        {
          type: "table",
          headers: ["Format", "Common failure", "Mitigation"],
          rows: [
            ["PDF", "Multi-column text read out of order", "Use layout-aware extraction and inspect page samples"],
            ["HTML", "Navigation and banners included", "Extract the main content region only"],
            ["DOCX", "Tables and lists flattened", "Preserve table cells as rows or separate blocks"],
            ["Scanned image", "OCR character errors", "Run OCR quality checks and keep page images"],
            ["Markdown", "Heading hierarchy ignored", "Store heading path as section metadata"],
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Parsing errors are silent",
          content:
            "A parser that loses half a table still produces valid-looking text. The retrieval system will index the fragment without complaint. Sample extracted text by hand for every new document type before trusting the pipeline.",
        },
        {
          type: "check",
          question: mcq(
            "d24-c1",
            "Ingestion",
            "rag",
            "Why should an ingestion pipeline keep page numbers and section headings?",
            [
              "They make the embedding vector longer",
              "They support filters and precise citations",
              "They replace the need for chunking",
              "They guarantee that extraction is correct",
            ],
            1,
            "Structure metadata lets users find the exact source and lets the product filter by document section. It does not fix extraction errors by itself.",
          ),
        },
      ],
    },
    {
      id: "d24-s2",
      title: "Chunking strategies",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **chunk** is a passage small enough to embed, retrieve, and place in a prompt. Chunk size is a trade-off. Small chunks produce precise matches but may lack the context needed to answer. Large chunks preserve context but mix several topics, making similarity less specific and consuming more of the prompt budget.\n\nCommon strategies include fixed word or token counts, sentence boundaries, paragraph or section boundaries, and semantic splitting based on topic shifts. A practical default is to split on structural boundaries first, such as headings, then cap each section at a target size. This keeps related material together better than cutting every fixed number of words.\n\n**Overlap** repeats a small number of words or sentences between consecutive chunks. It protects ideas that cross a boundary: a definition at the end of one chunk and its example at the start of the next. Too little overlap can separate evidence; too much overlap creates near-duplicate chunks that crowd out other sources and inflate storage and embedding cost. Record the chunk size and overlap in the ingestion configuration so results are reproducible.",
        },
        {
          type: "diagram",
          id: "rag-pipeline",
          caption: "Chunking sits between parsing and embedding; metadata travels with each chunk into retrieval and citations.",
        },
        {
          type: "code",
          language: "python",
          title: "Word-based chunks with overlap",
          code: `def chunk_words(text, size, overlap):
    if size <= 0 or overlap < 0 or overlap >= size:
        return []
    words = text.split()
    if not words:
        return []
    step = size - overlap
    chunks = []
    start = 0
    while start < len(words):
        end = min(start + size, len(words))
        chunks.append(" ".join(words[start:end]))
        if end == len(words):
            break
        start += step
    return chunks

print(chunk_words("one two three four five six seven eight", 3, 1))`,
          output: "['one two three', 'three four five', 'five six seven', 'seven eight']",
          explanation:
            "Each new chunk starts two words after the previous start, so one word of overlap is preserved. The loop stops when the final chunk reaches the end of the text.",
        },
        {
          type: "check",
          question: mcq(
            "d24-c2",
            "Chunking",
            "rag",
            "What problem does overlap between chunks primarily address?",
            [
              "It reduces the embedding dimension",
              "It preserves ideas that cross a chunk boundary",
              "It removes the need for metadata",
              "It guarantees higher recall on every query",
            ],
            1,
            "Overlap keeps boundary context available in at least one chunk. It is a mitigation, not a guarantee, and excessive overlap adds duplicate evidence.",
          ),
        },
      ],
    },
    {
      id: "d24-s3",
      title: "Hybrid search and reranking",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**Hybrid search** runs keyword retrieval and vector retrieval, then merges their ranked lists. Keyword retrieval such as BM25 is strong on exact terms. Vector retrieval is strong on paraphrases. Merging them covers more query types than either method alone.\n\nA common merge method is **reciprocal rank fusion**. Each document receives a score based on its position in each list, and the scores are added. A document that ranks highly in both lists rises to the top. The exact scoring constant is less important than the principle: reward agreement across retrievers and avoid depending on raw scores that are not comparable across methods.\n\nA **reranker** takes the merged candidates and scores each query-passage pair more carefully. Cross-encoder rerankers read the query and passage together, which can capture relevance that independent embeddings miss. They are slower than vector lookup, so they usually run on a limited candidate set: retrieve broadly, rerank a smaller group, and send only the best few chunks to the model.\n\nHybrid search adds moving parts. Measure it against a single-method baseline on your own labeled queries. If keyword search never helps your corpus, the extra complexity may not be justified.",
        },
        {
          type: "compare",
          leftTitle: "Retrieve broadly",
          left: [
            "Keyword search, vector search, or both",
            "Optimized for recall",
            "Returns a larger candidate set",
            "Cheap per candidate",
          ],
          rightTitle: "Rerank narrowly",
          right: [
            "Reads query and passage together",
            "Optimized for precision near the top",
            "Runs on a limited candidate set",
            "More expensive per candidate",
          ],
        },
        {
          type: "check",
          question: tf(
            "d24-c3",
            "Hybrid search",
            "rag",
            "Hybrid search can help when users search for exact error codes and also ask paraphrased questions.",
            true,
            "Keyword retrieval protects exact tokens, while vector retrieval handles paraphrases. Combining them covers both query styles.",
          ),
        },
      ],
    },
    {
      id: "d24-s4",
      title: "Measuring retrieval quality",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "Create a **gold set**: questions paired with the chunk ids or sections that should answer them. Ten well-chosen questions are more useful than a hundred vague ones. Include easy lookups, paraphrases, questions with multiple relevant passages, and questions the corpus cannot answer.\n\n**Recall@k** asks whether the relevant evidence appears in the top k results. If a question has two relevant chunks and only one is retrieved in the top five, recall@5 is 0.5. **Precision@k** asks how many of the returned k results are relevant. **Mean reciprocal rank** rewards putting the first relevant result near the top.\n\nGeneration needs its own evaluation. **Groundedness** asks whether each claim in the answer is supported by the retrieved sources. **Answer relevance** asks whether the answer addresses the question. **Abstention correctness** asks whether the system refused when it should have refused, and answered when it should have answered. Keep retrieval metrics separate from answer metrics so you know which stage to fix.",
        },
        {
          type: "code",
          language: "python",
          title: "Recall@k for five questions",
          code: `retrieved = {
    "q1": ["a", "b", "c"],
    "q2": ["x", "d", "y"],
    "q3": ["g", "h", "i"],
    "q4": ["k", "j", "l"],
    "q5": ["m", "n", "o"],
}
relevant = {
    "q1": {"a"},
    "q2": {"d", "e"},
    "q3": {"f"},
    "q4": {"j", "k"},
    "q5": {"n", "p"},
}

scores = []
for qid, results in retrieved.items():
    hits = len(set(results) & relevant[qid])
    scores.append(hits / len(relevant[qid]))

print([round(score, 2) for score in scores])
print(round(sum(scores) / len(scores), 2))`,
          output: "[1.0, 0.5, 0.0, 1.0, 0.5]\n0.6",
          explanation:
            "Each question is scored independently. q2 found one of two relevant chunks, q3 found none, and the others were complete. The average recall across questions is 0.6.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Small sets are noisy",
          content:
            "A ten-question set can move by ten percentage points when one question changes. Use it for direction, inspect individual failures, and expand the set as the product matures. Do not present a tiny sample as a precise quality guarantee.",
        },
        {
          type: "check",
          question: mcq(
            "d24-c4",
            "Evaluation metrics",
            "rag",
            "A question has three relevant chunks, and the retriever returns two of them in the top five. What is recall@5 for that question?",
            ["2", "0.4", "0.67", "1.0"],
            2,
            "Recall is relevant items retrieved divided by all relevant items: 2/3, or about 0.67. Dividing by k would be precision.",
          ),
        },
      ],
    },
    {
      id: "d24-s5",
      title: "A retrieval quality checklist",
      minutes: 10,
      blocks: [
        {
          type: "steps",
          items: [
            "Sample parsed text from every document format and confirm headings, tables, and page markers survived.",
            "Document the chunk size, overlap, and boundary rules used during ingestion.",
            "Verify that each chunk carries document id, title, section, and a stable chunk index.",
            "Build at least ten questions with known relevant chunks, including one unanswerable question.",
            "Record recall@k for the current configuration before changing anything.",
            "Test one change at a time: chunk size, hybrid search, reranker, or threshold.",
            "Inspect the individual failures; a metric is only useful when it leads to a concrete fix.",
            "Re-run the same evaluation after every model or ingestion change.",
          ],
        },
        {
          type: "callout",
          tone: "success",
          title: "Quality is a loop",
          content:
            "The goal is not a perfect first configuration. The goal is a repeatable loop: measure, inspect a failure, make one change, and measure again. That loop is what turns a demo into a product.",
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Chunking a short passage",
      language: "python",
      code: `def chunk_words(text, size, overlap):
    words = text.split()
    step = size - overlap
    chunks = []
    start = 0
    while start < len(words):
        end = min(start + size, len(words))
        chunks.append(" ".join(words[start:end]))
        if end == len(words):
            break
        start += step
    return chunks

print(chunk_words("one two three four five six seven eight", 3, 1))`,
      output: "['one two three', 'three four five', 'five six seven', 'seven eight']",
      walkthrough: [
        "The text has eight words and the chunk size is three, so the first chunk covers words 0 to 2.",
        "The step is size minus overlap, which is two, so the next chunk starts at index 2.",
        "That repeats the word 'three', preserving the boundary between the first two chunks.",
        "The final chunk is shorter because the text ends before a full window is available.",
      ],
    },
    {
      title: "Computing recall@k",
      language: "python",
      code: `retrieved = {
    "q1": ["a", "b", "c"],
    "q2": ["x", "d", "y"],
    "q3": ["g", "h", "i"],
    "q4": ["k", "j", "l"],
    "q5": ["m", "n", "o"],
}
relevant = {
    "q1": {"a"},
    "q2": {"d", "e"},
    "q3": {"f"},
    "q4": {"j", "k"},
    "q5": {"n", "p"},
}
scores = []
for qid, results in retrieved.items():
    hits = len(set(results) & relevant[qid])
    scores.append(hits / len(relevant[qid]))
print([round(score, 2) for score in scores])
print(round(sum(scores) / len(scores), 2))`,
      output: "[1.0, 0.5, 0.0, 1.0, 0.5]\n0.6",
      walkthrough: [
        "Each question is evaluated on its own, because different questions have different numbers of relevant chunks.",
        "Set intersection counts the relevant chunks that were actually retrieved.",
        "Dividing by the number of relevant chunks gives per-question recall.",
        "Averaging across questions summarizes the set, but the individual failures are what guide the next fix.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Chunking by a fixed size without respecting headings or paragraphs.",
      why: "A definition can be separated from its example, or a table can be split into meaningless fragments that embed poorly.",
      fix: "Split on structural boundaries first, then apply a size cap with a small overlap. Inspect samples of each document type.",
    },
    {
      mistake: "Using a large overlap to avoid missing context.",
      why: "Almost identical chunks duplicate evidence, consume the prompt budget, and can crowd out other relevant passages.",
      fix: "Keep overlap proportional to a sentence or two, measure duplicate chunks, and verify that recall improves rather than assuming it will.",
    },
    {
      mistake: "Changing temperature or prompt wording when retrieval recall is low.",
      why: "The model cannot answer from evidence that never reached the prompt. Generation settings do not repair a missing chunk.",
      fix: "Measure retrieval separately. Inspect parsing, chunking, filters, and index freshness before tuning the answer prompt.",
    },
  ],
  guidedPractice: {
    title: "Build a retrieval evaluation set",
    steps: [
      "Choose three short documents from your own study notes, preferably different formats.",
      "Extract the text and save one plain-text file per document. Record the extraction method.",
      "Chunk each document with a documented size and overlap, and keep document title, section, and chunk index with every chunk.",
      "Write ten questions whose answers are in the documents, including one question that the documents cannot answer.",
      "Record the expected relevant chunk ids for each answerable question.",
      "Run your retrieval function and compute recall@3 and recall@5.",
      "Inspect every miss and write one sentence explaining whether the cause was parsing, chunking, filtering, or ranking.",
    ],
  },
  exercise: exercise({
    id: "d24-chunk-overlap",
    kind: "code",
    title: "Chunk text with overlap",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(text, size, overlap) that splits text into word-based chunks. Each chunk contains at most size words. The next chunk starts size minus overlap words after the previous start, and the final chunk ends at the last word.",
    requirements: [
      "Split the text on whitespace, ignoring repeated spaces and newlines.",
      "Return an empty list when size is zero or negative, overlap is negative, or overlap is greater than or equal to size.",
      "Return an empty list for empty or whitespace-only text.",
      "Join the words in each chunk with a single space.",
      "Do not add an empty final chunk after the last word.",
      "The final chunk may be shorter than size.",
    ],
    starter: `def solve(text, size, overlap):
    if size <= 0 or overlap < 0 or overlap >= size:
        return []
    words = text.split()
    if not words:
        return []
    step = size - overlap
    chunks = []
    start = 0
    while start < len(words):
        # Build one chunk, append it, and decide whether to stop.
        pass
    return chunks`,
    solution: `def solve(text, size, overlap):
    if size <= 0 or overlap < 0 or overlap >= size:
        return []
    words = text.split()
    if not words:
        return []
    step = size - overlap
    chunks = []
    start = 0
    while start < len(words):
        end = min(start + size, len(words))
        chunks.append(" ".join(words[start:end]))
        if end == len(words):
            break
        start += step
    return chunks`,
    tests: [
      functionTest(
        "Creates overlapping chunks",
        ["one two three four five six seven eight nine ten", 4, 1],
        ["one two three four", "four five six seven", "seven eight nine ten"],
      ),
      functionTest(
        "Creates non-overlapping chunks",
        ["one two three four five six seven eight nine ten", 5, 0],
        ["one two three four five", "six seven eight nine ten"],
      ),
      functionTest(
        "Returns a short text as one chunk",
        ["one two three", 5, 1],
        ["one two three"],
      ),
      functionTest(
        "Normalizes whitespace",
        ["  alpha\n beta\tgamma ", 5, 1],
        ["alpha beta gamma"],
      ),
      functionTest("Rejects overlap equal to size", ["one two three", 3, 3], []),
      functionTest("Handles empty text", ["   ", 4, 1], []),
      functionTest(
        "Handles a high overlap with small chunks",
        ["a b c d e", 2, 1],
        ["a b", "b c", "c d", "d e"],
        true,
      ),
    ],
    hints: [
      "text.split() already removes repeated spaces, tabs, and newlines.",
      "The step between starts is size - overlap.",
      "Use min(start + size, len(words)) to avoid running past the end.",
      "Stop when the current chunk already includes the final word.",
    ],
    edgeCases: [
      "Overlap equal to size would make the step zero and loop forever, so reject it.",
      "The final chunk can be shorter than size but must not be empty.",
      "Whitespace-only text produces no chunks.",
      "A size larger than the whole text produces one chunk.",
    ],
  }),
  quiz: [
    mcq(
      "d24-q1",
      "Ingestion",
      "rag",
      "A PDF's columns are extracted in the wrong reading order. Which stage should be fixed?",
      ["Chunking", "Parsing", "Reranking", "Citation rendering"],
      1,
      "Reading order is a parsing concern. Chunking and ranking operate on the text after extraction, so they cannot repair the wrong order.",
    ),
    mcq(
      "d24-q2",
      "Chunking",
      "rag",
      "What is the main purpose of overlap between consecutive chunks?",
      [
        "To reduce the number of stored vectors",
        "To keep boundary context available in at least one chunk",
        "To guarantee that every query is answered",
        "To remove the need for a reranker",
      ],
      1,
      "Overlap repeats a small amount of text so an idea crossing a boundary is not lost. It does not guarantee retrieval quality.",
    ),
    tf(
      "d24-q3",
      "Chunking",
      "rag",
      "Larger chunks always improve retrieval because they contain more information.",
      false,
      "Large chunks mix topics and consume more of the prompt budget. The best size depends on the documents and the questions, so it must be measured.",
    ),
    predictq(
      "d24-q4",
      "Chunking",
      "rag",
      "How many chunks does this program count?",
      `words = list(range(10))
size, overlap = 4, 1
step = size - overlap
count = 0
start = 0
while start < len(words):
    end = min(start + size, len(words))
    count += 1
    if end == len(words):
        break
    start += step
print(count)`,
      "python",
      ["3"],
      "The starts are 0, 3, and 6. The third chunk covers the remaining words and reaches the end, so the loop stops with three chunks.",
    ),
    fillq(
      "d24-q5",
      "Chunking",
      "rag",
      "The number of words shared between consecutive chunks is called the chunk ____.",
      "overlap",
      "Overlap is the repeated region between adjacent chunks. It preserves context across a boundary at the cost of some duplicated text.",
    ),
    mcq(
      "d24-q6",
      "Hybrid search",
      "rag",
      "What does hybrid search combine?",
      [
        "Two embedding models with different dimensions",
        "Keyword retrieval and vector retrieval",
        "A reranker and a prompt template",
        "A database and a file system",
      ],
      1,
      "Hybrid search merges keyword and vector result lists so exact terms and paraphrased meaning are both covered.",
    ),
    mcq(
      "d24-q7",
      "Reranking",
      "rag",
      "Where does a cross-encoder reranker usually run?",
      [
        "On every document in the corpus before filtering",
        "On a limited candidate set after initial retrieval",
        "Only during document parsing",
        "Instead of the embedding model at ingestion time",
      ],
      1,
      "Cross-encoders are slower per pair, so they are applied to a smaller candidate set. The goal is to improve precision near the top of the results.",
    ),
    mcq(
      "d24-q8",
      "Evaluation",
      "rag",
      "Your evaluation shows recall@5 is low, but the answers that do get evidence are well written. What should you investigate first?",
      [
        "Increase the model's temperature",
        "Inspect parsing, chunking, filters, and ranking",
        "Make the answer longer",
        "Remove citations to reduce confusion",
      ],
      1,
      "Low recall points to the retrieval stages. Generation quality is a separate concern and cannot compensate for evidence that never reached the prompt.",
    ),
  ],
  summary: [
    "Parsing preserves structure and produces clean text with page and section metadata.",
    "Chunk size and overlap control the trade-off between precise matches and sufficient context.",
    "Metadata supports filtering, citations, updates, and deletion.",
    "Hybrid search merges keyword and vector retrieval; reranking improves precision on a smaller candidate set.",
    "Recall@k, precision@k, and MRR evaluate retrieval; groundedness and abstention correctness evaluate answers.",
    "Inspect individual failures and change one variable at a time.",
  ],
  cheatsheet: [
    { term: "Ingestion", def: "Parsing, cleaning, chunking, embedding, and storing documents." },
    { term: "Chunk", def: "A passage small enough to embed and retrieve as a unit." },
    { term: "Overlap", def: "Text repeated between consecutive chunks to preserve boundary context." },
    { term: "Hybrid search", def: "Combining keyword and vector retrieval results." },
    { term: "Reranker", def: "A model that rescores a limited candidate set for better precision." },
    { term: "Recall@k", def: "The share of relevant chunks found in the top k results." },
  ],
  glossary: [
    { term: "Gold set", def: "Questions paired with the chunks or sections that should answer them." },
    { term: "Precision@k", def: "The share of the top k results that are relevant." },
    { term: "Mean reciprocal rank", def: "A ranking metric that rewards placing the first relevant result early." },
    { term: "Groundedness", def: "The degree to which answer claims are supported by retrieved sources." },
    { term: "BM25", def: "A keyword ranking function that rewards query terms while accounting for term frequency and document length." },
    { term: "OCR", def: "Optical character recognition, which converts images of text into machine-readable text." },
  ],
  resources: [
    {
      title: "LangChain — Text splitters",
      url: "https://python.langchain.com/docs/concepts/text_splitters/",
      note: "Read the conceptual comparison of splitter types. Use it to choose boundaries, not as a replacement for your own evaluation.",
    },
    {
      title: "BEIR: A Heterogeneous Benchmark for Information Retrieval",
      url: "https://arxiv.org/abs/2104.08663",
      note: "Read the abstract and the evaluation discussion. Focus on why retrieval methods must be compared on realistic datasets.",
    },
    {
      title: "Unstructured — Documentation",
      url: "https://docs.unstructured.io/",
      note: "Browse the supported file formats and partitioning concepts. Compare the documented pitfalls with your own ingestion pipeline.",
    },
  ],
  optionalChallenge:
    "Take one long document and build three chunking configurations: fixed words, paragraph boundaries, and heading boundaries. Use the same ten-question evaluation set for all three. Report recall@5 and the average chunk length for each, then explain which configuration you would ship and why.",
};
