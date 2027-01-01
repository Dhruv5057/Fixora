BEGIN;

INSERT INTO public.providers (
    name,
    phone,
    service_type,
    city_area,
    language,
    is_active
)
VALUES
('Rahul Sharma', '0000000001', 'Cleaning',
 'Saket, Delhi', 'Hindi', TRUE),

('Amit Kumar', '0000000002', 'AC Repair',
 'Laxmi Nagar, Delhi', 'English', TRUE),

('Rohit Singh', '0000000003', 'Plumbing',
 'Swasthya Vihar, Delhi', 'Hindi', TRUE),

('Vikas Gupta', '0000000004', 'Electrician',
 'Noida', 'Hindi', TRUE),

('Deepak Yadav', '0000000005', 'Painting',
 'Gurugram', 'English', TRUE),

('Sanjay Verma', '0000000006', 'Carpentry',
 'Saket, Delhi', 'Hindi', TRUE),

('Arjun Mehta', '0000000007', 'Appliance Repair',
 'Noida', 'English', TRUE),

('Karan Malhotra', '0000000008', 'Pest Control',
 'Dwarka, Delhi', 'Hindi', TRUE),

('Mohit Jain', '0000000009', 'Plumbing',
 'Saket, Delhi', 'English', TRUE),

('Raj Kumar', '0000000010', 'AC Repair',
 'Noida', 'Hindi', FALSE)

ON CONFLICT (phone) DO NOTHING;

INSERT INTO public.requests (
    id,
    name,
    phone,
    service_type,
    city_area,
    preferred_date,
    language,
    notes
)
VALUES
(
    '00000000-0000-4000-8000-000000000001',
    'Aarav Sharma',
    '0000000101',
    'AC Repair',
    'Laxmi Nagar, Delhi',
    CURRENT_DATE + 2,
    'English',
    'AC is not cooling properly'
),

(
    '00000000-0000-4000-8000-000000000002',
    'Priya Singh',
    '0000000102',
    'Cleaning',
    'Saket, Delhi',
    CURRENT_DATE + 3,
    'Hindi',
    'Deep cleaning required'
),

(
    '00000000-0000-4000-8000-000000000003',
    'Aditya Gupta',
    '0000000103',
    'Plumbing',
    'Swasthya Vihar, Delhi',
    CURRENT_DATE + 1,
    'Hindi',
    'Kitchen tap leakage'
),

(
    '00000000-0000-4000-8000-000000000004',
    'Neha Kapoor',
    '0000000104',
    'Electrician',
    'Noida',
    CURRENT_DATE + 4,
    'English',
    'Ceiling fan installation'
),

(
    '00000000-0000-4000-8000-000000000005',
    'Riya Verma',
    '0000000105',
    'Pest Control',
    'Dwarka, Delhi',
    CURRENT_DATE + 5,
    'Hindi',
    NULL
)

ON CONFLICT (id) DO NOTHING;

COMMIT;