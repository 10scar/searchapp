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
import { ProfessorCard } from '../../components/ProfessorCard';
import { initDB } from '../../index';
import { getAllProfessors, searchProfessors } from '../../queries';
import { Professor } from '../../types';

export default function HomeScreen() {
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const router = useRouter();

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      await initDB();
      await loadProfessors();
    } catch (error) {
      console.error('Error initializing app:', error);
      Alert.alert('Error', 'No se pudo inicializar la aplicación');
    } finally {
      setLoading(false);
    }
  };

  const loadProfessors = async () => {
    try {
      const data = await getAllProfessors();
      setProfessors(data);
    } catch (error) {
      console.error('Error loading professors:', error);
      Alert.alert('Error', 'No se pudieron cargar los profesores');
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      await loadProfessors();
      return;
    }

    setSearching(true);
    try {
      const results = await searchProfessors(query);
      setProfessors(results);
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

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="school-outline" size={64} color="#ccc" />
      <Text style={styles.emptyStateText}>
        {searchQuery ? 'No se encontraron profesores' : 'No hay profesores disponibles'}
      </Text>
      <Text style={styles.emptyStateSubtext}>
        {searchQuery ? 'Intenta con otro término de búsqueda' : 'Ejecuta "npm run load-data" para cargar datos de ejemplo'}
      </Text>
    </View>
  );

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
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nombre del profesor..."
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
});
