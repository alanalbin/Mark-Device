export interface Category {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  image: string;
}

export interface Machine {
  id: string;
  model: string;
  name: string;
  category: string;
  image: string;
  featured: boolean;
  isHidden?: boolean;
  isLatest?: boolean;
  variants?: number | null;
  speedNum?: number | null;
  speedLabel: string;
  powerNum?: number | null;
  powerLabel: string;
  weightLabel: string;
  powerSupply: string;
  pouchType: string;
  summary: string;
  features: string[];
  tags: string[];
  specHeaders: string[];
  specs: string[][];
}

export interface WorkflowStep {
  step: number;
  code: string;
  title: string;
  category: string;
  image: string;
  desc: string;
  specs: string[];
}

export interface Solution {
  title: string;
  tag: string;
  image: string;
  desc: string;
}

export interface OptionalConfig {
  name: string;
  image: string;
}

export interface CatalogPayload {
  catalogRef: string;
  categories: Category[];
  machines: Machine[];
  workflow: WorkflowStep[];
  solutions: Solution[];
  optionalConfigs: OptionalConfig[];
}

export interface QuoteCreatePayload {
  name: string;
  company: string;
  phone: string;
  email: string;
  machine: string;
  notes: string;
}

export interface QuoteResponse extends QuoteCreatePayload {
  id: number;
  machine_interest: string;
  status: string;
  created_at: string;
}
