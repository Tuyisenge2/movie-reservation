-- V2__add_role_to_users.sql
-- Add role column to users table with default value 'USER'

ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(50) NOT NULL DEFAULT 'USER';
