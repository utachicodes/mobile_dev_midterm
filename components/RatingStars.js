import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const RatingStars = ({ rating, reviews, size = 16, color = '#00AA6C' }) => {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

  return (
    <View style={styles.container}>
      <View style={styles.starsContainer}>
        {[...Array(fullStars)].map((_, i) => (
          <Ionicons key={`full-${i}`} name="star" size={size} color={color} />
        ))}
        {halfStar && <Ionicons name="star-half" size={size} color={color} />}
        {[...Array(emptyStars)].map((_, i) => (
          <Ionicons key={`empty-${i}`} name="star-outline" size={size} color={color} />
        ))}
      </View>
      {reviews && <Text style={styles.reviewCount}>({reviews})</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starsContainer: {
    flexDirection: 'row',
  },
  reviewCount: {
    marginLeft: 4,
    fontSize: 12,
    color: '#666666',
  },
});

export default RatingStars;
