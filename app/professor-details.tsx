import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
    Dimensions,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { ReviewCard } from '../components/ReviewCard';
import { StarRating } from '../components/StarRating';
import { Professor } from '../types';

const { width } = Dimensions.get('window');

export default function ProfessorDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const professor: Professor = JSON.parse(params.professorData as string);
  const rating = parseFloat(professor.average_rating) || 0;
  const gradeAverage = parseFloat(professor.grade_average) || 0;
  const recommendation = parseFloat(professor.recommendation.replace('%', '')) || 0;

  const getGradeColor = (grade: number) => {
    if (grade < 3) return '#F44336'; // Rojo
    if (grade < 4) return '#FF9800'; // Naranja
    return '#4CAF50'; // Verde
  };

  const getOverallDifficulty = () => {
    if (professor.comments.length === 0) return { text: 'N/A', color: '#999' };
    
    // Filter out reviews where difficulty is 0 (not provided)
    const validDifficulties = professor.comments
      .map(review => parseFloat(review.difficulty))
      .filter(difficulty => difficulty > 0);
    
    if (validDifficulties.length === 0) return { text: 'N/A', color: '#999' };
    
    const avgDifficulty = validDifficulties.reduce((sum, difficulty) => 
      sum + difficulty, 0) / validDifficulties.length;
    
    if (avgDifficulty <= 2) return { text: 'Fácil', color: '#4CAF50' };
    if (avgDifficulty <= 3.5) return { text: 'Moderado', color: '#FF9800' };
    return { text: 'Difícil', color: '#F44336' };
  };

  const difficulty = getOverallDifficulty();

  const getGradeDistribution = () => {
    const grades = professor.comments.map(review => parseFloat(review.grade));
    const distribution: { [key: string]: number } = {};
    
    grades.forEach(grade => {
      let range;
      if (grade >= 4.5) range = '4.5-5.0';
      else if (grade >= 4) range = '4.0-4.5';
      else if (grade >= 3.5) range = '3.5-4.0';
      else if (grade >= 3) range = '3.0-3.5';
      else if (grade >= 2) range = '2.0-3.0';
      else range = '0-2.0';
      
      distribution[range] = (distribution[range] || 0) + 1;
    });

    return Object.entries(distribution).map(([range, count]) => ({
      grade: range,
      count,
      percentage: (count / grades.length) * 100
    }));
  };

  const renderStatCard = (icon: string, label: string, value: string, color?: string) => (
    <View style={styles.statCard}>
      <Ionicons name={icon as any} size={24} color={color || '#007AFF'} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalles del Profesor</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Professor Info Card */}
        <View style={styles.professorCard}>
          <View style={styles.professorHeader}>
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarText}>
                {professor.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </Text>
            </View>
            <View style={styles.professorInfo}>
              <Text style={styles.professorName}>{professor.name}</Text>
              <View style={styles.ratingContainer}>
                <StarRating rating={rating} size={20} />
                <Text style={styles.ratingText}>{professor.average_rating}/5</Text>
                <Text style={styles.reviewCount}>({professor.num_ratings} reseñas)</Text>
              </View>
            </View>
          </View>

          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            {renderStatCard('school', 'Nota Promedio Estudiantes', `${professor.grade_average}`, getGradeColor(gradeAverage))}
            {renderStatCard('thumbs-up', 'Recomendación', professor.recommendation, '#FF9800')}
            {renderStatCard('bar-chart', 'Dificultad', difficulty.text, difficulty.color)}
            {renderStatCard('people', 'Total Reseñas', professor.num_ratings, '#9C27B0')}
          </View>
        </View>

        {/* Grade Distribution */}
        {professor.comments.length > 0 && (
          <View style={styles.distributionCard}>
            <Text style={styles.sectionTitle}>Distribución de Calificaciones</Text>
            <View style={styles.gradeDistribution}>
              {getGradeDistribution().map((item, index) => (
                <View key={index} style={styles.gradeItem}>
                  <Text style={styles.gradeLetter}>{item.grade}</Text>
                  <View style={styles.gradeBar}>
                    <View 
                      style={[
                        styles.gradeBarFill, 
                        { 
                          width: `${item.percentage}%`,
                          backgroundColor: item.grade === 'A' ? '#4CAF50' : 
                                         item.grade === 'B' ? '#8BC34A' :
                                         item.grade === 'C' ? '#FF9800' :
                                         item.grade === 'D' ? '#FF5722' : '#F44336'
                        }
                      ]} 
                    />
                  </View>
                  <Text style={styles.gradeCount}>{item.count}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Reviews Section */}
        <View style={styles.reviewsSection}>
          <Text style={styles.sectionTitle}>
            Reseñas ({professor.comments.length})
          </Text>
          {professor.comments.length > 0 ? (
            professor.comments.map((review, index) => (
              <ReviewCard key={index} review={review} />
            ))
          ) : (
            <View style={styles.noReviewsContainer}>
              <Ionicons name="chatbubble-outline" size={48} color="#ccc" />
              <Text style={styles.noReviewsText}>No hay reseñas disponibles</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  professorCard: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  professorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  professorInfo: {
    flex: 1,
  },
  professorName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  reviewCount: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 72) / 2,
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  distributionCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  gradeDistribution: {
    gap: 12,
  },
  gradeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  gradeLetter: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    width: 20,
  },
  gradeBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    overflow: 'hidden',
  },
  gradeBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  gradeCount: {
    fontSize: 14,
    color: '#666',
    width: 20,
    textAlign: 'right',
  },
  reviewsSection: {
    marginBottom: 20,
  },
  noReviewsContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    marginHorizontal: 16,
  },
  noReviewsText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
});
