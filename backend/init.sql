-- Initialize database with required extensions and tables
-- This script runs automatically when the PostgreSQL container starts

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Create patients table
CREATE TABLE IF NOT EXISTS patients (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    birth_date VARCHAR(20),
    gender VARCHAR(20),
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create patient_notes table with vector embeddings
CREATE TABLE IF NOT EXISTS patient_notes (
    id VARCHAR(36) PRIMARY KEY,
    patient_id VARCHAR(255) NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    source VARCHAR(100) NOT NULL,
    metadata JSONB,
    embedding vector(1536),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_patient_notes_patient_id ON patient_notes(patient_id);

-- Create vector similarity search index (only if table has data)
-- Note: IVFFlat index requires data to be present, so we use HNSW instead for empty tables
CREATE INDEX IF NOT EXISTS idx_patient_notes_embedding ON patient_notes 
USING hnsw (embedding vector_cosine_ops);

-- Insert a demo patient for testing
INSERT INTO patients (id, name, birth_date, gender, metadata)
VALUES (
    'demo-patient-001',
    'Demo Patient',
    '1985-06-15',
    'female',
    '{"source": "demo"}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- Insert demo notes (without embeddings - they'll be generated on first use)
INSERT INTO patient_notes (id, patient_id, content, source, metadata)
VALUES 
    ('demo-note-001', 'demo-patient-001', 
     '[Condition] Diagnosis: Generalized Anxiety Disorder | Status: active', 
     'demo', '{"resource_type": "Condition"}'::jsonb),
    ('demo-note-002', 'demo-patient-001', 
     '[Condition] Diagnosis: Essential Hypertension | Status: active', 
     'demo', '{"resource_type": "Condition"}'::jsonb),
    ('demo-note-003', 'demo-patient-001', 
     '[Observation] Observation: Body Mass Index | Value: 26.5 kg/m2', 
     'demo', '{"resource_type": "Observation"}'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- Log successful initialization
DO $$
BEGIN
    RAISE NOTICE 'Database initialized successfully with pgvector extension';
END $$;
