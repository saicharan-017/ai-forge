export const COMPLETE_DAYS = 40;
export const TOTAL_WEEKS = 8;
export const DAILY_MINUTES = 120;

export interface WeekMeta {
  week: number;
  title: string;
  theme: string;
  summary: string;
  domains: string[];
  milestone: string;
}

export const WEEKS: WeekMeta[] = [
  {
    week: 1,
    title: "Programming from Absolute Zero",
    theme: "Think like a programmer",
    summary: "Computers, Python, variables, decisions, loops, functions, debugging and Git.",
    domains: ["programming"],
    milestone: "Python Student Marks Calculator",
  },
  {
    week: 2,
    title: "Web Development",
    theme: "Build for the browser",
    summary: "HTML, CSS, JavaScript, the DOM and React fundamentals.",
    domains: ["frontend", "programming"],
    milestone: "Interactive Student Dashboard",
  },
  {
    week: 3,
    title: "Full-Stack Engineering",
    theme: "Connect products to data",
    summary: "TypeScript, Next.js, FastAPI, SQL, Supabase and full-stack integration.",
    domains: ["frontend", "backend", "programming"],
    milestone: "Full-Stack Student Application",
  },
  {
    week: 4,
    title: "AI and Generative AI",
    theme: "Understand the model layer",
    summary: "AI fundamentals, LLMs, prompt engineering, APIs and context engineering.",
    domains: ["ai", "programming"],
    milestone: "AI Career Roadmap Generator prototype",
  },
  {
    week: 5,
    title: "RAG and Knowledge Systems",
    theme: "Ground AI in real documents",
    summary: "Embeddings, vector search, chunking, retrieval and grounded answers.",
    domains: ["ai", "rag", "backend"],
    milestone: "Document Knowledge Retrieval System",
  },
  {
    week: 6,
    title: "AI Agents and Automation",
    theme: "Turn models into workflows",
    summary: "Agents, tool calling, n8n, MCP and safe automation.",
    domains: ["agents", "ai", "product"],
    milestone: "AI Automation Workflow",
  },
  {
    week: 7,
    title: "Product Engineering",
    theme: "Ship something people need",
    summary: "Product thinking, planning, UI/UX, metrics and iteration.",
    domains: ["product", "frontend"],
    milestone: "Improved AI Career Roadmap Generator",
  },
  {
    week: 8,
    title: "Production and Deployment",
    theme: "Make it reliable and live",
    summary: "Testing, security, deployment, monitoring and portfolio delivery.",
    domains: ["product", "backend", "agents"],
    milestone: "Final Deployed AI Product",
  },
];

export function weekMeta(week: number): WeekMeta {
  return WEEKS[week - 1];
}

export const DAY_TITLES: string[] = [
  "Introduction to computers and programming",
  "Variables and data types",
  "Operators and conditions",
  "Loops and collections",
  "Functions, debugging, Git and weekly assessment",
  "Internet and HTML",
  "CSS and responsive design",
  "JavaScript fundamentals",
  "JavaScript interactivity",
  "React fundamentals and weekly assessment",
  "TypeScript and Next.js",
  "Backend development and APIs",
  "Databases and SQL",
  "Supabase and authentication",
  "Full-stack integration and weekly assessment",
  "Artificial intelligence fundamentals",
  "Large language models",
  "Prompt engineering",
  "LLM APIs",
  "Context engineering and AI products",
  "Embeddings and semantic search",
  "Vector databases",
  "Retrieval-Augmented Generation",
  "Documents and retrieval quality",
  "RAG project and weekly assessment",
  "Introduction to AI agents",
  "Function calling and tools",
  "n8n automation",
  "MCP and agent safety",
  "AI workflow project and weekly assessment",
  "Product thinking",
  "Product planning",
  "UI/UX design",
  "Business and product metrics",
  "Product iteration and weekly assessment",
  "Software testing and AI evaluation",
  "Security and privacy",
  "Deployment",
  "Monitoring and portfolio",
  "Final assessment and product launch",
];
