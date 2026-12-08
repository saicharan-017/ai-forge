import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, orderq, predictq, tf } from "../helpers";

export const day23: Lesson = {
  day: 23,
  week: 5,
  title: "Retrieval-Augmented Generation",
  subtitle: "Connect retrieval to a language model so answers are grounded in sources you can show.",
  domains: ["rag", "ai", "backend"],
  minutes: 120,
  objectives: [
    "Explain the problem RAG solves and the problems it does not solve.",
    "Describe each stage of a retrieval-augmented generation pipeline.",
    "Assemble retrieved chunks into a bounded prompt with citation identifiers.",
    "Require grounded answers, citations, and an abstention path.",
    "Diagnose common RAG failure modes and decide when RAG is the wrong tool.",
  ],
  prerequisites: ["Day 17: tokens, context windows, and hallucination", "Day 21: embeddings", "Day 22: vector search"],
  why: "A model's weights encode general patterns, not your private notes or the policy published yesterday. RAG retrieves relevant text at request time and places it in the prompt, so the answer can cite evidence. This is how most knowledge assistants reduce invented details and let users verify a claim.",
  analogy:
    "RAG is an open-book exam. A student first finds the relevant pages, then writes an answer using those pages, and finally writes the page numbers next to each claim. If the pages do not contain the answer, an honest student says the book does not cover it instead of inventing a fact.",
  simpler:
    "RAG means search first, then answer. The product finds relevant passages, puts them in the prompt, and asks the model to answer only from those passages with source labels.",
  telugu:
    "RAG అంటే మొదట సంబంధిత పత్రాలను వెతకడం, తరువాత వాటిని ఆధారంగా చేసుకుని సమాధానం రాయడం. మోడల్ తనకు ఇచ్చిన sources నుండి మాత్రమే సమాధానం చెప్పాలి మరియు ప్రతి ముఖ్యమైన వాక్యానికి citation ఇవ్వాలి. సరిపడా ఆధారం లేకపోతే ఊహించకుండా చెప్పలేమని తెలియజేయాలి.",
  realProduct:
    "Support assistants, internal policy search, and study helpers use RAG to answer from a known document set. The interface shows source excerpts so a user can confirm the answer. When retrieval finds nothing relevant, the product should say so rather than generate a confident guess.",
  sections: [
    {
      id: "d23-s1",
      title: "Why retrieval exists",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "A language model stores patterns learned during training. This is sometimes called **parametric knowledge** because the information lives in the model's parameters. It is broad, but it is not a live database. It may be outdated, it may not include your private documents, and it cannot tell you which exact file supports a sentence.\n\n**Retrieval-augmented generation** adds a separate step before generation. A retriever finds passages related to the user's question, and those passages are inserted into the prompt as context. The model then writes an answer using that context. The prompt can require the model to cite source identifiers and to say when the evidence is insufficient.\n\nRAG helps with freshness, private data, and verifiability. It does not make the model correct by itself. If the retriever returns the wrong passage, the model may write a wrong answer with a real-looking citation. If the passage is outdated, the answer inherits that problem. Retrieval quality and grounding instructions are both required.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Three separate questions",
          content:
            "Was the right evidence retrieved? Did the model answer using only that evidence? Can a user verify the claim from the cited source? A RAG product should measure each question, because a failure in one can look like a failure in another.",
        },
        {
          type: "check",
          question: mcq(
            "d23-c1",
            "RAG fundamentals",
            "rag",
            "What does retrieval add to a language model request?",
            [
              "New model weights trained on the question",
              "Relevant source text placed in the prompt",
              "A guarantee that the answer is correct",
              "A replacement for the model's tokenizer",
            ],
            1,
            "RAG adds retrieved text to the prompt at request time. It does not retrain the model or guarantee correctness.",
          ),
        },
      ],
    },
    {
      id: "d23-s2",
      title: "The pipeline stage by stage",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A production RAG pipeline has two paths. The **ingestion path** runs when documents change: parse files, clean text, split it into chunks, embed each chunk, and store vectors with metadata. The **query path** runs on every question: embed the question, retrieve candidates, filter or rerank them, assemble context, call the model, validate citations, and return the answer.\n\nEach stage can fail in a different way. Parsing can lose a table. Chunking can split a definition from its example. Embedding can truncate a long passage. Retrieval can return near-duplicates. Assembly can exceed the context window. Generation can ignore the instructions. Citation validation can catch a source id that was never retrieved. Logging at each stage makes these failures visible.\n\nThe same embedding model must be used for ingestion and queries. The retrieval result should preserve source metadata so the prompt and the interface can show where each passage came from.",
        },
        {
          type: "diagram",
          id: "rag-pipeline",
          caption: "Documents are ingested and indexed once; each question follows the query path through retrieval, assembly, and generation.",
        },
        {
          type: "table",
          headers: ["Stage", "Output", "Question to ask"],
          rows: [
            ["Parse", "Plain text with page or section markers", "Did extraction preserve headings and tables?"],
            ["Chunk", "Small passages with stable ids", "Can a chunk stand alone as evidence?"],
            ["Embed", "One vector per chunk", "Is the model the same one used for queries?"],
            ["Retrieve", "Ranked candidates with scores", "Did the right passage reach the top k?"],
            ["Assemble", "Bounded context with source labels", "Does it fit the budget without duplicates?"],
            ["Generate", "Answer with citations or abstention", "Did the model stay inside the sources?"],
          ],
        },
        {
          type: "check",
          question: mcq(
            "d23-c2",
            "Pipeline stages",
            "rag",
            "Which stage converts a chunk of text into a vector?",
            ["Parsing", "Chunking", "Embedding", "Citation validation"],
            2,
            "Embedding is the transformation from text to a numeric vector. Parsing extracts text and chunking splits it.",
          ),
        },
      ],
    },
    {
      id: "d23-s3",
      title: "Grounding, citations, and prompt assembly",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**Grounding** means the answer is based on the supplied sources rather than on unsupported memory. A grounded prompt usually contains four parts: a role and task, a rule to use only the provided sources, the numbered sources themselves, and the user's question. Add an explicit rule for missing evidence: if the sources do not contain the answer, say that the available material is insufficient.\n\n**Citations** connect a claim to a source id. The retriever assigns ids such as `[1]`, `[2]`, and `[3]`, and the prompt tells the model to use those exact ids. After generation, validate that every cited id exists in the retrieved set. A citation that was never retrieved is a bug, not evidence.\n\nPrompt assembly has a budget. The context window is shared by instructions, sources, the question, the conversation history, and the answer. Reserve room for the output. Prefer a few strong chunks over many weak ones. Remove duplicate passages before assembly, because repeated text wastes budget and can make a single source look more important than it is.",
        },
        {
          type: "code",
          language: "python",
          title: "A grounded prompt template",
          code: `def build_prompt(question, sources):
    context = "\\n\\n".join(
        f"[{index}] {text}" for index, text in enumerate(sources, start=1)
    )
    return (
        "Answer only from the sources below. "
        "Cite every factual claim with its source number in square brackets. "
        "If the sources do not contain the answer, say that the evidence is insufficient.\\n\\n"
        f"Sources:\\n{context}\\n\\n"
        f"Question: {question}"
    )

print(build_prompt("What is a loop?", ["A loop repeats a block of work."]))`,
          output:
            "Answer only from the sources below. Cite every factual claim with its source number in square brackets. If the sources do not contain the answer, say that the evidence is insufficient.\n\nSources:\n[1] A loop repeats a block of work.\n\nQuestion: What is a loop?",
          explanation:
            "The instruction appears before the sources, each source has a stable number, and the question comes last. The model receives a clear rule for missing evidence instead of an implicit invitation to guess.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "A citation is not proof",
          content:
            "A model can attach a real source id to a claim the source does not support. Validate ids mechanically, then show the excerpt so a human can check the meaning. For high-stakes answers, add a groundedness review that compares each claim with its cited passage.",
        },
        {
          type: "check",
          question: tf(
            "d23-c3",
            "Citations",
            "rag",
            "If an answer contains a citation, the cited source must support the claim.",
            false,
            "A citation only records where the model says the claim came from. The model can cite the wrong passage, so the claim and the source still need verification.",
          ),
        },
      ],
    },
    {
      id: "d23-s4",
      title: "Context limits and failure modes",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "Context windows are finite. When the assembled prompt is too long, something must be dropped: recent history, sources, instructions, or the question itself. Silent truncation is dangerous because the model may lose the exact passage that supported the answer. Count characters or tokens before the request and fail visibly when the budget cannot be met.\n\nRetrieval failures are common and often look like generation failures. The retriever may return a passage that is topically related but does not answer the question. The corpus may contain conflicting versions of a policy. The best chunk may appear near the end of a long context and receive less attention than earlier text. Duplicate chunks can crowd out other evidence. A stale index can return a document that was deleted.\n\nA useful failure table keeps the diagnosis concrete. For every reported bad answer, record the question, the retrieved ids, the scores, the assembled context, and the final answer. Without that record, teams tune the prompt when the real problem is chunking or the index.",
        },
        {
          type: "table",
          headers: ["Failure", "Symptom", "First check"],
          rows: [
            ["Retrieval miss", "Answer says evidence is missing although the document contains it", "Chunk boundaries, index freshness, recall@k"],
            ["Irrelevant context", "Confident answer that drifts from the question", "Query embedding, similarity threshold, hybrid search"],
            ["Stale evidence", "Answer cites an old policy", "Document update pipeline and index timestamps"],
            ["Context overflow", "Instructions or sources are cut off", "Prompt budget and truncation policy"],
            ["Citation drift", "Cited id does not support the sentence", "Citation validation and groundedness review"],
          ],
        },
        {
          type: "check",
          question: mcq(
            "d23-c4",
            "Failure diagnosis",
            "rag",
            "A user asks about a policy that exists in the corpus, but the assistant says the evidence is insufficient. What should you inspect first?",
            [
              "The model's temperature setting only",
              "Whether the relevant chunk was retrieved and passed the threshold",
              "The color contrast of the answer card",
              "The number of tokens in the model's name",
            ],
            1,
            "If the chunk never reached the prompt, the model cannot use it. Start with retrieval and threshold behavior before changing generation settings.",
          ),
        },
      ],
    },
    {
      id: "d23-s5",
      title: "When not to use RAG",
      minutes: 10,
      blocks: [
        {
          type: "text",
          content:
            "RAG is not the default for every AI feature. It adds an ingestion pipeline, an index, latency, and a new set of failure modes. Use it when answers depend on a body of documents that changes independently of the model and when citations or freshness matter.\n\nSkip RAG when the task is transformation rather than knowledge lookup: rewriting an email, translating text, formatting data, or generating code from a specification. For arithmetic, use a calculator or code execution. For live prices or account balances, call the system of record. If the entire authoritative text is small and stable, placing it directly in the prompt may be simpler and more reliable than building retrieval.\n\nA practical decision test: can you name the documents that should support the answer, and will those documents change without retraining the model? If yes, RAG is a reasonable fit. If the answer comes from reasoning over the user's current message, retrieval may add complexity without adding evidence.",
        },
        {
          type: "callout",
          tone: "success",
          title: "The minimum viable RAG",
          content:
            "One collection, one embedding model, a small labeled evaluation set, a relevance threshold, citations, and an abstention message. Add hybrid search, reranking, and multiple indexes only after measurement shows they help.",
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Assembling a cited prompt",
      language: "python",
      code: `sources = [
    {"id": "s1", "title": "Loops", "text": "A loop repeats work until a condition changes."},
    {"id": "s2", "title": "Lists", "text": "A list stores items in order."},
]

blocks = []
for index, source in enumerate(sources, start=1):
    blocks.append(f"[{index}] {source['title']}\\n{source['text']}")

context = "\\n\\n".join(blocks)
prompt = (
    "Use only the sources below. Cite source numbers. "
    "If the answer is absent, say so.\\n\\n"
    f"{context}\\n\\n"
    "Question: How do I repeat work?"
)
print(prompt)`,
      output:
        "Use only the sources below. Cite source numbers. If the answer is absent, say so.\n\n[1] Loops\nA loop repeats work until a condition changes.\n\n[2] Lists\nA list stores items in order.\n\nQuestion: How do I repeat work?",
      walkthrough: [
        "Each source gets a number and a short title, which becomes the citation target.",
        "A blank line separates sources so the model can see where one passage ends.",
        "The instruction to abstain appears before the evidence, not after it.",
        "The question is placed last so it is the immediate task.",
      ],
    },
    {
      title: "Validating citations after generation",
      language: "python",
      code: `retrieved = {"s1", "s2", "s3"}
cited = ["s1", "s9", "s3"]
invalid = [source_id for source_id in cited if source_id not in retrieved]
if invalid:
    print("Invalid citations:", ", ".join(invalid))
else:
    print("All citations valid")`,
      output: "Invalid citations: s9",
      walkthrough: [
        "The retrieved set is the only valid universe of citations.",
        "The model cited s9, which was never returned by the retriever.",
        "The validation step catches the problem before the answer reaches the user.",
        "A production system can retry generation or downgrade to an insufficient-evidence response.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Putting sources in the prompt without telling the model to abstain.",
      why: "The model may treat missing evidence as a cue to answer from general knowledge, producing a fluent but unsupported response.",
      fix: "Add an explicit rule: answer only from the sources and state when the evidence is insufficient. Then test with questions the corpus cannot answer.",
    },
    {
      mistake: "Sending every retrieved chunk to the model.",
      why: "More context is not automatically better. Duplicates and weak matches consume the budget and can distract the model from the strongest evidence.",
      fix: "Apply a relevance threshold, deduplicate by document and text, and include only the few chunks that fit the budget and support the question.",
    },
    {
      mistake: "Treating a citation id as proof that the claim is grounded.",
      why: "The model can attach an id to a sentence that the source does not support, and users often trust the marker without opening the source.",
      fix: "Validate ids against the retrieved set and display the excerpt so the claim can be checked against the text.",
    },
  ],
  guidedPractice: {
    title: "Build a grounded answer prototype",
    steps: [
      "Create a file named rag_demo.py and define three short source passages with ids and titles.",
      "Write build_context(sources, max_chars) that includes whole passages only while the budget allows.",
      "Number the included passages from 1 and return both the context and the list of included ids.",
      "Write a prompt that requires citations and an explicit insufficient-evidence response.",
      "Replace the real model call with a small function that returns a fixed answer and a list of cited ids, so you can test the rest of the flow offline.",
      "Add validate_citations(cited, retrieved) and test it with one valid id and one invented id.",
      "Ask a question that your passages cannot answer and confirm the prompt instructs the model to abstain.",
    ],
  },
  exercise: exercise({
    id: "d23-assemble-context",
    kind: "code",
    title: "Assemble cited context within a budget",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(chunks, max_chars) that builds a citation-ready context from ranked chunks. Return [context, citations]. Each included chunk becomes a block in the exact form [n] title, a newline, then the text. Blocks are separated by a blank line.",
    requirements: [
      "Process chunks in the given rank order.",
      "Skip a chunk whose id has already been included.",
      "Number included blocks from 1 in the order they are added.",
      "Format each block exactly as [n] title, then a newline, then the chunk text.",
      "Separate consecutive blocks with two newline characters.",
      "Include whole chunks only. Never cut a chunk's text.",
      "Stop at the first chunk that would exceed max_chars; do not skip ahead to a smaller chunk.",
      "Return [\"\", []] when max_chars is zero or negative, the input is empty, or nothing fits.",
    ],
    starter: `def solve(chunks, max_chars):
    if max_chars <= 0:
        return ["", []]

    blocks = []
    citations = []
    seen = set()
    used = 0

    for chunk in chunks:
        # Skip duplicates, build the block, and check the budget.
        pass

    return ["\\n\\n".join(blocks), citations]`,
    solution: `def solve(chunks, max_chars):
    if max_chars <= 0:
        return ["", []]

    blocks = []
    citations = []
    seen = set()
    used = 0

    for chunk in chunks:
        chunk_id = chunk["id"]
        if chunk_id in seen:
            continue

        block = f"[{len(citations) + 1}] {chunk['title']}\\n{chunk['text']}"
        candidate = used + (2 if blocks else 0) + len(block)
        if candidate > max_chars:
            break

        blocks.append(block)
        citations.append(chunk_id)
        seen.add(chunk_id)
        used = candidate

    return ["\\n\\n".join(blocks), citations]`,
    tests: [
      functionTest(
        "Includes both chunks within a generous budget",
        [[
          { id: "s1", title: "Loops", text: "Loops repeat work." },
          { id: "s2", title: "Lists", text: "Lists store ordered items." },
        ], 100],
        ["[1] Loops\nLoops repeat work.\n\n[2] Lists\nLists store ordered items.", ["s1", "s2"]],
      ),
      functionTest(
        "Stops when the next chunk does not fit",
        [[
          { id: "s1", title: "Loops", text: "Loops repeat work." },
          { id: "s2", title: "Lists", text: "Lists store ordered items." },
        ], 50],
        ["[1] Loops\nLoops repeat work.", ["s1"]],
      ),
      functionTest(
        "Accepts a block that exactly fills the budget",
        [[{ id: "s1", title: "Loops", text: "Loops repeat work." }], 28],
        ["[1] Loops\nLoops repeat work.", ["s1"]],
      ),
      functionTest(
        "Skips duplicate ids before numbering",
        [[
          { id: "s1", title: "Loops", text: "Loops repeat work." },
          { id: "s1", title: "Loops again", text: "Duplicate text." },
          { id: "s2", title: "Lists", text: "Lists store ordered items." },
        ], 100],
        ["[1] Loops\nLoops repeat work.\n\n[2] Lists\nLists store ordered items.", ["s1", "s2"]],
      ),
      functionTest("Handles an empty chunk list", [[], 100], ["", []]),
      functionTest(
        "Non-positive budget returns empty",
        [[{ id: "s1", title: "Loops", text: "Loops repeat work." }], 0],
        ["", []],
        true,
      ),
    ],
    hints: [
      "Build the block before adding it so you can measure its exact length.",
      "The separator only counts when at least one block already exists.",
      "Track used characters including separators, not just block lengths.",
      "Use a set for ids you have already included so duplicates do not consume budget.",
    ],
    edgeCases: [
      "A chunk that fits exactly must be included; use greater-than, not greater-than-or-equal.",
      "The first chunk can be too large even when the budget is positive.",
      "Duplicate ids must not create a second numbered citation.",
      "The function returns two values: the context string and the citation id list.",
    ],
  }),
  quiz: [
    mcq(
      "d23-q1",
      "RAG fundamentals",
      "rag",
      "Why does RAG improve verifiability compared with a model answering from memory alone?",
      [
        "It retrains the model on every question",
        "It places specific source text in the prompt so claims can be traced",
        "It removes the need for evaluation",
        "It makes the model's output shorter",
      ],
      1,
      "RAG supplies evidence at request time. The answer can reference source ids, and a user can open the cited passage to check the claim.",
    ),
    mcq(
      "d23-q2",
      "Pipeline stages",
      "rag",
      "Which sequence describes the query path of a RAG system?",
      [
        "Generate an answer, then search for sources",
        "Embed the question, retrieve chunks, assemble context, generate, validate citations",
        "Parse every document on every request",
        "Fine-tune the model, then return the question unchanged",
      ],
      1,
      "The query path starts with the question, retrieves evidence, builds a bounded prompt, generates an answer, and checks that cited ids were actually retrieved.",
    ),
    tf(
      "d23-q3",
      "Grounding",
      "rag",
      "RAG guarantees that the model will not hallucinate.",
      false,
      "RAG reduces some hallucinations by supplying evidence, but the model can still misread, ignore, or overstate the sources. Evaluation remains necessary.",
    ),
    fillq(
      "d23-q4",
      "Citation design",
      "rag",
      "A source marker such as [1] that links a claim to a retrieved passage is called a ____.",
      "citation",
      "A citation links an answer claim to a specific source. It becomes useful when the source id is valid and the excerpt is available to the reader.",
    ),
    mcq(
      "d23-q5",
      "Abstention",
      "rag",
      "Retrieval returns no chunk above the relevance threshold. What should a grounded assistant do?",
      [
        "Answer from general knowledge without mentioning the gap",
        "State that the available sources do not contain enough evidence",
        "Lower the threshold until something appears",
        "Invent a plausible citation",
      ],
      1,
      "Abstention is the honest response when the evidence is insufficient. Lowering the threshold blindly can admit irrelevant text and create a worse answer.",
    ),
    predictq(
      "d23-q6",
      "Context assembly",
      "rag",
      "What does this program print?",
      `sources = ["[1] A", "[2] B"]
print("\\n\\n".join(sources))`,
      "python",
      ["[1] A\n\n[2] B"],
      "The join inserts two newline characters between the two strings, producing a blank line between the source markers.",
    ),
    orderq(
      "d23-q7",
      "Pipeline order",
      "rag",
      "Put the RAG query steps in the correct order.",
      [
        "Embed the user's question",
        "Retrieve the top-k candidate chunks",
        "Apply a relevance threshold or reranker",
        "Assemble the context with citation ids",
        "Generate an answer restricted to the context",
        "Validate citations before showing the answer",
      ],
      "Retrieval must happen before assembly, and generation must happen before citation validation. Thresholding protects the prompt from weak evidence.",
    ),
    mcq(
      "d23-q8",
      "Failure modes",
      "rag",
      "The retriever returns a chunk about a related topic that does not answer the question, and the model writes a confident answer from it. What is the best first fix?",
      [
        "Increase the model's temperature",
        "Improve retrieval quality and add an abstention rule when evidence is weak",
        "Remove citations from the prompt",
        "Ask the model to answer twice as long",
      ],
      1,
      "The root cause is context quality. Better retrieval, a relevance threshold, and an explicit abstention rule address the failure more directly than generation settings.",
    ),
  ],
  summary: [
    "RAG retrieves evidence at request time and places it in the prompt before generation.",
    "The ingestion path parses, chunks, embeds, and stores documents; the query path retrieves, assembles, and generates.",
    "Grounded prompts restrict the model to supplied sources and require citations or abstention.",
    "Context budgets are finite; deduplicate, threshold, and reserve room for the answer.",
    "Retrieval misses, stale indexes, and citation drift are separate failures that need separate checks.",
    "RAG fits changing or private knowledge, not arithmetic, live account data, or simple text transformation.",
  ],
  cheatsheet: [
    { term: "RAG", def: "Retrieval-augmented generation: retrieve evidence, then generate an answer from it." },
    { term: "Grounding", def: "Basing an answer on supplied sources rather than unsupported model memory." },
    { term: "Citation", def: "A marker that connects a claim to a retrieved source." },
    { term: "Abstention", def: "Declining to answer when the evidence is insufficient." },
    { term: "Context budget", def: "The portion of the context window available for instructions, sources, and output." },
    { term: "Top-k", def: "The k highest-ranked retrieved chunks considered for the prompt." },
  ],
  glossary: [
    { term: "Parametric knowledge", def: "Information stored in a model's trained parameters." },
    { term: "Retriever", def: "The component that finds candidate passages for a question." },
    { term: "Ingestion", def: "The process of parsing, chunking, embedding, and storing documents." },
    { term: "Groundedness", def: "The degree to which an answer's claims are supported by the provided sources." },
    { term: "Citation validation", def: "Checking that cited source ids were actually retrieved and exist." },
    { term: "Context window", def: "The maximum amount of text a model can process in one request." },
  ],
  resources: [
    {
      title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
      url: "https://arxiv.org/abs/2005.11401",
      note: "Read the abstract and introduction for the original framing of retrieval plus generation. The full paper is advanced; focus on the problem and pipeline.",
    },
    {
      title: "OpenAI — Retrieval guide",
      url: "https://platform.openai.com/docs/guides/retrieval",
      note: "Read the retrieval overview and file search sections. Compare the hosted pipeline with the stages in this lesson.",
    },
    {
      title: "Anthropic — Contextual retrieval",
      url: "https://www.anthropic.com/news/contextual-retrieval",
      note: "Read the problem description and the chunk-context idea. Use it to think about what evidence a chunk needs before it can stand alone.",
    },
  ],
  optionalChallenge:
    "Add a second prompt variant that asks the model to quote a short supporting sentence before each answer sentence. Build five questions with known answers and compare citation accuracy and abstention behavior between the two prompts. Document any case where the quoted sentence does not support the claim.",
};
