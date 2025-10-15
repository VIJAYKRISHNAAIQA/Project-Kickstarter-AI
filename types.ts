export interface CodeSample {
  id: string;
  title: string;
  language: string;
  framework: string;
  topic: string;
  code: string;
}

export interface Prompt {
  id: string;
  title: string;
  category: string;
  role: string;
  description: string;
  example: string;
  outputFormat: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id:string;
  name: string;
  email: string;
  // NOTE: Password should never be stored in plaintext or sent to the client.
  // This is for simulation purposes only.
  password?: string;
}

export interface KBContent {
    texts: { id: string; name: string; content: string }[];
    urls: { id: string; url: string }[];
    sitemapUrl: string;
    robotsTxtUrl: string;
    files: { id: string; name: string; type: string; size: number }[];
    integrations: {
        notion: { connected: boolean; source: string };
        googleDrive: { connected: boolean; source: string };
    };
}

export interface KnowledgeBase {
    id: string;
    name: string;
    description: string;
    documentCount: number;
    storageUsed: number; // in MB
    icon: string;
    color: string;
    category: string;
    domain: string;
    content: KBContent;
    createdAt: string;
    updatedAt: string;
}
