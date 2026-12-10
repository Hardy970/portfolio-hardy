export interface Profile {
  name: string;
  pageTitle: string;
  intro: string;
  about: readonly string[];
  portraitUrl: string;
  defaultProjectImageUrl: string;
  email: string;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
}
