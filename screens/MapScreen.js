import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  StyleSheet, 
  Text, 
  Dimensions, 
  TouchableOpacity, 
  Image,
  FlatList,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';
import { PLACES } from '../data/places';
import { BlurView } from 'expo-blur';
import PlaceCard from '../components/PlaceCard';
import CustomMapView, { Marker, PROVIDER_GOOGLE } from '../components/CustomMapView';

const { width, height } = Dimensions.get('window');

const MapScreen = ({ navigation, route }) => {
  const { theme, isDarkMode } = useAppContext();
  const mapRef = useRef(null);
  const [selectedPlace, setSelectedPlace] = useState(route.params?.place || PLACES[0]);
  const GMAPS_KEY = typeof process !== 'undefined' ? process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY : undefined;

  const initialRegion = {
    latitude: selectedPlace.latitude,
    longitude: selectedPlace.longitude,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  };

  const onMarkerPress = (place) => {
    setSelectedPlace(place);
    mapRef.current?.animateToRegion({
      latitude: place.latitude,
      longitude: place.longitude,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    }, 1000);
  };

  const handlePlacePress = (place) => {
    navigation.navigate('Detail', { place });
  };

  return (
    <View style={styles.container}>
      <CustomMapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={initialRegion}
        center={{ latitude: selectedPlace.latitude, longitude: selectedPlace.longitude }}
        googleMapsApiKey={GMAPS_KEY}
        customMapStyle={isDarkMode ? darkMapStyle : []}
        showsUserLocation={true}
        showsCompass={true}
        pitchEnabled={true}
        rotateEnabled={true}
      >
        {PLACES.map((place) => (
          <Marker
            key={place.id}
            coordinate={{ latitude: place.latitude, longitude: place.longitude }}
            onPress={() => onMarkerPress(place)}
          >
            <View style={[
              styles.markerContainer, 
              { 
                backgroundColor: selectedPlace.id === place.id ? theme.accent : theme.card,
                borderColor: theme.border
              }
            ]}>
              <Ionicons 
                name={
                  place.category === 'Hotels' ? 'bed' : 
                  place.category === 'Restaurants' ? 'restaurant' : 'camera'
                } 
                size={16} 
                color={selectedPlace.id === place.id ? 'white' : theme.accent} 
              />
            </View>
          </Marker>
        ))}
      </CustomMapView>

      <SafeAreaView style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <BlurView intensity={60} tint={isDarkMode ? 'dark' : 'light'} style={styles.blurBtn}>
            <Ionicons name="chevron-back" size={24} color={theme.text} />
          </BlurView>
        </TouchableOpacity>
      </SafeAreaView>

      <View style={styles.recenterContainer}>
        <TouchableOpacity 
          style={styles.recenterBtn}
          onPress={() => {
            mapRef.current?.animateToRegion({
              latitude: selectedPlace.latitude,
              longitude: selectedPlace.longitude,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }, 800);
          }}
        >
          <Ionicons name="locate" size={20} color="#000" />
        </TouchableOpacity>
      </View>

      <View style={styles.carouselContainer}>
        <FlatList
          data={PLACES}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          snapToInterval={width * 0.8 + 16}
          decelerationRate="fast"
          contentContainerStyle={{ paddingHorizontal: 20 }}
          renderItem={({ item }) => (
            <TouchableOpacity 
              activeOpacity={1}
              onPress={() => handlePlacePress(item)}
              style={[styles.cardWrapper, { width: width * 0.8 }]}
            >
              <PlaceCard 
                place={item} 
                horizontal={true} 
                onPress={handlePlacePress}
              />
            </TouchableOpacity>
          )}
          onMomentumScrollEnd={(e) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / (width * 0.8 + 16));
            if (PLACES[index]) onMarkerPress(PLACES[index]);
          }}
        />
      </View>
    </View>
  );
};

const SafeAreaView = ({ children, style }) => (
  <View style={[style, { paddingTop: Platform.OS === 'ios' ? 50 : 20 }]}>{children}</View>
);

const darkMapStyle = [
  { "elementType": "geometry", "stylers": [{ "color": "#212121" }] },
  { "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
  { "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
  { "elementType": "labels.text.stroke", "stylers": [{ "color": "#212121" }] },
  { "featureType": "administrative", "elementType": "geometry", "stylers": [{ "color": "#757575" }] },
  { "featureType": "poi", "elementType": "geometry", "stylers": [{ "color": "#181818" }] },
  { "featureType": "road", "elementType": "geometry.fill", "stylers": [{ "color": "#2c2c2c" }] },
  { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#000000" }] }
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 20,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  blurBtn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  markerContainer: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 5,
      },
      web: {
        boxShadow: '0px 2px 4px rgba(0,0,0,0.25)',
      }
    }),
  },
  recenterContainer: {
    position: 'absolute',
    right: 20,
    top: 90,
    zIndex: 15,
  },
  recenterBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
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
  carouselContainer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
  },
  cardWrapper: {
    marginRight: 16,
  }
});

export default MapScreen;
