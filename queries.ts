import { getDB } from './index';
import { Professor, Review } from './types';

export const searchProfessors = async (query: string): Promise<Professor[]> => {
  const db = getDB();
  if (!db) throw new Error('Database not initialized');

  try {
    const searchQuery = `%${query}%`;
    const professorResults = await db.getAllAsync(
      `SELECT * FROM professors 
       WHERE name LIKE ? 
       ORDER BY name ASC`,
      [searchQuery]
    ) as any[];

    const professors: Professor[] = [];
    
    for (const professorRow of professorResults) {
      // Get reviews for this professor
      const reviewResults = await db.getAllAsync(
        `SELECT * FROM reviews WHERE professor_id = ?`,
        [professorRow.id]
      ) as any[];
      
      const comments: Review[] = reviewResults.map(reviewRow => ({
        course: reviewRow.course,
        semester: reviewRow.semester,
        text: reviewRow.comment_text,
        rating: reviewRow.rating,
        grade: reviewRow.grade,
        pros: reviewRow.pros,
        cons: reviewRow.cons,
        difficulty: reviewRow.difficulty,
      }));
      
      professors.push({
        id: professorRow.id,
        name: professorRow.name,
        average_rating: professorRow.average_rating,
                grade_average: professorRow.grade_average,
        num_ratings: professorRow.num_ratings,
        recommendation: professorRow.recommendation,
        comments,
      });
    }
    
    return professors;
  } catch (error) {
    console.error('Error searching professors:', error);
    throw error;
  }
};

export const getAllProfessors = async (): Promise<Professor[]> => {
  const db = getDB();
  if (!db) throw new Error('Database not initialized');

  try {
    const professorResults = await db.getAllAsync(
      `SELECT * FROM professors ORDER BY name ASC`
    ) as any[];

    const professors: Professor[] = [];
    
    for (const professorRow of professorResults) {
      // Get reviews for this professor
      const reviewResults = await db.getAllAsync(
        `SELECT * FROM reviews WHERE professor_id = ?`,
        [professorRow.id]
      ) as any[];
      
      const comments: Review[] = reviewResults.map(reviewRow => ({
        course: reviewRow.course,
        semester: reviewRow.semester,
        text: reviewRow.comment_text,
        rating: reviewRow.rating,
        grade: reviewRow.grade,
        pros: reviewRow.pros,
        cons: reviewRow.cons,
        difficulty: reviewRow.difficulty,
      }));
      
      professors.push({
        id: professorRow.id,
        name: professorRow.name,
        average_rating: professorRow.average_rating,
        grade_average: professorRow.grade_average,
        num_ratings: professorRow.num_ratings,
        recommendation: professorRow.recommendation,
        comments,
      });
    }
    
    return professors;
  } catch (error) {
    console.error('Error getting all professors:', error);
    throw error;
  }
};

export const insertProfessorWithReviews = async (professor: Professor): Promise<void> => {
  const db = getDB();
  if (!db) throw new Error('Database not initialized');

  try {
    // Insert professor
    const result = await db.runAsync(
      `INSERT INTO professors (name, average_rating, grade_average, num_ratings, recommendation) 
       VALUES (?, ?, ?, ?, ?)`,
      [
        professor.name,
        professor.average_rating || '--',
        professor.grade_average || '--',
        professor.num_ratings,
        professor.recommendation || '--',
      ]
    );

    const professorId = result.lastInsertRowId;

    // Insert reviews
    for (const review of professor.comments) {
      await db.runAsync(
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
  } catch (error) {
    console.error('Error inserting professor with reviews:', error);
    throw error;
  }
};

export const clearAllData = async (): Promise<void> => {
  const db = getDB();
  if (!db) throw new Error('Database not initialized');

  try {
    await db.execAsync('DELETE FROM reviews');
    await db.execAsync('DELETE FROM professors');
    console.log('All data cleared successfully');
  } catch (error) {
    console.error('Error clearing data:', error);
    throw error;
  }
};
