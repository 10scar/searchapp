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
        console.log('📦 Copiando base de datos completa...');
        
        // Buscar la base de datos pre-generada en varios lugares posibles
        const possiblePaths = [
          `${FileSystem.documentDirectory}../assets/database.db`,
          `${FileSystem.bundleDirectory}assets/database.db`,
          `${FileSystem.documentDirectory}../../assets/database.db`
        ];
        
        let sourceDbPath = null;
        for (const path of possiblePaths) {
          try {
            const exists = await FileSystem.getInfoAsync(path);
            if (exists.exists) {
              sourceDbPath = path;
              break;
            }
          } catch (e) {
            // Continuar buscando
          }
        }
        
        if (sourceDbPath) {
          await FileSystem.copyAsync({
            from: sourceDbPath,
            to: dbPath,
          });
          console.log('✅ Base de datos completa copiada');
        } else {
          console.log('⚠️ Base de datos completa no encontrada, creando con datos básicos...');
          await this.createBasicDatabase(dbName);
        }
      }

      // Abrir la base de datos
      this.db = await SQLite.openDatabaseAsync(dbName);
      this.initialized = true;
      
      // Verificar estadísticas
      const stats = await this.getReviewStats();
      console.log(`🚀 Base de datos lista: ${stats.totalProfessors} profesores, ${stats.totalReviews} reseñas`);
      
    } catch (error) {
      console.error('❌ Error inicializando la base de datos:', error);
      console.log('💡 Creando base de datos básica como respaldo...');
      await this.createBasicDatabase('professors.db');
      this.initialized = true;
    }
  }

  private async createBasicDatabase(dbName: string): Promise<void> {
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

    // Insertar algunos datos básicos
    await this.db.runAsync(
      `INSERT OR IGNORE INTO professors (id, name, average_rating, grade_average, num_ratings, recommendation) 
       VALUES (1, 'Ana García López', '4.2', '4.0', '15', '85%')`
    );
    
    await this.db.runAsync(
      `INSERT OR IGNORE INTO professors (id, name, average_rating, grade_average, num_ratings, recommendation) 
       VALUES (2, 'Carlos Rodríguez Martínez', '3.8', '3.9', '22', '75%')`
    );
    
    await this.db.runAsync(
      `INSERT OR IGNORE INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) 
       VALUES (1, 'Matemáticas I', '2024-1', 'Muy buena profesora, explica claramente', '4.2', '4.0', 'Clara en explicaciones', 'A veces va rápido', 'Moderado')`
    );
    
    await this.db.runAsync(
      `INSERT OR IGNORE INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) 
       VALUES (2, 'Física General', '2024-1', 'Buen profesor pero exigente', '3.8', '3.9', 'Conoce mucho', 'Muy exigente', 'Difícil')`
    );
    
    console.log('✅ Base de datos básica creada con datos de muestra');
  }

  private ensureInitialized(): void {
    if (!this.initialized || !this.db) {
      throw new Error('La base de datos no ha sido inicializada. Llama a initialize() primero.');
    }
  }

  private async createEmptyDatabase(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    // Crear las tablas básicas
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
  }

  async searchProfessors(query: string): Promise<Professor[]> {
    this.ensureInitialized();
    
    // Solo buscar si la query tiene al menos 3 caracteres
    if (query.trim().length < 3) {
      return [];
    }
    
    const searchQuery = `%${query.toLowerCase()}%`;
    
    const result = await this.db!.getAllAsync(
      `SELECT * FROM professors 
       WHERE LOWER(name) LIKE ? 
       ORDER BY name
       LIMIT 10`,
      [searchQuery]
    );
    
    return result as Professor[];
  }

  async getAllProfessors(): Promise<Professor[]> {
    this.ensureInitialized();
    
    const result = await this.db!.getAllAsync(
      'SELECT * FROM professors ORDER BY name LIMIT 10'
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
  }

  async searchByUniversity(query: string): Promise<Professor[]> {
    this.ensureInitialized();
    
    const searchQuery = `%${query.toLowerCase()}%`;
    
    // Buscar por nombre de profesor o curso
    const result = await this.db!.getAllAsync(
      `SELECT DISTINCT p.* FROM professors p
       LEFT JOIN reviews r ON p.id = r.professor_id
       WHERE LOWER(p.name) LIKE ? OR LOWER(r.course) LIKE ?
       ORDER BY p.name LIMIT 10`,
      [searchQuery, searchQuery]
    );
    
    return result as Professor[];
  }
}

// Singleton instance
export const database = new DatabaseManager();
