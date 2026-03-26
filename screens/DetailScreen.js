import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  Animated,
  Dimensions,
  Modal,
  ActivityIndicator,
  Alert,
  Platform
} from 'react-native';
import { Share, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';
import RatingStars from '../components/RatingStars';
import { REVIEWS } from '../data/places';
import { BlurView } from 'expo-blur';
import CustomMapView, { Marker, PROVIDER_GOOGLE } from '../components/CustomMapView';

const { width } = Dimensions.get('window');

const DetailScreen = ({ route, navigation }) => {
  const { place } = route.params;
  const { theme, isFavorite, toggleFavorite, isDarkMode } = useAppContext();
  const GMAPS_KEY = typeof process !== 'undefined' ? process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY : undefined;
  const [scrollY] = useState(new Animated.Value(0));
  const [showBooking, setShowBooking] = useState(false);
  const [bookingStep, setBookingStep] = useState(1);
  const [userRating, setUserRating] = useState(0);

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const handleBooking = () => {
    setBookingStep(1);
    setShowBooking(true);
  };

  const confirmBooking = () => {
    setBookingStep(2);
    setTimeout(() => {
      setBookingStep(3);
    }, 2000);
  };

  const handleRating = (rating) => {
    setUserRating(rating);
    Alert.alert('Thank You!', `You rated ${place.name} ${rating} stars.`);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Animated.ScrollView
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: place.image }}
            style={styles.image}
            resizeMode="cover"
          />
          <LinearGradient colors={['rgba(0,0,0,0.4)', 'transparent']} style={styles.topGradient} />
        </View>

        <View style={[styles.content, { backgroundColor: theme.background }]}>
          <View style={styles.pill} />
          
          <View style={styles.headerInfo}>
            <View style={styles.tagRow}>
              <BlurView intensity={60} tint={isDarkMode ? 'dark' : 'light'} style={styles.tag}>
                <Text style={[styles.tagText, { color: theme.accent }]}>{place.category}</Text>
              </BlurView>
              <Text style={[styles.priceTag, { color: theme.secondaryText }]}>{place.price}</Text>
            </View>
            <Text style={[styles.name, { color: theme.text }]}>{place.name}</Text>
            <View style={styles.ratingRow}>
              <RatingStars rating={place.rating} reviews={place.reviews} size={18} />
              <Text style={[styles.ratingValue, { color: theme.text }]}>{place.rating}</Text>
            </View>
          </View>

          <View style={[styles.section, { borderTopColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>About</Text>
            <Text style={[styles.description, { color: theme.secondaryText }]}>{place.description}</Text>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Location</Text>
            <View style={styles.locationContainer}>
              <Ionicons name="location" size={18} color={theme.accent} />
              <Text style={[styles.locationText, { color: theme.secondaryText }]}>{place.location}</Text>
            </View>
            <View style={styles.mapPreviewContainer}>
              <CustomMapView
                provider={PROVIDER_GOOGLE}
                style={styles.mapPreview}
                initialRegion={{
                  latitude: place.latitude,
                  longitude: place.longitude,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
                center={{ latitude: place.latitude, longitude: place.longitude }}
                googleMapsApiKey={GMAPS_KEY}
                scrollEnabled={false}
                zoomEnabled={false}
                pitchEnabled={false}
                rotateEnabled={false}
              >
                <Marker coordinate={{ latitude: place.latitude, longitude: place.longitude }}>
                  <View style={[styles.miniMarker, { backgroundColor: theme.accent }]}>
                    <Ionicons name="pin" size={14} color="white" />
                  </View>
                </Marker>
              </CustomMapView>
              <TouchableOpacity 
                style={styles.mapOverlay} 
                onPress={() => navigation.navigate('MapScreen', { place })}
              >
                <BlurView intensity={80} tint="light" style={styles.mapBtn}>
                  <Text style={styles.mapBtnText}>View in 3D Map</Text>
                </BlurView>
              </TouchableOpacity>
            </View>
            <View style={styles.locationActions}>
              <TouchableOpacity 
                style={[styles.actionChip, { backgroundColor: theme.surface, borderColor: theme.border }]}
                onPress={async () => {
                  const url = Platform.select({
                    ios: `http://maps.apple.com/?ll=${place.latitude},${place.longitude}`,
                    android: `https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`,
                    default: `https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`,
                  });
                  Linking.openURL(url);
                }}
              >
                <Ionicons name="navigate" size={16} color={theme.accent} />
                <Text style={[styles.actionChipText, { color: theme.text }]}>Open in Maps</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.actionChip, { backgroundColor: theme.surface, borderColor: theme.border }]}
                onPress={async () => {
                  await Share.share({
                    title: place.name,
                    message: `${place.name} • ${place.location}\nRating: ${place.rating}\n${place.description}`,
                  });
                }}
              >
                <Ionicons name="share-social" size={16} color={theme.accent} />
                <Text style={[styles.actionChipText, { color: theme.text }]}>Share</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Your Rating</Text>
            <View style={styles.userRatingRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => handleRating(star)}>
                  <Ionicons 
                    name={userRating >= star ? "star" : "star-outline"} 
                    size={32} 
                    color={userRating >= star ? theme.accent : theme.border} 
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Reviews</Text>
            {REVIEWS.map((review) => (
              <View key={review.id} style={[styles.reviewCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewUser}>
                    <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
                      <Text style={styles.avatarText}>{review.user[0]}</Text>
                    </View>
                    <View>
                      <Text style={[styles.reviewUserName, { color: theme.text }]}>{review.user}</Text>
                      <Text style={[styles.reviewDate, { color: theme.secondaryText }]}>{review.date}</Text>
                    </View>
                  </View>
                  <RatingStars rating={review.rating} size={14} />
                </View>
                <Text style={[styles.reviewComment, { color: theme.secondaryText }]}>{review.comment}</Text>
              </View>
            ))}
          </View>

          <View style={{ height: 120 }} />
        </View>
      </Animated.ScrollView>

      {/* Floating Header */}
      <Animated.View style={[styles.headerOverlay, { backgroundColor: theme.surface, opacity: headerOpacity }]}>
        <SafeAreaView>
          <View style={styles.headerContent}>
            <Text style={[styles.headerTitle, { color: theme.text }]} numberOfLines={1}>{place.name}</Text>
          </View>
        </SafeAreaView>
      </Animated.View>

      <SafeAreaView style={styles.headerButtons}>
        <TouchableOpacity style={styles.circleBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="black" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.circleBtn} onPress={() => toggleFavorite(place)}>
          <Ionicons 
            name={isFavorite(place.id) ? "heart" : "heart-outline"} 
            size={24} 
            color={isFavorite(place.id) ? theme.error : "black"} 
          />
        </TouchableOpacity>
      </SafeAreaView>

      <BlurView intensity={80} tint={isDarkMode ? 'dark' : 'light'} style={[styles.footer, { borderTopColor: theme.border }]}>
        <View>
          <Text style={[styles.footerLabel, { color: theme.secondaryText }]}>Price range</Text>
          <Text style={[styles.footerPrice, { color: theme.text }]}>{place.price}</Text>
        </View>
        <TouchableOpacity style={[styles.bookBtn, { backgroundColor: theme.accent }]} onPress={handleBooking}>
          <Text style={styles.bookBtnText}>Book Now</Text>
        </TouchableOpacity>
      </BlurView>

      {/* Booking Modal */}
      <Modal visible={showBooking} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
            <View style={styles.modalPill} />
            {bookingStep === 1 && (
              <View style={styles.stepContent}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>Confirm Booking</Text>
                <Text style={[styles.modalSubtitle, { color: theme.secondaryText }]}>
                  Are you sure you want to book {place.name}?
                </Text>
                <View style={styles.bookingDetails}>
                  <View style={[styles.detailRow, { borderBottomColor: theme.border }]}>
                    <Text style={{ color: theme.secondaryText }}>Place</Text>
                    <Text style={{ color: theme.text, fontWeight: '600' }}>{place.name}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={{ color: theme.secondaryText }}>Estimated Cost</Text>
                    <Text style={{ color: theme.text, fontWeight: '600' }}>{place.price}</Text>
                  </View>
                </View>
                <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: theme.accent }]} onPress={confirmBooking}>
                  <Text style={styles.confirmBtnText}>Confirm Booking</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowBooking(false)}>
                  <Text style={[styles.cancelBtnText, { color: theme.secondaryText }]}>Cancel</Text>
                </TouchableOpacity>
              </View>
            )}
            {bookingStep === 2 && (
              <View style={styles.stepContent}>
                <ActivityIndicator size="large" color={theme.accent} />
                <Text style={[styles.modalTitle, { color: theme.text, marginTop: 20 }]}>Processing...</Text>
              </View>
            )}
            {bookingStep === 3 && (
              <View style={styles.stepContent}>
                <View style={[styles.successCircle, { backgroundColor: theme.success }]}>
                  <Ionicons name="checkmark" size={60} color="white" />
                </View>
                <Text style={[styles.modalTitle, { color: theme.text }]}>Success!</Text>
                <Text style={[styles.modalSubtitle, { color: theme.secondaryText }]}>
                  Your booking for {place.name} has been confirmed.
                </Text>
                <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: theme.accent }]} onPress={() => setShowBooking(false)}>
                  <Text style={styles.confirmBtnText}>Done</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const LinearGradient = ({ colors, style }) => (
  <View style={[style, { backgroundColor: colors[0] }]} />
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  imageContainer: {
    height: 450,
    width: width,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  content: {
    marginTop: -40,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  pill: {
    width: 40,
    height: 5,
    backgroundColor: '#D1D1D6',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 24,
  },
  headerInfo: {
    marginBottom: 24,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 12,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  priceTag: {
    fontSize: 14,
    fontWeight: '600',
  },
  name: {
    fontSize: 34,
    fontWeight: '800',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingValue: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '700',
  },
  section: {
    paddingVertical: 24,
    borderTopWidth: 0.5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 16,
    lineHeight: 26,
    fontWeight: '400',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  locationText: {
    fontSize: 16,
    marginLeft: 8,
    fontWeight: '500',
  },
  mapPreviewContainer: {
    height: 200,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  mapPreview: {
    ...StyleSheet.absoluteFillObject,
  },
  mapOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    overflow: 'hidden',
  },
  mapBtnText: {
    fontWeight: '700',
    color: '#000',
  },
  locationActions: {
    flexDirection: 'row',
    marginTop: 12,
  },
  actionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 0.5,
    marginRight: 8,
  },
  actionChipText: {
    marginLeft: 6,
    fontWeight: '700',
  },
  miniMarker: {
    padding: 6,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'white',
  },
  userRatingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
  },
  reviewCard: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 0.5,
    marginBottom: 16,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  reviewUser: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  },
  reviewUserName: {
    fontSize: 16,
    fontWeight: '700',
  },
  reviewDate: {
    fontSize: 13,
  },
  reviewComment: {
    fontSize: 15,
    lineHeight: 22,
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    zIndex: 10,
    justifyContent: 'center',
  },
  headerContent: {
    alignItems: 'center',
    paddingTop: 10,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    width: '60%',
    textAlign: 'center',
  },
  headerButtons: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0px 2px 4px rgba(0,0,0,0.2)',
      }
    }),
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingVertical: 24,
    paddingBottom: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 0.5,
  },
  footerLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  footerPrice: {
    fontSize: 24,
    fontWeight: '800',
  },
  bookBtn: {
    paddingHorizontal: 36,
    paddingVertical: 18,
    borderRadius: 20,
  },
  bookBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 17,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    padding: 24,
    paddingBottom: 60,
  },
  modalPill: {
    width: 40,
    height: 5,
    backgroundColor: '#D1D1D6',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 32,
  },
  stepContent: {
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  bookingDetails: {
    width: '100%',
    marginBottom: 32,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 0.5,
  },
  confirmBtn: {
    width: '100%',
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  confirmBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 17,
  },
  cancelBtn: {
    paddingVertical: 12,
  },
  cancelBtnText: {
    fontSize: 16,
    fontWeight: '600',
  },
  successCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  }
});

export default DetailScreen;
