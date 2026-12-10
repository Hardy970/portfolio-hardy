export interface Project {
  id: number;
  title: string;
  description: string;
  images: readonly string[];
  languages: readonly string[];
  githubUrl?: string | null;
  demo?: boolean;
  weight: number;
}
