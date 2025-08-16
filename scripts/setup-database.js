#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3');

async function setupDatabase() {
  try {
    console.log('🗄️  Configurando base de datos SQLite...');
    
    // Paths
    const dataPath = path.join(__dirname, '../sample-data.json');
    const schemaPath = path.join(__dirname, '../schema.sql');
    const dbPath = path.join(__dirname, '../assets/database.db');
    
    // Crear directorio assets si no existe
    const assetsDir = path.dirname(dbPath);
    if (!fs.existsSync(assetsDir)) {
      fs.mkdirSync(assetsDir, { recursive: true });
    }
    
    // Eliminar base de datos existente si existe
    if (fs.existsSync(dbPath)) {
      fs.unlinkSync(dbPath);
      console.log('🗑️  Base de datos anterior eliminada');
    }
    
    // Crear nueva base de datos
    const db = new sqlite3.Database(dbPath);
    
    // Leer y ejecutar schema
    const schema = fs.readFileSync(schemaPath, 'utf8');
    await new Promise((resolve, reject) => {
      db.exec(schema, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
    console.log('✅ Esquema de base de datos creado');
    
    // Leer datos JSON
    const rawData = fs.readFileSync(dataPath, 'utf8');
    const data = JSON.parse(rawData);
    console.log(`📊 Cargando ${data.professors.length} profesores...`);
    
    let totalReviews = 0;
    
    // Insertar datos
    for (let i = 0; i < data.professors.length; i++) {
      const professor = data.professors[i];
      const professorId = i + 1;
      
      // Insertar profesor
      await new Promise((resolve, reject) => {
        const stmt = db.prepare(`
          INSERT INTO professors (id, name, average_rating, grade_average, num_ratings, recommendation) 
          VALUES (?, ?, ?, ?, ?, ?)
        `);
        
        stmt.run([
          professorId,
          professor.name,
          professor.average_rating,
          professor.grade_average,
          professor.num_ratings,
          professor.recommendation
        ], (err) => {
          if (err) reject(err);
          else resolve();
        });
        
        stmt.finalize();
      });
      
      // Insertar reviews del profesor
      for (const review of professor.comments) {
        await new Promise((resolve, reject) => {
          const stmt = db.prepare(`
            INSERT INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          
          stmt.run([
            professorId,
            review.course,
            review.semester,
            review.text,
            review.rating,
            review.grade,
            review.pros,
            review.cons,
            review.difficulty || 'No difficulty'
          ], (err) => {
            if (err) reject(err);
            else resolve();
          });
          
          stmt.finalize();
        });
        
        totalReviews++;
      }
      
      // Mostrar progreso cada 100 profesores
      if ((i + 1) % 100 === 0) {
        console.log(`📈 Procesados ${i + 1}/${data.professors.length} profesores...`);
      }
    }
    
    // Cerrar base de datos
    await new Promise((resolve) => {
      db.close(resolve);
    });
    
    console.log('🎉 ¡Base de datos configurada exitosamente!');
    console.log(`📊 Total profesores: ${data.professors.length}`);
    console.log(`💬 Total reviews: ${totalReviews}`);
    console.log(`📁 Base de datos guardada en: ${dbPath}`);
    
    // Crear copia para la app móvil si es posible
    try {
      const appDbDir = path.join(__dirname, '../app-db');
      if (!fs.existsSync(appDbDir)) {
        fs.mkdirSync(appDbDir, { recursive: true });
      }
      
      const appDbPath = path.join(appDbDir, 'database.db');
      fs.copyFileSync(dbPath, appDbPath);
      console.log(`📱 Copia para la app guardada en: ${appDbPath}`);
    } catch (copyError) {
      console.log('ℹ️  No se pudo crear copia para la app (esto es normal)');
    }
    
  } catch (error) {
    console.error('❌ Error configurando la base de datos:', error);
    process.exit(1);
  }
}

setupDatabase();
