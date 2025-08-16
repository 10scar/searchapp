#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

async function generateSQLInserts() {
  try {
    // Read the JSON file
    const dataPath = path.join(__dirname, '../sample-data.json');
    const rawData = fs.readFileSync(dataPath, 'utf8');
    const data = JSON.parse(rawData);

    let sql = `-- SQL Script to load sample data
-- Run this in your SQLite database

-- Clear existing data
DELETE FROM reviews;
DELETE FROM professors;

-- Insert professors and reviews
`;

    let professorId = 1;

    for (const professor of data.professors) {
      // Insert professor
      sql += `INSERT INTO professors (id, name, average_rating, grade_average, num_ratings, recommendation) VALUES (${professorId}, '${professor.name.replace(/'/g, "''")}', '${professor.average_rating}', '${professor.grade_average}', '${professor.num_ratings}', '${professor.recommendation}');\n`;

      // Insert reviews for this professor
      for (const review of professor.comments) {
        sql += `INSERT INTO reviews (professor_id, course, semester, comment_text, rating, grade, pros, cons, difficulty) VALUES (${professorId}, '${review.course.replace(/'/g, "''")}', '${review.semester}', '${review.text.replace(/'/g, "''")}', '${review.rating}', '${review.grade}', '${review.pros.replace(/'/g, "''")}', '${review.cons.replace(/'/g, "''")}', '${review.difficulty}');\n`;
      }
      
      professorId++;
    }

    // Write SQL file
    const sqlPath = path.join(__dirname, '../load-sample-data.sql');
    fs.writeFileSync(sqlPath, sql);
    
    console.log('✅ SQL script generated successfully!');
    console.log(`📄 File created: ${sqlPath}`);
    console.log(`📊 Generated ${data.professors.length} professors with their reviews`);
    console.log('');
    console.log('📱 To load the data in your app:');
    console.log('1. Start your React Native app');
    console.log('2. The database will be created automatically');
    console.log('3. You can also manually execute the SQL commands if needed');
    console.log('');
    console.log('🚀 Next steps:');
    console.log('- Run: npm start');
    console.log('- Open your app in a simulator/device');
    console.log('- The sample data will be available for testing');

  } catch (error) {
    console.error('❌ Error generating SQL:', error);
    process.exit(1);
  }
}

// Run the script
generateSQLInserts();
