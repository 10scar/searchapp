import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Professor } from '../types';
import { StarRating } from './StarRating';

interface ProfessorCardProps {
  professor: Professor;
  onPress: () => void;
}

const { width } = Dimensions.get('window');

const ProfessorCardComponent: React.FC<ProfessorCardProps> = ({ professor, onPress }) => {
  const rating = parseFloat(professor.average_rating) || 0;
  const gradeAverage = parseFloat(professor.grade_average) || 0;
  const recommendation = parseFloat(professor.recommendation.replace('%', '')) || 0;

  const getGradeColor = (grade: number) => {
    if (grade < 3) return '#F44336'; // Rojo
    if (grade < 4) return '#FF9800'; // Naranja
    return '#4CAF50'; // Verde
  };

  const getDifficultyColor = (reviews: any[]) => {
    if (reviews.length === 0) return '#999';
    const validDifficulties = reviews
      .map(review => parseFloat(review.difficulty))
      .filter(difficulty => difficulty > 0);
    
    if (validDifficulties.length === 0) return '#999';
    
    const avgDifficulty = validDifficulties.reduce((sum, difficulty) => sum + difficulty, 0) / validDifficulties.length;
    if (avgDifficulty <= 2) return '#4CAF50';
    if (avgDifficulty <= 3.5) return '#FF9800';
    return '#F44336';
  };

  const getDifficultyText = (reviews: any[]) => {
    if (reviews.length === 0) return 'N/A';
    const validDifficulties = reviews
      .map(review => parseFloat(review.difficulty))
      .filter(difficulty => difficulty > 0);
    
    if (validDifficulties.length === 0) return 'N/A';
    
    const avgDifficulty = validDifficulties.reduce((sum, difficulty) => sum + difficulty, 0) / validDifficulties.length;
    if (avgDifficulty <= 2) return 'Fácil';
    if (avgDifficulty <= 3.5) return 'Moderado';
    return 'Difícil';
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <Text style={styles.name} numberOfLines={2}>{professor.name}</Text>
        <View style={styles.ratingContainer}>
          <StarRating rating={rating} size={18} />
          <Text style={styles.ratingText}>{professor.average_rating}</Text>
        </View>
      </View>
      
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Ionicons name="school" size={16} color="#666" />
          <Text style={styles.statLabel}>Nota Promedio</Text>
          <Text style={[styles.statValue, { color: getGradeColor(gradeAverage) }]}>
            {professor.grade_average}
          </Text>
        </View>
        
        <View style={styles.statItem}>
          <Ionicons name="people" size={16} color="#666" />
          <Text style={styles.statLabel}>Reseñas</Text>
          <Text style={styles.statValue}>{professor.num_ratings}</Text>
        </View>
        
        <View style={styles.statItem}>
          <Ionicons name="thumbs-up" size={16} color="#666" />
          <Text style={styles.statLabel}>Recomendación</Text>
          <Text style={styles.statValue}>{professor.recommendation}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.difficultyContainer}>
          <Text style={styles.difficultyLabel}>Dificultad: </Text>
          <Text style={[styles.difficultyValue, { color: getDifficultyColor(professor.comments) }]}>
            {getDifficultyText(professor.comments)}
          </Text>
        </View>
        
        <View style={[styles.recommendationBadge, { 
          backgroundColor: recommendation >= 80 ? '#4CAF50' : recommendation >= 60 ? '#FF9800' : '#F44336' 
        }]}>
          <Text style={styles.recommendationText}>{professor.recommendation}</Text>
        </View>
      </View>
    </TouchableOpacity>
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
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 12,
  },
  ratingContainer: {
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  difficultyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  difficultyLabel: {
    fontSize: 12,
    color: '#666',
  },
  difficultyValue: {
    fontSize: 12,
    fontWeight: '600',
  },
  recommendationBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  recommendationText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
});

// Optimizar el componente con React.memo para mejor performance
export const ProfessorCard = React.memo(ProfessorCardComponent, (prevProps, nextProps) => {
  // Solo re-renderizar si el ID del profesor cambió
  return prevProps.professor.id === nextProps.professor.id;
});
