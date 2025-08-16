import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Review } from '../types';
import { StarRating } from './StarRating';

interface ReviewCardProps {
  review: Review;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ review }) => {
  const rating = parseFloat(review.rating) || 0;
  const difficulty = parseFloat(review.difficulty) || 0;

  const getDifficultyColor = (diff: number) => {
    if (diff === 0) return '#999';
    if (diff <= 2) return '#4CAF50';
    if (diff <= 3.5) return '#FF9800';
    return '#F44336';
  };

  const getDifficultyText = (diff: number) => {
    if (diff === 0) return 'N/A';
    if (diff <= 2) return 'Fácil';
    if (diff <= 3.5) return 'Moderado';
    return 'Difícil';
  };

  const getGradeColor = (grade: string) => {
    const numericGrade = parseFloat(grade);
    if (numericGrade < 3) return '#F44336'; // Rojo
    if (numericGrade < 4) return '#FF9800'; // Naranja
    return '#4CAF50'; // Verde
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.courseInfo}>
          <Text style={styles.course}>{review.course}</Text>
          <Text style={styles.semester}>{review.semester}</Text>
        </View>
        <View style={styles.gradeContainer}>
          <Text style={[styles.grade, { color: getGradeColor(review.grade) }]}>
            {review.grade}
          </Text>
        </View>
      </View>

      <View style={styles.ratingSection}>
        <View style={styles.ratingItem}>
          <Text style={styles.ratingLabel}>Calificación:</Text>
          <StarRating rating={rating} size={16} />
          <Text style={styles.ratingValue}>{review.rating}/5</Text>
        </View>
        <View style={styles.ratingItem}>
          <Text style={styles.ratingLabel}>Dificultad:</Text>
          <View style={styles.difficultyContainer}>
            <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(difficulty) }]}>
              <Text style={styles.difficultyText}>{getDifficultyText(difficulty)}</Text>
            </View>
            {difficulty > 0 && (
              <Text style={styles.difficultyNumber}>({review.difficulty}/5)</Text>
            )}
          </View>
        </View>
      </View>

      {review.text && (
        <View style={styles.commentSection}>
          <Text style={styles.sectionTitle}>Comentario:</Text>
          <Text style={styles.commentText}>{review.text}</Text>
        </View>
      )}

      <View style={styles.prosConsSection}>
        {review.pros && review.pros.trim() !== '' ? (
          <View style={styles.prosContainer}>
            <View style={styles.prosConsHeader}>
              <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
              <Text style={[styles.prosConsTitle, { color: '#4CAF50' }]}>Pros:</Text>
            </View>
            <Text style={styles.prosConsText}>{review.pros}</Text>
          </View>
        ) : (
          <View style={styles.prosContainer}>
            <View style={styles.prosConsHeader}>
              <Ionicons name="checkmark-circle" size={16} color="#999" />
              <Text style={[styles.prosConsTitle, { color: '#999' }]}>Pros:</Text>
            </View>
            <Text style={[styles.prosConsText, { color: '#999', fontStyle: 'italic' }]}>N/A</Text>
          </View>
        )}

        {review.cons && review.cons.trim() !== '' ? (
          <View style={styles.consContainer}>
            <View style={styles.prosConsHeader}>
              <Ionicons name="close-circle" size={16} color="#F44336" />
              <Text style={[styles.prosConsTitle, { color: '#F44336' }]}>Contras:</Text>
            </View>
            <Text style={styles.prosConsText}>{review.cons}</Text>
          </View>
        ) : (
          <View style={styles.consContainer}>
            <View style={styles.prosConsHeader}>
              <Ionicons name="close-circle" size={16} color="#999" />
              <Text style={[styles.prosConsTitle, { color: '#999' }]}>Contras:</Text>
            </View>
            <Text style={[styles.prosConsText, { color: '#999', fontStyle: 'italic' }]}>N/A</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  courseInfo: {
    flex: 1,
  },
  course: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  semester: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  gradeContainer: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  grade: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  ratingSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  ratingItem: {
    flex: 1,
    alignItems: 'center',
  },
  ratingLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  ratingValue: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  difficultyContainer: {
    alignItems: 'center',
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  difficultyText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  difficultyNumber: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  commentSection: {
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  commentText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  prosConsSection: {
    marginTop: 12,
  },
  prosContainer: {
    marginBottom: 8,
  },
  consContainer: {
    marginTop: 8,
  },
  prosConsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  prosConsTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  prosConsText: {
    fontSize: 12,
    color: '#555',
    lineHeight: 16,
    marginLeft: 20,
  },
});
