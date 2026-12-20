CREATE TABLE IF NOT EXISTS relay_workspaces (visitor uuid, school text, state jsonb NOT NULL, PRIMARY KEY(visitor,school));
