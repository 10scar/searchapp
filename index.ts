import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

// Sample data
const sampleData = {
  professors: [
    {
      name: "Dr. María González",
      average_rating: "4.5",
      grade_average: "4.2",
      num_ratings: "45",
      recommendation: "95%",
      comments: [
        {
          course: "Cálculo I",
          semester: "2024-1",
          text: "Excelente profesora, explica muy bien los conceptos. Sus clases son dinámicas y siempre está dispuesta a ayudar.",
          rating: "5",
          grade: "4.3",
          pros: "Explica muy bien, paciente, disponible para consultas",
          cons: "A veces los exámenes son un poco difíciles",
          difficulty: "3"
        },
        {
          course: "Cálculo II",
          semester: "2024-2",
          text: "La profesora González hace que las matemáticas sean comprensibles. Muy recomendada.",
          rating: "4",
          grade: "4.0",
          pros: "Metodología clara, ejemplos prácticos",
          cons: "Habla un poco rápido",
          difficulty: "4"
        }
      ]
    },
    {
      name: "Prof. Carlos Ramírez",
      average_rating: "3.8",
      grade_average: "3.5",
      num_ratings: "32",
      recommendation: "78%",
      comments: [
        {
          course: "Física General",
          semester: "2024-1",
          text: "Buen profesor, pero sus clases pueden ser un poco monótonas. Los laboratorios están bien organizados.",
          rating: "4",
          grade: "3.7",
          pros: "Conoce mucho del tema, laboratorios organizados",
          cons: "Clases un poco aburridas, no siempre disponible",
          difficulty: "4"
        },
        {
          course: "Mecánica Clásica",
          semester: "2023-2",
          text: "Profesor competente pero poco carismático. Los exámenes son justos.",
          rating: "3",
          grade: "3.2",
          pros: "Exámenes justos, contenido completo",
          cons: "Falta de carisma, explicaciones confusas",
          difficulty: "5"
        }
      ]
    },
    {
      name: "Dra. Ana Morales",
      average_rating: "4.8",
      grade_average: "4.6",
      num_ratings: "67",
      recommendation: "98%",
      comments: [
        {
          course: "Química Orgánica",
          semester: "2024-1",
          text: "La mejor profesora de química que he tenido. Hace que un tema complejo sea fácil de entender.",
          rating: "5",
          grade: "4.8",
          pros: "Explicaciones claras, muy organizada, siempre ayuda",
          cons: "",
          difficulty: "3"
        },
        {
          course: "Bioquímica",
          semester: "2024-2",
          text: "Increíble profesora. Sus clases son muy interactivas y aprende uno mucho.",
          rating: "5",
          grade: "4.3",
          pros: "Interactiva, conocimiento profundo, motivadora",
          cons: "Requiere mucho estudio",
          difficulty: "4"
        }
      ]
    },
    {
      name: "Prof. Luis Torres",
      average_rating: "2.9",
      grade_average: "2.3",
      num_ratings: "28",
      recommendation: "45%",
      comments: [
        {
          course: "Programación I",
          semester: "2024-1",
          text: "No explica bien, asume que ya sabes programar. Muy frustrante para principiantes.",
          rating: "2",
          grade: "2.5",
          pros: "Conoce del tema",
          cons: "No explica bien, poco paciente, no disponible",
          difficulty: "5"
        },
        {
          course: "Algoritmos",
          semester: "2023-2",
          text: "Difícil de seguir sus explicaciones. Los exámenes son muy complicados.",
          rating: "3",
          grade: "2.0",
          pros: "",
          cons: "Explicaciones confusas, exámenes muy difíciles",
          difficulty: "0"
        }
      ]
    }
  ]
};

export const openDB = async (): Promise<SQLite.SQLiteDatabase> => {
  if (db) return db;
  
  try {
    db = await SQLite.openDatabaseAsync('professors.db');
    console.log('OPEN database: professors.db');
    return db;
  } catch (error) {
    console.error('Error opening database:', error);
    throw error;
  }
};

export const initDB = async (): Promise<void> => {
  try {
    const database = await openDB();
    
    // Create professors table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS professors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        average_rating TEXT,
        grade_average TEXT,
        num_ratings TEXT NOT NULL,
        recommendation TEXT
      );
    `);

    // Create reviews table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        professor_id INTEGER,
        course TEXT NOT NULL,
        semester TEXT NOT NULL,
        comment_text TEXT,
        rating TEXT,
        grade TEXT,
        pros TEXT,
        cons TEXT,
        difficulty TEXT,
        FOREIGN KEY (professor_id) REFERENCES professors(id)
      );
    `);

    console.log('Database tables created successfully');
    
    // Load sample data if database is empty
    await loadSampleDataIfEmpty(database);
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

const loadSampleDataIfEmpty = async (database: SQLite.SQLiteDatabase): Promise<void> => {
  try {
    // Check if there are any professors
    const result = await database.getFirstAsync('SELECT COUNT(*) as count FROM professors') as any;
    const count = result?.count || 0;
    
    if (count === 0) {
      console.log('Loading sample data...');
      
      // Insert sample data
      for (const professor of sampleData.professors) {
        // Insert professor
        const professorResult = await database.runAsync(
          `INSERT INTO professors (name, average_rating, grade_average, num_ratings, recommendation) 
           VALUES (?, ?, ?, ?, ?)`,
          [
            professor.name,
            professor.average_rating,
            professor.grade_average,
            professor.num_ratings,
            professor.recommendation,
          ]
        );

        const professorId = professorResult.lastInsertRowId;

        // Insert reviews for this professor
        for (const review of professor.comments) {
          await database.runAsync(
            `INSERT INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              professorId,
              review.course,
              review.semester,
              review.text,
              review.rating,
              review.grade,
              review.pros,
              review.cons,
              review.difficulty,
            ]
          );
        }
      }
      
      console.log(`✅ Sample data loaded: ${sampleData.professors.length} professors with reviews`);
    } else {
      console.log(`Database already contains ${count} professors`);
    }
  } catch (error) {
    console.error('Error loading sample data:', error);
  }
};

export const closeDB = async (): Promise<void> => {
  if (db) {
    try {
      await db.closeAsync();
      db = null;
      console.log('Database closed successfully');
    } catch (error) {
      console.error('Error closing database:', error);
    }
  }
};

export const getDB = (): SQLite.SQLiteDatabase | null => db;
