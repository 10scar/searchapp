# 🔍 SearchApp - Buscador de Profesores

Una aplicación móvil desarrollada con Expo/React Native para buscar y revisar profesores universitarios.

## ✨ Características

- 📊 **Base de datos SQLite local**: Todos los datos se cargan localmente para búsquedas rápidas
- 🔍 **Búsqueda instantánea**: Busca profesores por nombre en tiempo real
- ⭐ **Sistema de calificaciones**: Ve ratings, promedios de notas y recomendaciones
- 💬 **Reseñas detalladas**: Lee comentarios, pros, contras y dificultad de cada profesor
- 📱 **Interfaz moderna**: Diseño limpio y fácil de usar

## 🚀 Configuración rápida

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar la base de datos
```bash
npm run setup-db
```

Este comando:
- ✅ Crea una base de datos SQLite local (`assets/database.db`)
- ✅ Carga automáticamente todos los datos del archivo `sample-data.json`
- ✅ Configura las tablas `professors` y `reviews`
- ✅ Optimiza la base de datos para consultas rápidas

### 3. Ejecutar la aplicación
```bash
npm start
```

## 📊 Estadísticas de la base de datos

Después de ejecutar `npm run setup-db`, tendrás:
- **1,038 profesores** cargados
- **9,551 reseñas** disponibles
- Base de datos de ~3MB para consultas offline

## 🗄️ Estructura de la base de datos

### Tabla `professors`
```sql
CREATE TABLE professors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    average_rating TEXT,
    grade_average TEXT,
    num_ratings TEXT NOT NULL,
    recommendation TEXT
);
```

### Tabla `reviews`
```sql
CREATE TABLE reviews (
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
```

## 📱 Scripts disponibles

| Comando | Descripción |
|---------|-------------|
| `npm start` | Inicia el servidor de desarrollo |
| `npm run setup-db` | Configura la base de datos SQLite local |
| `npm run load-data` | Genera el archivo SQL desde el JSON |
| `npm run android` | Ejecuta en Android |
| `npm run ios` | Ejecuta en iOS |
| `npm run web` | Ejecuta en navegador |

## 🔧 Arquitectura

### Componentes principales

- **`database.ts`**: Manejo de la base de datos SQLite
- **`app/(tabs)/index.tsx`**: Pantalla principal de búsqueda
- **`app/professor-details.tsx`**: Detalles del profesor
- **`components/ProfessorCard.tsx`**: Tarjeta de profesor
- **`components/ReviewCard.tsx`**: Tarjeta de reseña

### Flujo de datos

1. **Inicialización**: La app inicializa la base de datos SQLite
2. **Carga**: Se cargan los primeros 100 profesores para mejor performance
3. **Búsqueda**: Las búsquedas se ejecutan contra la base de datos local
4. **Detalles**: Los comentarios se cargan dinámicamente por profesor

## 🎯 Ventajas del nuevo sistema

### ✅ Antes vs Después

| Antes | Después |
|-------|---------|
| ❌ Datos en memoria JSON | ✅ Base de datos SQLite optimizada |
| ❌ Búsquedas lentas en arrays | ✅ Consultas SQL indexadas |
| ❌ Toda la data cargada siempre | ✅ Carga bajo demanda |
| ❌ ~100MB en memoria | ✅ ~3MB en disco |

### 🚀 Beneficios

- **Performance**: Búsquedas instantáneas con índices SQL
- **Memoria**: Solo carga datos necesarios 
- **Escalabilidad**: Fácil agregar más profesores
- **Offline**: Funciona sin conexión a internet
- **Persistencia**: Los datos se mantienen entre sesiones

## 📦 Dependencias principales

- **expo-sqlite**: Base de datos SQLite nativa
- **expo-file-system**: Manejo de archivos
- **expo-asset**: Carga de assets empaquetados
- **sqlite3**: Para scripts de Node.js

## 🔄 Actualizar datos

Para actualizar los datos de profesores:

1. Modifica el archivo `sample-data.json`
2. Ejecuta `npm run setup-db` para regenerar la base de datos
3. La app automáticamente usará los nuevos datos

## 🐛 Troubleshooting

### Base de datos no se carga
```bash
# Limpiar y regenerar
rm -rf assets/database.db
npm run setup-db
```

### Error de permisos en Android
- Asegúrate de que la app tenga permisos de almacenamiento
- Reinstala la app si es necesario

### Performance lenta
- La primera carga puede ser lenta mientras se copia la base de datos
- Las búsquedas posteriores serán instantáneas
