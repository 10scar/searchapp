-- SQL Script to load sample data
-- Run this in your SQLite database

-- Clear existing data
DELETE FROM reviews;
DELETE FROM professors;

-- Insert professors and reviews
INSERT INTO professors (id, name, average_rating, grade_average, num_ratings, recommendation) VALUES (1, 'Dr. María González', '4.5', '3.8', '45', '95%');
INSERT INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) VALUES (1, 'Cálculo I', '2024-1', 'Excelente profesora, explica muy bien los conceptos. Sus clases son dinámicas y siempre está dispuesta a ayudar.', '5', 'A', 'Explica muy bien, paciente, disponible para consultas', 'A veces los exámenes son un poco difíciles', '3');
INSERT INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) VALUES (1, 'Cálculo II', '2024-2', 'La profesora González hace que las matemáticas sean comprensibles. Muy recomendada.', '4', '3', 'Metodología clara, ejemplos prácticos', 'Habla un poco rápido', '4');
INSERT INTO professors (id, name, average_rating, grade_average, num_ratings, recommendation) VALUES (2, 'Prof. Carlos Ramírez', '3.8', 'B', '32', '78%');
INSERT INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) VALUES (2, 'Física General', '2024-1', 'Buen profesor, pero sus clases pueden ser un poco monótonas. Los laboratorios están bien organizados.', '4', '2', 'Conoce mucho del tema, laboratorios organizados', 'Clases un poco aburridas, no siempre disponible', '4');
INSERT INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) VALUES (2, 'Mecánica Clásica', '2023-2', 'Profesor competente pero poco carismático. Los exámenes son justos.', '3', '4', 'Exámenes justos, contenido completo', 'Falta de carisma, explicaciones confusas', '5');
INSERT INTO professors (id, name, average_rating, grade_average, num_ratings, recommendation) VALUES (3, 'Dra. Ana Morales', '4.8', '4', '67', '98%');
INSERT INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) VALUES (3, 'Química Orgánica', '2024-1', 'La mejor profesora de química que he tenido. Hace que un tema complejo sea fácil de entender.', '5', '3', 'Explicaciones claras, muy organizada, siempre ayuda', 'Ninguno destacable', '3');
INSERT INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) VALUES (3, 'Bioquímica', '2024-2', 'Increíble profesora. Sus clases son muy interactivas y aprende uno mucho.', '5', 'A-', 'Interactiva, conocimiento profundo, motivadora', 'Requiere mucho estudio', '4');
INSERT INTO professors (id, name, average_rating, grade_average, num_ratings, recommendation) VALUES (4, 'Prof. Luis Torres', '2.9', 'C', '28', '45%');
INSERT INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) VALUES (4, 'Programación I', '2024-1', 'No explica bien, asume que ya sabes programar. Muy frustrante para principiantes.', '2', 'C-', 'Conoce del tema', 'No explica bien, poco paciente, no disponible', '5');
INSERT INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) VALUES (4, 'Algoritmos', '2023-2', 'Difícil de seguir sus explicaciones. Los exámenes son muy complicados.', '3', 'C', 'Contenido actualizado', 'Explicaciones confusas, exámenes muy difíciles', '5');
