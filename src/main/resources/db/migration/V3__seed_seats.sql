-- V3__seed_seats.sql
-- Seed seat types and 50 theater seats (Rows A to E, 1 to 10)

-- 1. Insert Seat Types
INSERT INTO seat_types (name, price, created_at) VALUES
('STANDARD', 10.00, CURRENT_TIMESTAMP),
('PREMIUM', 15.00, CURRENT_TIMESTAMP),
('VIP', 20.00, CURRENT_TIMESTAMP)
ON CONFLICT (name) DO NOTHING;

-- 2. Insert 50 Seats (Rows A & B = STANDARD, Rows C & D = PREMIUM, Row E = VIP)

-- Row A (STANDARD - $10.00)
INSERT INTO seats (seat_number, seat_type_id, created_at) VALUES
('A1', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('A2', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('A3', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('A4', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('A5', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('A6', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('A7', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('A8', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('A9', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('A10', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP);

-- Row B (STANDARD - $10.00)
INSERT INTO seats (seat_number, seat_type_id, created_at) VALUES
('B1', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('B2', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('B3', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('B4', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('B5', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('B6', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('B7', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('B8', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('B9', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP),
('B10', (SELECT id FROM seat_types WHERE name = 'STANDARD'), CURRENT_TIMESTAMP);

-- Row C (PREMIUM - $15.00)
INSERT INTO seats (seat_number, seat_type_id, created_at) VALUES
('C1', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('C2', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('C3', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('C4', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('C5', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('C6', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('C7', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('C8', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('C9', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('C10', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP);

-- Row D (PREMIUM - $15.00)
INSERT INTO seats (seat_number, seat_type_id, created_at) VALUES
('D1', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('D2', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('D3', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('D4', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('D5', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('D6', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('D7', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('D8', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('D9', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP),
('D10', (SELECT id FROM seat_types WHERE name = 'PREMIUM'), CURRENT_TIMESTAMP);

-- Row E (VIP - $20.00)
INSERT INTO seats (seat_number, seat_type_id, created_at) VALUES
('E1', (SELECT id FROM seat_types WHERE name = 'VIP'), CURRENT_TIMESTAMP),
('E2', (SELECT id FROM seat_types WHERE name = 'VIP'), CURRENT_TIMESTAMP),
('E3', (SELECT id FROM seat_types WHERE name = 'VIP'), CURRENT_TIMESTAMP),
('E4', (SELECT id FROM seat_types WHERE name = 'VIP'), CURRENT_TIMESTAMP),
('E5', (SELECT id FROM seat_types WHERE name = 'VIP'), CURRENT_TIMESTAMP),
('E6', (SELECT id FROM seat_types WHERE name = 'VIP'), CURRENT_TIMESTAMP),
('E7', (SELECT id FROM seat_types WHERE name = 'VIP'), CURRENT_TIMESTAMP),
('E8', (SELECT id FROM seat_types WHERE name = 'VIP'), CURRENT_TIMESTAMP),
('E9', (SELECT id FROM seat_types WHERE name = 'VIP'), CURRENT_TIMESTAMP),
('E10', (SELECT id FROM seat_types WHERE name = 'VIP'), CURRENT_TIMESTAMP);
