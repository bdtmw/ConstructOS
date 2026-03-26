-- ============================================================
-- ConstructOS — Supabase Database Schema
-- Run this entire file in Supabase → SQL Editor → New Query
-- ============================================================

-- 1. BUILDINGS
-- Stores the status and notes for each building.
-- The tradeMap is stored in trade_updates (sparse — only changed trades).
CREATE TABLE IF NOT EXISTS buildings (
  id          TEXT PRIMARY KEY,
  project_id  TEXT NOT NULL,
  name        TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'not_started',
  note        TEXT NOT NULL DEFAULT '',
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TRADE UPDATES
-- Only stores trades that have been changed from "not_started".
-- One row per (building, trade). Upserted on every save.
CREATE TABLE IF NOT EXISTS trade_updates (
  id          BIGSERIAL PRIMARY KEY,
  building_id TEXT NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  trade_id    TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'not_started',
  trade_date  TEXT NOT NULL DEFAULT '',
  updated_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(building_id, trade_id)
);

-- 3. CHANGE ORDERS
CREATE TABLE IF NOT EXISTS change_orders (
  id            TEXT PRIMARY KEY,
  project_id    TEXT NOT NULL,
  project_name  TEXT NOT NULL,
  building      TEXT NOT NULL DEFAULT '',
  unit          TEXT NOT NULL DEFAULT '',
  trade         TEXT NOT NULL DEFAULT '',
  reason        TEXT NOT NULL DEFAULT '',
  description   TEXT NOT NULL DEFAULT '',
  cost          NUMERIC NOT NULL DEFAULT 0,
  status        TEXT NOT NULL DEFAULT 'draft',
  requested_by  TEXT NOT NULL DEFAULT '',
  approved_by   TEXT NOT NULL DEFAULT '',
  notes         TEXT NOT NULL DEFAULT '',
  co_date       TEXT NOT NULL DEFAULT '',
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- 4. ISSUE LOGS
CREATE TABLE IF NOT EXISTS issue_logs (
  id            BIGSERIAL PRIMARY KEY,
  project_name  TEXT NOT NULL,
  building      TEXT NOT NULL DEFAULT '',
  trade         TEXT NOT NULL DEFAULT '',
  issue_type    TEXT NOT NULL DEFAULT '',
  description   TEXT NOT NULL DEFAULT '',
  severity      TEXT NOT NULL DEFAULT 'minor',
  status        TEXT NOT NULL DEFAULT 'open',
  filed_by      TEXT NOT NULL DEFAULT '',
  log_date      TEXT NOT NULL DEFAULT '',
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- DISABLE ROW LEVEL SECURITY
-- This is a private internal tool — all users share access.
-- If you want per-user data isolation in the future, enable RLS.
-- ============================================================
ALTER TABLE buildings      DISABLE ROW LEVEL SECURITY;
ALTER TABLE trade_updates  DISABLE ROW LEVEL SECURITY;
ALTER TABLE change_orders  DISABLE ROW LEVEL SECURITY;
ALTER TABLE issue_logs     DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- SEED: Insert all 37 buildings so trade_updates can reference them
-- ============================================================
INSERT INTO buildings (id, project_id, name, status, note) VALUES
  -- VMG Phase 3
  ('vmg3-53','vmg3','Lot 53','on_track','Insulation in progress'),
  ('vmg3-54','vmg3','Lot 54','on_track','Insulation in progress'),
  ('vmg3-34','vmg3','Lot 34','on_track','Sprinkler Rough-In in progress'),
  ('vmg3-60','vmg3','Lot 60','on_track','Low Voltage in progress'),
  ('vmg3-56','vmg3','Lot 56','on_track','Electrical Rough-In in progress'),
  ('vmg3-59','vmg3','Lot 59','on_track','Plumbing Waste Lines in progress'),
  ('vmg3-55','vmg3','Lot 55','on_track','HVAC Rough-In in progress'),
  ('vmg3-52','vmg3','Lot 52','on_track','Windows / Stairs / Doors in progress'),
  ('vmg3-57','vmg3','Lot 57','on_track','Roof in progress'),
  ('vmg3-58','vmg3','Lot 58','on_track','Windows / Stairs / Doors in progress'),
  ('vmg3-49','vmg3','Lot 49','on_track','Frame 3rd Floor in progress'),
  ('vmg3-50','vmg3','Lot 50','on_track','Pour Slab in progress'),
  ('vmg3-51','vmg3','Lot 51','not_started','Not started yet'),
  -- 33 Van Buren
  ('vb-main','vanburen','Main Building','not_started',''),
  -- Shinev Estates
  ('sh-1','shinev','Building 1','not_started',''),
  ('sh-2','shinev','Building 2','not_started',''),
  ('sh-3','shinev','Building 3','not_started',''),
  -- Viznitz
  ('vz-c1','viznitz','C1','not_started',''), ('vz-c2','viznitz','C2','not_started',''),
  ('vz-c3','viznitz','C3','not_started',''), ('vz-c4','viznitz','C4','not_started',''),
  ('vz-b1','viznitz','B1','not_started',''), ('vz-b2','viznitz','B2','not_started',''),
  ('vz-b3','viznitz','B3','not_started',''), ('vz-b4','viznitz','B4','not_started',''),
  ('vz-b5','viznitz','B5','not_started',''), ('vz-b6','viznitz','B6','not_started',''),
  ('vz-b7','viznitz','B7','not_started',''),
  ('vz-d1','viznitz','D1','not_started',''), ('vz-d2','viznitz','D2','not_started',''),
  ('vz-d3','viznitz','D3','not_started',''), ('vz-d4','viznitz','D4','not_started',''),
  ('vz-a1','viznitz','A1','not_started',''), ('vz-a2','viznitz','A2','not_started',''),
  ('vz-a3','viznitz','A3','not_started',''),
  -- 483 County Rt 105
  ('cr105-main','cr105','Main Building','not_started',''),
  -- 2 Lone Pine Dr
  ('lp-main','lonepine','Main Building','not_started','')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- SEED: VMG Phase 3 initial trade progress
-- Marks all trades before the current active trade as "done"
-- ============================================================

-- Lot 53 & 54: active on T39 (Insulation) — T01-T38 done
DO $$
DECLARE
  bids TEXT[] := ARRAY['vmg3-53','vmg3-54'];
  tids TEXT[] := ARRAY['T01','T02','T03','T04','T05','T06','T07','T08','T09','T10',
                        'T11','T12','T13','T14','T15','T16','T17','T18','T19','T20',
                        'T21','T22','T23','T24','T25','T26','T27','T28','T29','T30',
                        'T31','T32','T33','T34','T35','T36','T37','T38'];
  bid TEXT; tid TEXT;
BEGIN
  FOREACH bid IN ARRAY bids LOOP
    FOREACH tid IN ARRAY tids LOOP
      INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
      VALUES(bid,tid,'done','') ON CONFLICT(building_id,trade_id) DO NOTHING;
    END LOOP;
    INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
    VALUES(bid,'T39','in_progress','') ON CONFLICT(building_id,trade_id) DO NOTHING;
  END LOOP;
END $$;

-- Lot 34: active on T29 — T01-T28 done
DO $$
DECLARE
  tids TEXT[] := ARRAY['T01','T02','T03','T04','T05','T06','T07','T08','T09','T10',
                        'T11','T12','T13','T14','T15','T16','T17','T18','T19','T20',
                        'T21','T22','T23','T24','T25','T26','T27','T28'];
  tid TEXT;
BEGIN
  FOREACH tid IN ARRAY tids LOOP
    INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
    VALUES('vmg3-34',tid,'done','') ON CONFLICT(building_id,trade_id) DO NOTHING;
  END LOOP;
  INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
  VALUES('vmg3-34','T29','in_progress','') ON CONFLICT(building_id,trade_id) DO NOTHING;
END $$;

-- Lot 60: active on T30 — T01-T29 done
DO $$
DECLARE
  tids TEXT[] := ARRAY['T01','T02','T03','T04','T05','T06','T07','T08','T09','T10',
                        'T11','T12','T13','T14','T15','T16','T17','T18','T19','T20',
                        'T21','T22','T23','T24','T25','T26','T27','T28','T29'];
  tid TEXT;
BEGIN
  FOREACH tid IN ARRAY tids LOOP
    INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
    VALUES('vmg3-60',tid,'done','') ON CONFLICT(building_id,trade_id) DO NOTHING;
  END LOOP;
  INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
  VALUES('vmg3-60','T30','in_progress','') ON CONFLICT(building_id,trade_id) DO NOTHING;
END $$;

-- Lot 56: active on T27 — T01-T26 done
DO $$
DECLARE
  tids TEXT[] := ARRAY['T01','T02','T03','T04','T05','T06','T07','T08','T09','T10',
                        'T11','T12','T13','T14','T15','T16','T17','T18','T19','T20',
                        'T21','T22','T23','T24','T25','T26'];
  tid TEXT;
BEGIN
  FOREACH tid IN ARRAY tids LOOP
    INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
    VALUES('vmg3-56',tid,'done','') ON CONFLICT(building_id,trade_id) DO NOTHING;
  END LOOP;
  INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
  VALUES('vmg3-56','T27','in_progress','') ON CONFLICT(building_id,trade_id) DO NOTHING;
END $$;

-- Lot 59: active on T26 — T01-T25 done
DO $$
DECLARE
  tids TEXT[] := ARRAY['T01','T02','T03','T04','T05','T06','T07','T08','T09','T10',
                        'T11','T12','T13','T14','T15','T16','T17','T18','T19','T20',
                        'T21','T22','T23','T24','T25'];
  tid TEXT;
BEGIN
  FOREACH tid IN ARRAY tids LOOP
    INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
    VALUES('vmg3-59',tid,'done','') ON CONFLICT(building_id,trade_id) DO NOTHING;
  END LOOP;
  INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
  VALUES('vmg3-59','T26','in_progress','') ON CONFLICT(building_id,trade_id) DO NOTHING;
END $$;

-- Lot 55: active on T25 — T01-T24 done
DO $$
DECLARE
  tids TEXT[] := ARRAY['T01','T02','T03','T04','T05','T06','T07','T08','T09','T10',
                        'T11','T12','T13','T14','T15','T16','T17','T18','T19','T20',
                        'T21','T22','T23','T24'];
  tid TEXT;
BEGIN
  FOREACH tid IN ARRAY tids LOOP
    INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
    VALUES('vmg3-55',tid,'done','') ON CONFLICT(building_id,trade_id) DO NOTHING;
  END LOOP;
  INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
  VALUES('vmg3-55','T25','in_progress','') ON CONFLICT(building_id,trade_id) DO NOTHING;
END $$;

-- Lot 52 & 58: active on T22 — T01-T21 done
DO $$
DECLARE
  bids TEXT[] := ARRAY['vmg3-52','vmg3-58'];
  tids TEXT[] := ARRAY['T01','T02','T03','T04','T05','T06','T07','T08','T09','T10',
                        'T11','T12','T13','T14','T15','T16','T17','T18','T19','T20','T21'];
  bid TEXT; tid TEXT;
BEGIN
  FOREACH bid IN ARRAY bids LOOP
    FOREACH tid IN ARRAY tids LOOP
      INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
      VALUES(bid,tid,'done','') ON CONFLICT(building_id,trade_id) DO NOTHING;
    END LOOP;
    INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
    VALUES(bid,'T22','in_progress','') ON CONFLICT(building_id,trade_id) DO NOTHING;
  END LOOP;
END $$;

-- Lot 57: active on T21 — T01-T20 done
DO $$
DECLARE
  tids TEXT[] := ARRAY['T01','T02','T03','T04','T05','T06','T07','T08','T09','T10',
                        'T11','T12','T13','T14','T15','T16','T17','T18','T19','T20'];
  tid TEXT;
BEGIN
  FOREACH tid IN ARRAY tids LOOP
    INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
    VALUES('vmg3-57',tid,'done','') ON CONFLICT(building_id,trade_id) DO NOTHING;
  END LOOP;
  INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
  VALUES('vmg3-57','T21','in_progress','') ON CONFLICT(building_id,trade_id) DO NOTHING;
END $$;

-- Lot 49: active on T19 — T01-T18 done
DO $$
DECLARE
  tids TEXT[] := ARRAY['T01','T02','T03','T04','T05','T06','T07','T08','T09','T10',
                        'T11','T12','T13','T14','T15','T16','T17','T18'];
  tid TEXT;
BEGIN
  FOREACH tid IN ARRAY tids LOOP
    INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
    VALUES('vmg3-49',tid,'done','') ON CONFLICT(building_id,trade_id) DO NOTHING;
  END LOOP;
  INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
  VALUES('vmg3-49','T19','in_progress','') ON CONFLICT(building_id,trade_id) DO NOTHING;
END $$;

-- Lot 50: active on T12 — T01-T11 done
DO $$
DECLARE
  tids TEXT[] := ARRAY['T01','T02','T03','T04','T05','T06','T07','T08','T09','T10','T11'];
  tid TEXT;
BEGIN
  FOREACH tid IN ARRAY tids LOOP
    INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
    VALUES('vmg3-50',tid,'done','') ON CONFLICT(building_id,trade_id) DO NOTHING;
  END LOOP;
  INSERT INTO trade_updates(building_id,trade_id,status,trade_date)
  VALUES('vmg3-50','T12','in_progress','') ON CONFLICT(building_id,trade_id) DO NOTHING;
END $$;
