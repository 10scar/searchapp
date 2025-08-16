#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

console.log('🔄 Configurando sistema completo de base de datos...\n');

async function setupComplete() {
  try {
    // 1. Verificar si existe el archivo de datos
    const dataPath = path.join(__dirname, '../sample-data.json');
    if (!fs.existsSync(dataPath)) {
      console.log('❌ No se encontró sample-data.json');
      console.log('💡 Asegúrate de que el archivo sample-data.json esté en la raíz del proyecto');
      process.exit(1);
    }

    console.log('✅ Archivo sample-data.json encontrado');
    
    // 2. Ejecutar setup de base de datos
    console.log('📦 Ejecutando setup de base de datos...');
    await new Promise((resolve, reject) => {
      exec('npm run setup-db', (error, stdout, stderr) => {
        if (error) {
          console.error('❌ Error ejecutando setup-db:', error);
          reject(error);
          return;
        }
        console.log(stdout);
        if (stderr) console.warn(stderr);
        resolve();
      });
    });

    // 3. Verificar que la base de datos se creó
    const dbPath = path.join(__dirname, '../assets/database.db');
    if (!fs.existsSync(dbPath)) {
      console.log('❌ La base de datos no se creó correctamente');
      process.exit(1);
    }

    const stats = fs.statSync(dbPath);
    const fileSizeInMB = (stats.size / (1024 * 1024)).toFixed(2);
    
    console.log('\n🎉 ¡Sistema configurado exitosamente!');
    console.log('═══════════════════════════════════════');
    console.log(`📊 Base de datos: ${fileSizeInMB}MB`);
    console.log(`📁 Ubicación: ${dbPath}`);
    console.log('\n🚀 Próximos pasos:');
    console.log('1. npm start  - Para ejecutar la aplicación');
    console.log('2. Escanea el QR con Expo Go');
    console.log('3. ¡Busca profesores!');
    
    console.log('\n💡 Características del sistema:');
    console.log('• ⚡ Búsquedas instantáneas');
    console.log('• 📱 Funciona offline');
    console.log('• 💾 Datos persistentes');
    console.log('• 🔍 Búsqueda por nombre');
    
    console.log('\n📖 Documentación:');
    console.log('• README.md - Guía completa');
    console.log('• GUIA-BASE-DATOS.md - Guía técnica');

  } catch (error) {
    console.error('❌ Error en la configuración:', error);
    process.exit(1);
  }
}

setupComplete();
