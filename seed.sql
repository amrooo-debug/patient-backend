-- Sample data so the app shows a populated list on first run.

INSERT INTO patients (id, condition, name, address, mobile, email, birthdate, gender, photo, created_at, updated_at, v) VALUES
                                                                                                                            ('p_0001', 'Stable',   'Sarah Johnson', '221B Baker Street, London', '+15551234567', 'sarah.johnson@example.com', '1990-04-12', 'Female', 'https://ui-avatars.com/api/?name=Sarah+Johnson&background=0092FC&color=fff&format=png', '2024-01-10T09:00:00.000Z', '2024-01-10T09:00:00.000Z', 0),
                                                                                                                            ('p_0002', 'Critical', 'Ahmed Hassan',  '15 Nile Corniche, Cairo',   '+201001234567', 'ahmed.hassan@example.com', '1985-11-30', 'Male',   'https://ui-avatars.com/api/?name=Ahmed+Hassan&background=0092FC&color=fff&format=png', '2024-01-11T10:30:00.000Z', '2024-01-11T10:30:00.000Z', 0),
                                                                                                                            ('p_0003', 'Recovering','Maria Garcia',  '42 Gran Via, Madrid',       '+34600123456', 'maria.garcia@example.com', '1998-07-08', 'Female', 'https://ui-avatars.com/api/?name=Maria+Garcia&background=0092FC&color=fff&format=png', '2024-01-12T14:15:00.000Z', '2024-01-12T14:15:00.000Z', 0);

INSERT INTO tests (id, patient_id, type, reading, date) VALUES
                                                            ('t_0001', 'p_0001', 'Blood Pressure', '120/80 mmHg', '2024-01-10'),
                                                            ('t_0002', 'p_0001', 'Heart Rate',     '72 bpm',      '2024-01-10'),
                                                            ('t_0003', 'p_0002', 'Blood Sugar',    '180 mg/dL',   '2024-01-11'),
                                                            ('t_0004', 'p_0003', 'Temperature',    '37.2 C',      '2024-01-12');