// Tipos do domínio de Projetos e Demandas (Contrato 01_schema_supabase_v1.sql)

export type ProjectKind = 'internal' | 'product' | 'client';
export type ProjectStatus = 'active' | 'paused' | 'archived';
export type ProjectHealth = 'healthy' | 'warning' | 'critical';

export type DemandStatus = 'open' | 'in_progress' | 'blocked' | 'done' | 'canceled';
export type DemandConcept = 'infra' | 'front' | 'agentes' | 'dados' | 'conteudo' | 'seguranca';

export interface Project {
  id: string;
  slug: string;
  name: string;
  kind: ProjectKind;
  status: ProjectStatus;
  summary: string | null;
  repo_url: string | null;
  drive_folder_id?: string | null; // a lista da API não traz a pasta do Drive
  created_at: string;
  updated_at: string;
  // Campos calculados agregados
  health?: ProjectHealth;
  progress?: number; // 0 a 100
  total_demands?: number;
  completed_demands?: number;
  blocked_tasks_count?: number;
}

export interface Demand {
  id: string;
  project_id: string;
  title: string;
  concept: DemandConcept | string;
  description_md: string | null;
  status: DemandStatus;
  priority: number; // 1 a 5
  created_by?: string | null; // a API de demandas não devolve o autor
  created_at: string;
  updated_at: string;
  // Dados agregados opcionais
  total_tasks?: number;
  completed_tasks?: number;
}

export type ConceptFilter = 'all' | DemandConcept;
