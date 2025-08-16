# 🎓 Profesor Rating App

Una aplicación moderna para buscar profesores, ver sus calificaciones y leer reseñas de otros estudiantes.

## ✨ Características

- 🔍 **Búsqueda de profesores** - Encuentra profesores por nombre
- ⭐ **Calificaciones y reseñas** - Ve las calificaciones promedio y lee reseñas detalladas
- 📊 **Estadísticas** - Analiza distribuciones de calificaciones y dificultad
- 📱 **Interfaz moderna** - Diseño limpio y fácil de usar
- 💾 **Base de datos local** - Almacenamiento SQLite para acceso rápido

## 🚀 Instalación y Configuración

### Prerrequisitos

- Node.js (versión 18 o superior)
- npm o yarn
- React Native CLI
- Android Studio (para Android) o Xcode (para iOS)

### Instalación

1. **Instalar dependencias**
```bash
npm install
```

2. **Generar datos de muestra** (opcional)
```bash
npm run load-data
```

3. **Iniciar la aplicación**
```bash
npm start
```

4. **Ejecutar en simulador/dispositivo**
```bash
# Para Android
npm run android

# Para iOS
npm run ios

# Para web
npm run web
```

## 📱 Uso de la App

### Pantalla Principal (Buscar)
- **Buscar profesores**: Usa la barra de búsqueda para encontrar profesores por nombre
- **Ver tarjetas de profesores**: Cada tarjeta muestra:
  - Nombre del profesor
  - Calificación promedio del profesor (1-5 estrellas)
  - Nota promedio que obtienen los estudiantes (0-5, con colores)
  - Número de reseñas
  - Porcentaje de recomendación
  - Nivel de dificultad promedio

### Detalles del Profesor
- **Información completa**: Avatar, nombre, estadísticas detalladas
- **Distribución de notas**: Gráfico de barras con los rangos de notas obtenidas por estudiantes
- **Reseñas individuales**: Cada reseña incluye:
  - Curso y semestre
  - Calificación del profesor (1-5 estrellas)
  - Nota numérica obtenida por el estudiante (0-5, con colores)
  - Comentario del estudiante
  - Pros y contras (muestra "N/A" si no se proporcionaron)
  - Nivel de dificultad (muestra "N/A" si no se proporcionó)

### Pantalla de Estadísticas
- **Resumen general**: Total de profesores, reseñas y calificación promedio
- **Profesores destacados**: Mejor calificado y con más reseñas
- **Distribución de dificultad**: Análisis de la dificultad de los cursos
- **Consejos útiles**: Tips para tomar mejores decisiones

## 🗄️ Base de Datos

La app utiliza SQLite para almacenar:

### Tabla `professors`
- `id`: ID único del profesor
- `name`: Nombre completo
- `average_rating`: Calificación promedio del profesor (1-5)
- `grade_average`: Nota promedio que obtienen los estudiantes (0-5)
- `num_ratings`: Número total de reseñas
- `recommendation`: Porcentaje de recomendación

### Tabla `reviews`
- `id`: ID única de la reseña
- `professor_id`: Referencia al profesor
- `course`: Nombre del curso
- `semester`: Semestre académico
- `comment_text`: Comentario del estudiante
- `rating`: Calificación del profesor (1-5 estrellas)
- `grade`: Nota numérica obtenida por el estudiante (0-5)
- `pros`: Aspectos positivos (puede estar vacío)
- `cons`: Aspectos negativos (puede estar vacío)
- `difficulty`: Nivel de dificultad (1-5, 0 = no especificado)

## 📊 Datos de Muestra

La app viene con datos de muestra que incluyen 4 profesores:

1. **Dr. María González** - Matemáticas (Calificación: 4.5/5, Nota promedio estudiantes: 4.2/5)
2. **Prof. Carlos Ramírez** - Física (Calificación: 3.8/5, Nota promedio estudiantes: 3.5/5)
3. **Dra. Ana Morales** - Química (Calificación: 4.8/5, Nota promedio estudiantes: 4.6/5)
4. **Prof. Luis Torres** - Programación (Calificación: 2.9/5, Nota promedio estudiantes: 2.3/5)

Los datos se cargan automáticamente la primera vez que inicias la app.

### 🎨 Sistema de Colores para Notas

Las notas de estudiantes (0-5) se muestran con colores indicativos:
- 🔴 **Rojo**: Notas menores a 3.0 (rendimiento bajo)
- 🟠 **Naranja**: Notas de 3.0 a 3.9 (rendimiento medio)
- 🟢 **Verde**: Notas de 4.0 o superiores (buen rendimiento)

## 🛠️ Scripts Disponibles

- `npm start` - Inicia el servidor de desarrollo
- `npm run android` - Ejecuta en Android
- `npm run ios` - Ejecuta en iOS
- `npm run web` - Ejecuta en navegador web
- `npm run load-data` - Genera archivo SQL con datos de muestra
- `npm run lint` - Ejecuta el linter

## 🎨 Estructura del Proyecto

```
my-app/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx          # Pantalla principal (búsqueda)
│   │   └── explore.tsx        # Pantalla de estadísticas
│   └── professor-details.tsx  # Pantalla de detalles del profesor
├── components/
│   ├── ProfessorCard.tsx      # Tarjeta de profesor
│   ├── ReviewCard.tsx         # Tarjeta de reseña
│   └── StarRating.tsx         # Componente de estrellas
├── scripts/
│   └── load-data.js           # Script para generar datos SQL
├── index.ts                   # Configuración de base de datos
├── queries.ts                 # Consultas de base de datos
├── types.ts                   # Tipos TypeScript
├── schema.sql                 # Esquema de base de datos
└── sample-data.json           # Datos de muestra
```

## 🎯 Características Técnicas

- **React Native con Expo** - Framework multiplataforma
- **TypeScript** - Tipado estático
- **SQLite** - Base de datos local
- **React Navigation** - Navegación entre pantallas
- **Expo Vector Icons** - Iconos modernos
- **Componentes personalizados** - UI reutilizable

---

¡Disfruta explorando y calificando a tus profesores! 🎓✨
