import { Asset } from 'expo-asset';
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
        console.log('📦 Copiando base de datos desde assets...');
        
        // Intentar copiar la base de datos pre-generada desde assets
        const assetDbPath = Asset.fromModule(require('./assets/database.db')).uri;
        
        // Descargar el asset
        const asset = Asset.fromModule(require('./assets/database.db'));
        await asset.downloadAsync();
        
        if (asset.localUri) {
          await FileSystem.copyAsync({
            from: asset.localUri,
            to: dbPath,
          });
          console.log('✅ Base de datos copiada desde assets');
        } else {
          throw new Error('No se pudo cargar la base de datos desde assets');
        }
      }

      // Abrir la base de datos
      this.db = await SQLite.openDatabaseAsync(dbName);
      this.initialized = true;
      
      // Verificar que tiene datos
      const stats = await this.getReviewStats();
      console.log(`🚀 Base de datos cargada: ${stats.totalProfessors} profesores, ${stats.totalReviews} reseñas`);
      
    } catch (error) {
      console.error('❌ Error inicializando la base de datos:', error);
      console.log('💡 Creando base de datos vacía como respaldo...');
      
      // Como respaldo, crear una base de datos vacía
      this.db = await SQLite.openDatabaseAsync('professors.db');
      await this.createEmptyDatabase();
      this.initialized = true;
    }
  }

  private ensureInitialized(): void {
    if (!this.initialized || !this.db) {
      throw new Error('La base de datos no ha sido inicializada. Llama a initialize() primero.');
    }
  }

  private async createEmptyDatabase(): Promise<void> {
    if (!this.db) return;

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

    // Insertar algunos datos de muestra básicos
    await this.db.runAsync(
      `INSERT OR IGNORE INTO professors (id, name, average_rating, grade_average, num_ratings, recommendation) 
       VALUES (1, 'Profesor de Muestra', '4.0', '4.0', '1', '100%')`
    );
    
    await this.db.runAsync(
      `INSERT OR IGNORE INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) 
       VALUES (1, 'Curso de Muestra', '2024-1', 'Este es un profesor de muestra', '4.0', '4.0', 'Buen profesor', 'Ninguna', 'Fácil')`
    );
    
    console.log('✅ Base de datos vacía creada con datos de muestra');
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
