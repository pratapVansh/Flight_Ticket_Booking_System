-- Sample data for an empty database. Load it with: python -m app.seed
-- available_seats must equal total_seats minus the bookings on that flight.

BEGIN;

INSERT INTO flights (id, code, total_seats, available_seats) VALUES
    (1, 'AI101', 100, 97),  -- a few bookings
    (2, '6E202', 3, 0),     -- full, so booking it returns 409
    (3, 'UK303', 5, 1),     -- one seat left
    (4, 'SG404', 50, 50);   -- no bookings

INSERT INTO bookings (flight_id, passenger_name) VALUES
    (1, 'Asha Rao'),
    (1, 'Rohan Mehta'),
    (1, 'Priya Nair'),
    (2, 'Karan Shah'),
    (2, 'Neha Gupta'),
    (2, 'Arjun Das'),
    (3, 'Meera Iyer'),
    (3, 'Vikram Joshi'),
    (3, 'Sara Khan'),
    (3, 'Dev Patel');

COMMIT;
