import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  interpolate 
} from 'react-native-reanimated';
import RatingStars from './RatingStars';
import { useAppContext } from '../context/AppContext';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

const PlaceCard = ({ place, onPress, horizontal = false }) => {
  const { theme, isFavorite, toggleFavorite, isDarkMode } = useAppContext();
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handleFavoritePress = (e) => {
    e.stopPropagation();
    toggleFavorite(place);
  };

  return (
    <TouchableOpacity 
      onPress={() => onPress(place)} 
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
      style={horizontal ? styles.horizontalContainer : styles.verticalContainer}
    >
      <Animated.View style={[
        styles.card, 
        { 
          backgroundColor: theme.card, 
          shadowColor: theme.shadow,
        },
        animatedStyle
      ]}>
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: place.image }}
            style={styles.image}
            resizeMode="cover"
          />
          <BlurView 
            intensity={isDarkMode ? 40 : 60} 
            tint={isDarkMode ? 'dark' : 'light'} 
            style={styles.categoryBadge}
          >
            <Text style={[styles.categoryText, { color: theme.text }]}>{place.category}</Text>
          </BlurView>
          
          <TouchableOpacity 
            style={styles.favoriteButton} 
            onPress={handleFavoritePress}
          >
            <BlurView 
              intensity={60} 
              tint="light" 
              style={styles.favoriteBlur}
            >
              <Ionicons 
                name={isFavorite(place.id) ? "heart" : "heart-outline"} 
                size={20} 
                color={isFavorite(place.id) ? "#FF385C" : "#000"} 
              />
            </BlurView>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>{place.name}</Text>
          
          <View style={styles.ratingRow}>
            <RatingStars rating={place.rating} size={12} />
            <Text style={[styles.ratingText, { color: theme.secondaryText }]}>
              {place.rating} ({place.reviews})
            </Text>
          </View>

          <View style={styles.footer}>
            <View style={styles.locationRow}>
              <Ionicons name="location" size={12} color={theme.accent} />
              <Text style={[styles.location, { color: theme.secondaryText }]} numberOfLines={1}>
                {place.location}
              </Text>
            </View>
            <Text style={[styles.price, { color: theme.text }]}>{place.price}</Text>
          </View>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  horizontalContainer: {
    width: 280,
    marginRight: 16,
    paddingVertical: 8,
  },
  verticalContainer: {
    width: '50%',
    padding: 8,
  },
  card: {
    borderRadius: 24,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0px 4px 12px rgba(0,0,0,0.1)',
      }
    }),
  },
  imageContainer: {
    width: '100%',
    height: 180,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  categoryBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  favoriteBlur: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  content: {
    padding: 16,
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  ratingText: {
    fontSize: 12,
    marginLeft: 6,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  location: {
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '500',
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
  },
});

export default PlaceCard;
