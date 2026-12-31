-- Sample data for an empty database. Load it with: python -m app.seed
-- available_seats must equal total_seats minus the bookings on that flight.
-- Every booking needs one row in booking_seats and one in booking_requests.

BEGIN;

INSERT INTO flights (id, code, total_seats, available_seats) VALUES
    (1, 'AI101', 100, 97),  -- a few bookings
    (2, '6E202', 3, 0),  -- full, so booking it returns 409
    (3, 'UK303', 5, 1),  -- one seat left
    (4, 'SG404', 50, 50),  -- no bookings
    (5, 'AI865', 180, 175),
    (6, '6E531', 186, 183),
    (7, 'QP1102', 174, 172),
    (8, 'UK995', 12, 2),  -- two seats left
    (9, '6E677', 186, 183),
    (10, 'AI540', 120, 118),
    (11, '6E6021', 78, 75),
    (12, 'AI639', 300, 297);

-- Local times. Fares are in rupees.
INSERT INTO flight_details (flight_id, origin, destination, departure_at, arrival_at, fare) VALUES
    (1, 'Delhi', 'Mumbai', '2027-02-01 06:10:00', '2027-02-01 08:25:00', 5499),
    (2, 'Delhi', 'Mumbai', '2027-02-03 09:30:00', '2027-02-03 11:45:00', 4299),
    (3, 'Bengaluru', 'Delhi', '2027-02-05 18:20:00', '2027-02-05 21:05:00', 6899),
    (4, 'Delhi', 'Goa', '2027-02-08 13:15:00', '2027-02-08 15:50:00', 5199),
    (5, 'Delhi', 'Mumbai', '2027-02-01 14:00:00', '2027-02-01 16:10:00', 4799),
    (6, 'Delhi', 'Mumbai', '2027-02-01 21:45:00', '2027-02-02 00:05:00', 3899),
    (7, 'Delhi', 'Mumbai', '2027-02-06 07:30:00', '2027-02-06 09:50:00', 3599),
    (8, 'Delhi', 'Mumbai', '2027-02-10 17:00:00', '2027-02-10 19:15:00', 5999),
    (9, 'Mumbai', 'Delhi', '2027-02-12 05:50:00', '2027-02-12 08:00:00', 4099),
    (10, 'Delhi', 'Hyderabad', '2027-02-15 10:40:00', '2027-02-15 12:55:00', 4649),
    (11, 'Bengaluru', 'Kolkata', '2027-02-18 15:25:00', '2027-02-18 18:00:00', 5349),
    (12, 'Mumbai', 'Bengaluru', '2027-02-22 19:10:00', '2027-02-22 20:55:00', 3299);

INSERT INTO bookings (id, flight_id, passenger_name) VALUES
    (1, 1, 'Asha Rao'),
    (2, 1, 'Rohan Mehta'),
    (3, 1, 'Priya Nair'),
    (4, 2, 'Karan Shah'),
    (5, 2, 'Neha Gupta'),
    (6, 2, 'Arjun Das'),
    (7, 3, 'Meera Iyer'),
    (8, 3, 'Vikram Joshi'),
    (9, 3, 'Sara Khan'),
    (10, 3, 'Dev Patel'),
    (11, 5, 'Anita Desai'),
    (12, 5, 'Rahul Verma'),
    (13, 5, 'Farah Ali'),
    (14, 5, 'Suresh Pillai'),
    (15, 5, 'Kavya Menon'),
    (16, 6, 'Nikhil Jain'),
    (17, 6, 'Pooja Singh'),
    (18, 6, 'Imran Sheikh'),
    (19, 7, 'Divya Kapoor'),
    (20, 7, 'Manish Yadav'),
    (21, 8, 'Ritu Malhotra'),
    (22, 8, 'Gaurav Sethi'),
    (23, 8, 'Leela Thomas'),
    (24, 8, 'Omar Qureshi'),
    (25, 8, 'Tara Bose'),
    (26, 8, 'Yash Kulkarni'),
    (27, 8, 'Nisha Reddy'),
    (28, 8, 'Aman Gill'),
    (29, 8, 'Sneha Patil'),
    (30, 8, 'Harsh Agarwal'),
    (31, 9, 'Isha Chawla'),
    (32, 9, 'Varun Nanda'),
    (33, 9, 'Zoya Mirza'),
    (34, 10, 'Deepak Rana'),
    (35, 10, 'Swati Mishra'),
    (36, 11, 'Joseph Mathew'),
    (37, 11, 'Ananya Sen'),
    (38, 11, 'Kabir Bhatt'),
    (39, 12, 'Lakshmi Rajan'),
    (40, 12, 'Mohan Rao'),
    (41, 12, 'Geeta Naik');

INSERT INTO booking_seats (booking_id, flight_id, seat_number) VALUES
    (1, 1, '3A'),
    (2, 1, '3B'),
    (3, 1, '12C'),
    (4, 2, '1A'),
    (5, 2, '1B'),
    (6, 2, '2A'),
    (7, 3, '1A'),
    (8, 3, '1B'),
    (9, 3, '2A'),
    (10, 3, '2B'),
    (11, 5, '1A'),
    (12, 5, '1B'),
    (13, 5, '7F'),
    (14, 5, '14C'),
    (15, 5, '14D'),
    (16, 6, '2A'),
    (17, 6, '2C'),
    (18, 6, '18F'),
    (19, 7, '4A'),
    (20, 7, '11D'),
    (21, 8, '1A'),
    (22, 8, '1B'),
    (23, 8, '2A'),
    (24, 8, '2B'),
    (25, 8, '3A'),
    (26, 8, '3B'),
    (27, 8, '4A'),
    (28, 8, '4B'),
    (29, 8, '5B'),
    (30, 8, '6A'),
    (31, 9, '9A'),
    (32, 9, '9B'),
    (33, 9, '22F'),
    (34, 10, '5C'),
    (35, 10, '5D'),
    (36, 11, '8A'),
    (37, 11, '8B'),
    (38, 11, '15D'),
    (39, 12, '10D'),
    (40, 12, '10E'),
    (41, 12, '21K');

-- New booking IDs start after these.
INSERT INTO booking_requests (booking_id) SELECT id FROM bookings;

COMMIT;
