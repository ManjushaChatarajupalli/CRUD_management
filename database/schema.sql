-- =============================================
-- CRUD Management System - Database Schema
-- Compatible with PostgreSQL
-- =============================================

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  color VARCHAR(7) DEFAULT '#6366f1',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Records table
CREATE TABLE IF NOT EXISTS records (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('active', 'completed', 'pending')),
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  priority VARCHAR(10) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  assigned_to VARCHAR(100),
  due_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Analytics snapshot table (optional caching)
CREATE TABLE IF NOT EXISTS analytics (
  id SERIAL PRIMARY KEY,
  snapshot_date DATE NOT NULL,
  total_records INTEGER DEFAULT 0,
  active_records INTEGER DEFAULT 0,
  completed_records INTEGER DEFAULT 0,
  pending_records INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trigger to auto-update updated_at on records
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER records_updated_at
  BEFORE UPDATE ON records
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =============================================
-- Seed Data
-- =============================================

INSERT INTO categories (name, description, color) VALUES
  ('Development', 'Software development tasks', '#6366f1'),
  ('Design', 'UI/UX and graphic design tasks', '#ec4899'),
  ('Marketing', 'Marketing and outreach activities', '#f59e0b'),
  ('Operations', 'Operational and administrative tasks', '#10b981'),
  ('Research', 'Research and analysis tasks', '#3b82f6')
ON CONFLICT (name) DO NOTHING;

INSERT INTO records (name, description, status, category_id, priority, assigned_to, due_date) VALUES
  ('Build API endpoints', 'Create REST API for the management system', 'completed', 1, 'high', 'Alice Johnson', '2025-01-15'),
  ('Design landing page', 'Create mockups for the new landing page', 'active', 2, 'high', 'Bob Smith', '2025-02-01'),
  ('Write marketing copy', 'Draft content for Q1 campaign', 'pending', 3, 'medium', 'Carol White', '2025-02-10'),
  ('Server migration', 'Migrate production server to new infrastructure', 'active', 4, 'high', 'Dave Brown', '2025-01-28'),
  ('User research report', 'Compile findings from user interviews', 'pending', 5, 'medium', 'Eve Davis', '2025-02-15'),
  ('Update documentation', 'Revise API docs to reflect v2 changes', 'completed', 1, 'low', 'Alice Johnson', '2025-01-10'),
  ('Social media graphics', 'Create assets for Instagram campaign', 'active', 2, 'medium', 'Bob Smith', '2025-02-05'),
  ('Email newsletter', 'Write and schedule monthly newsletter', 'completed', 3, 'medium', 'Carol White', '2025-01-20'),
  ('Database optimization', 'Index tuning and query optimization', 'pending', 4, 'high', 'Dave Brown', '2025-03-01'),
  ('Competitor analysis', 'Analyze top 5 competitors in the market', 'active', 5, 'low', 'Eve Davis', '2025-02-20'),
  ('Mobile app wireframes', 'Create wireframes for iOS and Android', 'pending', 2, 'high', 'Bob Smith', '2025-02-28'),
  ('CI/CD pipeline setup', 'Configure automated deployment pipeline', 'completed', 1, 'high', 'Alice Johnson', '2025-01-05'),
  ('Q1 budget review', 'Review and finalize Q1 operational budget', 'active', 4, 'medium', 'Dave Brown', '2025-01-31'),
  ('SEO audit', 'Full technical SEO audit of the website', 'pending', 3, 'medium', 'Carol White', '2025-03-10'),
  ('A/B test analysis', 'Analyze results from homepage A/B test', 'completed', 5, 'low', 'Eve Davis', '2025-01-18');
