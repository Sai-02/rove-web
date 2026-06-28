export interface Article {
  id: string;
  title: string;
  description: string;
  category: "systems" | "algorithms" | "frontend" | "backend" | "architecture";
  slug: string;
  publishedAt: string;
  readingTime: string;
}

export interface Visualizer {
  id: string;
  title: string;
  description: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  category: string;
  path: string;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  sentiment?: "positive" | "neutral" | "negative";
}
