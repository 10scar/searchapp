import * as FileSystem from 'expo-file-system';
import * as SQLite from 'expo-sqlite';

export interface Professor {
  id: number;
  name: string;
  average_rating: string;
  grade_average: string;
  num_ratings: string;
  recommendation: string;
}

export interface Review {
  id: number;
  professor_id: number;
  course: string;
  semester: string;
  comment_text: string;
  rating: string;
  grade: string;
  pros: string;
  cons: string;
  difficulty: string;
}

class DatabaseManager {
  private db: SQLite.SQLiteDatabase | null = null;
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      const dbName = 'professors.db';
      
      // Crear directorio SQLite si no existe
      const sqliteDir = `${FileSystem.documentDirectory}SQLite`;
      const dirInfo = await FileSystem.getInfoAsync(sqliteDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(sqliteDir, { intermediates: true });
      }

      const dbPath = `${FileSystem.documentDirectory}SQLite/${dbName}`;
      const dbExists = await FileSystem.getInfoAsync(dbPath);
      
      if (!dbExists.exists) {
        console.log('📦 Primera vez - creando base de datos...');
        await this.createDatabaseFromScratch(dbName);
      } else {
        // Abrir la base de datos existente
        this.db = await SQLite.openDatabaseAsync(dbName);
      }

      this.initialized = true;
      
