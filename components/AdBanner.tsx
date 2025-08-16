import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    Dimensions,
    Linking,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { AppConfig } from '../config/AppConfig';

interface AdBannerProps {
  style?: any;
}

const { width } = Dimensions.get('window');

export const AdBanner: React.FC<AdBannerProps> = ({ style }) => {
  // Si la publicidad está desactivada, no mostrar nada
  if (!AppConfig.ads.enabled) {
    return null;
  }

  const handleAdPress = async () => {
    try {
      await Linking.openURL(AppConfig.ads.bannerUrl);
    } catch (error) {
      console.warn('No se pudo abrir el enlace de publicidad:', error);
    }
  };

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity 
        style={styles.banner} 
        onPress={handleAdPress}
        activeOpacity={0.8}
      >
        <View style={styles.content}>
          <Ionicons name="star" size={16} color="#FFD700" style={styles.icon} />
          <Text style={styles.text} numberOfLines={2}>
            {AppConfig.ads.bannerText}
          </Text>
          <Ionicons name="chevron-forward" size={16} color="#666" style={styles.arrow} />
        </View>
        <View style={styles.adLabel}>
          <Text style={styles.adLabelText}>Publicidad</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f8f9fa',
  },
  banner: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  icon: {
    marginRight: 8,
  },
  text: {
    flex: 1,
    fontSize: 13,
    color: '#333',
    lineHeight: 18,
  },
  arrow: {
    marginLeft: 8,
  },
  adLabel: {
    alignSelf: 'flex-end',
  },
  adLabelText: {
    fontSize: 10,
    color: '#999',
    fontStyle: 'italic',
  },
});
