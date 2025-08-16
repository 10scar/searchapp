import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AdBanner } from '../../components/AdBanner';
import { ProfessorCard } from '../../components/ProfessorCard';
import { database } from '../../database';
import { Professor } from '../../types';

export default function HomeScreen() {
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [stats, setStats] = useState({ totalProfessors: 0, totalReviews: 0 });
  const router = useRouter();

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Inicializar la base de datos
      await database.initialize();
      
      // Cargar estadísticas
      const dbStats = await database.getReviewStats();
      setStats(dbStats);
      
      // Cargar profesores iniciales (primeros 50 para no sobrecargar)
      await loadProfessors();
    } catch (error) {
      console.error('Error inicializando la app:', error);
      Alert.alert('Error', 'No se pudo inicializar la aplicación');
    } finally {
      setLoading(false);
    }
  };

  const loadProfessors = async () => {
    try {
      // Cargar los primeros 10 profesores (optimizado)
      const data = await database.getAllProfessors();
      
      // Convertir a formato esperado por ProfessorCard
      const professorsWithComments = await Promise.all(
        data.map(async (prof) => {
          const reviews = await database.getReviewsForProfessor(prof.id);
          return {
            ...prof,
            comments: reviews.map(review => ({
              course: review.course,
              semester: review.semester,
              text: review.comment_text,
              rating: review.rating,
              grade: review.grade,
              pros: review.pros,
              cons: review.cons,
              difficulty: review.difficulty
            }))
          };
        })
      );
      
      setProfessors(professorsWithComments);
    } catch (error) {
      console.error('Error cargando profesores:', error);
      Alert.alert('Error', 'No se pudieron cargar los profesores');
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    
    // Si está vacío, cargar profesores iniciales
    if (query.trim() === '') {
      await loadProfessors();
      return;
    }
    
    // Solo buscar si tiene al menos 3 caracteres
    if (query.trim().length < 3) {
      setProfessors([]); // Limpiar resultados si hay menos de 3 caracteres
      return;
    }

    setSearching(true);
    try {
      const results = await database.searchProfessors(query);
      
      // Convertir a formato esperado por ProfessorCard (solo los primeros 10)
      const professorsWithComments = await Promise.all(
        results.map(async (prof) => {
          const reviews = await database.getReviewsForProfessor(prof.id);
          return {
            ...prof,
            comments: reviews.map(review => ({
              course: review.course,
              semester: review.semester,
              text: review.comment_text,
              rating: review.rating,
              grade: review.grade,
              pros: review.pros,
              cons: review.cons,
              difficulty: review.difficulty
            }))
          };
        })
      );
      
      setProfessors(professorsWithComments);
    } catch (error) {
      console.error('Error searching professors:', error);
      Alert.alert('Error', 'Error en la búsqueda');
    } finally {
      setSearching(false);
    }
  };

  const handleProfessorPress = (professor: Professor) => {
    router.push({
      pathname: '/professor-details',
      params: { professorData: JSON.stringify(professor) }
    });
  };

  const renderProfessorCard = ({ item }: { item: Professor }) => (
    <ProfessorCard
      professor={item}
      onPress={() => handleProfessorPress(item)}
    />
  );

  const renderEmptyState = () => {
    // Si la búsqueda tiene menos de 3 caracteres
    if (searchQuery && searchQuery.trim().length > 0 && searchQuery.trim().length < 3) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="search-outline" size={64} color="#ccc" />
          <Text style={styles.emptyStateText}>
            Escribe al menos 3 caracteres
          </Text>
          <Text style={styles.emptyStateSubtext}>
            Para buscar profesores, necesitas escribir al menos 3 caracteres
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <Ionicons name="school-outline" size={64} color="#ccc" />
        <Text style={styles.emptyStateText}>
          {searchQuery ? 'No se encontraron profesores' : 'No hay profesores disponibles'}
        </Text>
        <Text style={styles.emptyStateSubtext}>
          {searchQuery ? 'Intenta con otro término de búsqueda' : 'Mostrando los primeros 10 profesores'}
        </Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Inicializando...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Buscar Profesores</Text>
        <Text style={styles.subtitle}>Encuentra y revisa a tus profesores</Text>
        <View style={styles.statsContainer}>
          <Text style={styles.statsText}>
            📊 {stats.totalProfessors} profesores • 💬 {stats.totalReviews} reseñas
          </Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nombre (min. 3 caracteres)..."
          value={searchQuery}
          onChangeText={handleSearch}
          autoCapitalize="words"
          autoCorrect={false}
        />
        {searching && <ActivityIndicator size="small" color="#007AFF" style={styles.searchLoader} />}
      </View>

      <FlatList
        data={professors}
        renderItem={renderProfessorCard}
        keyExtractor={(item) => item.id?.toString() || item.name}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={renderEmptyState}
      />
      
      {/* Banner publicitario - pequeño y no intrusivo */}
      <AdBanner style={styles.adBannerContainer} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  statsContainer: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  statsText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  searchLoader: {
    marginLeft: 8,
  },
  listContainer: {
    paddingBottom: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
  adBannerContainer: {
    backgroundColor: '#f8f9fa',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
});