      // Verificar que tiene datos
      const stats = await this.getReviewStats();
      console.log(`🚀 Base de datos lista: ${stats.totalProfessors} profesores, ${stats.totalReviews} reseñas`);
      
    } catch (error) {
      console.error('❌ Error inicializando la base de datos:', error);
      throw error;
    }
  }

  private async createDatabaseFromScratch(dbName: string): Promise<void> {
    // Crear nueva base de datos
    this.db = await SQLite.openDatabaseAsync(dbName);
    
    // Crear tablas
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS professors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        average_rating TEXT,
        grade_average TEXT,
        num_ratings TEXT NOT NULL,
        recommendation TEXT
      );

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

      CREATE INDEX IF NOT EXISTS idx_professor_name ON professors(name);
      CREATE INDEX IF NOT EXISTS idx_review_professor ON reviews(professor_id);
    `);

    console.log('📋 Tablas creadas. Cargando datos...');
    
    // Intentar cargar datos desde el archivo JSON
    try {
      await this.loadDataFromAssets();
    } catch (error) {
      console.warn('⚠️ No se pudieron cargar datos completos, usando datos de muestra');
      await this.loadSampleData();
    }
  }

  private async loadDataFromAssets(): Promise<void> {
    if (!this.db) return;

    // Leer el archivo JSON desde assets
    const jsonUri = `${FileSystem.bundleDirectory}sample-data.json`;
    const jsonExists = await FileSystem.getInfoAsync(jsonUri);
    
    if (!jsonExists.exists) {
      throw new Error('sample-data.json no encontrado');
    }

    const jsonContent = await FileSystem.readAsStringAsync(jsonUri);
    const data = JSON.parse(jsonContent);

    console.log(`📊 Cargando ${data.professors.length} profesores...`);

    // Insertar todos los profesores
    for (let i = 0; i < data.professors.length; i++) {
      const professor = data.professors[i];
      const professorId = i + 1;

      // Insertar profesor
      await this.db.runAsync(
        `INSERT INTO professors (id, name, average_rating, grade_average, num_ratings, recommendation) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [professorId, professor.name, professor.average_rating, professor.grade_average, professor.num_ratings, professor.recommendation]
      );

      // Insertar comentarios
      for (const comment of professor.comments) {
        await this.db.runAsync(
          `INSERT INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [professorId, comment.course, comment.semester, comment.text, comment.rating, comment.grade, comment.pros, comment.cons, comment.difficulty || 'No difficulty']
        );
      }

      if ((i + 1) % 100 === 0) {
        console.log(`📈 Procesados ${i + 1}/${data.professors.length} profesores...`);
      }
    }

    console.log('✅ Datos completos cargados desde assets');
  }

  private async loadSampleData(): Promise<void> {
    if (!this.db) return;

    // Datos de muestra básicos
    const sampleProfessors = [
      {
        name: "Ana García López",
        average_rating: "4.2",
        grade_average: "4.0",
        num_ratings: "15",
        recommendation: "85%"
      },
      {
        name: "Carlos Rodríguez Martínez",
        average_rating: "3.8",
        grade_average: "3.9",
        num_ratings: "22",
        recommendation: "75%"
      }
    ];

    for (let i = 0; i < sampleProfessors.length; i++) {
      const professor = sampleProfessors[i];
      const professorId = i + 1;

      await this.db.runAsync(
        `INSERT INTO professors (id, name, average_rating, grade_average, num_ratings, recommendation) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [professorId, professor.name, professor.average_rating, professor.grade_average, professor.num_ratings, professor.recommendation]
      );

      await this.db.runAsync(
        `INSERT INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [professorId, 'Curso de Muestra', '2024-1', 'Comentario de muestra para este profesor', professor.average_rating, professor.grade_average, 'Explica bien', 'A veces va rápido', 'Moderado']
      );
    }

    console.log('✅ Datos de muestra cargados');
  }

  private ensureInitialized(): void {
    if (!this.initialized || !this.db) {
      throw new Error('La base de datos no ha sido inicializada. Llama a initialize() primero.');
    }
  }

  async searchProfessors(query: string): Promise<Professor[]> {
    this.ensureInitialized();
    
    const searchQuery = `%${query.toLowerCase()}%`;
    
    const result = await this.db!.getAllAsync(
      `SELECT * FROM professors 
       WHERE LOWER(name) LIKE ? 
       ORDER BY name`,
      [searchQuery]
    );
    
    return result as Professor[];
  }

  async getAllProfessors(): Promise<Professor[]> {
    this.ensureInitialized();
    
    const result = await this.db!.getAllAsync(
      'SELECT * FROM professors ORDER BY name LIMIT 100'
    );
    
    return result as Professor[];
  }

  async getProfessorById(id: number): Promise<Professor | null> {
    this.ensureInitialized();
    
    const result = await this.db!.getFirstAsync(
      'SELECT * FROM professors WHERE id = ?',
      [id]
    );
    
    return result as Professor | null;
  }

  async getReviewsForProfessor(professorId: number): Promise<Review[]> {
    this.ensureInitialized();
    
    const result = await this.db!.getAllAsync(
      'SELECT * FROM reviews WHERE professor_id = ? ORDER BY semester DESC',
      [professorId]
    );
    
    return result as Review[];
  }

  async getReviewStats(): Promise<{ totalProfessors: number; totalReviews: number }> {
    this.ensureInitialized();
    
    try {
      const professorCount = await this.db!.getFirstAsync(
        'SELECT COUNT(*) as count FROM professors'
      ) as { count: number };
      
      const reviewCount = await this.db!.getFirstAsync(
        'SELECT COUNT(*) as count FROM reviews'
      ) as { count: number };
      
      return {
        totalProfessors: professorCount.count,
        totalReviews: reviewCount.count
      };
    } catch (error) {
      return { totalProfessors: 0, totalReviews: 0 };
    }
  }

  async searchByUniversity(query: string): Promise<Professor[]> {
    this.ensureInitialized();
    
    const searchQuery = `%${query.toLowerCase()}%`;
    
    const result = await this.db!.getAllAsync(
      `SELECT DISTINCT p.* FROM professors p
       LEFT JOIN reviews r ON p.id = r.professor_id
       WHERE LOWER(p.name) LIKE ? OR LOWER(r.course) LIKE ?
       ORDER BY p.name`,
      [searchQuery, searchQuery]
    );
    
    return result as Professor[];
  }
}

// Singleton instance
export const database = new DatabaseManager();
