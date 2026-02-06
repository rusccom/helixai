-- HelixAI Database Schema
-- Run this on your Aiven PostgreSQL instance

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sequences (FASTA/FASTQ uploads)
CREATE TABLE IF NOT EXISTS sequences (
  id SERIAL PRIMARY KEY,
  project_id INT REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sequence_type TEXT CHECK (sequence_type IN ('dna', 'rna', 'protein')),
  file_url TEXT,
  file_size BIGINT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Variants (Mutation calls)
CREATE TABLE IF NOT EXISTS variants (
  id SERIAL PRIMARY KEY,
  sequence_id INT REFERENCES sequences(id) ON DELETE CASCADE,
  chromosome TEXT,
  position BIGINT,
  ref_allele TEXT,
  alt_allele TEXT,
  quality FLOAT,
  classification TEXT CHECK (classification IN ('pathogenic', 'benign', 'uncertain')),
  source TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Protein structures
CREATE TABLE IF NOT EXISTS protein_structures (
  id SERIAL PRIMARY KEY,
  sequence_id INT REFERENCES sequences(id) ON DELETE CASCADE,
  pdb_data TEXT,
  confidence FLOAT,
  model_version TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Analysis jobs
CREATE TABLE IF NOT EXISTS analysis_jobs (
  id SERIAL PRIMARY KEY,
  project_id INT REFERENCES projects(id) ON DELETE CASCADE,
  job_type TEXT CHECK (job_type IN ('variant_calling', 'protein_structure', 'genome_interpretation', 'report')),
  status TEXT CHECK (status IN ('pending', 'running', 'completed', 'failed')) DEFAULT 'pending',
  input_data JSONB,
  result_data JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_projects_user ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_sequences_project ON sequences(project_id);
CREATE INDEX IF NOT EXISTS idx_variants_sequence ON variants(sequence_id);
CREATE INDEX IF NOT EXISTS idx_variants_chromosome ON variants(chromosome, position);
CREATE INDEX IF NOT EXISTS idx_jobs_project ON analysis_jobs(project_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON analysis_jobs(status);
