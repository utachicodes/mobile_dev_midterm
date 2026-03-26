import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator,
  Dimensions,
  ImageBackground,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';
import { PLACES } from '../data/places';
import PlaceCard from '../components/PlaceCard';
import { BlurView } from 'expo-blur';
import Animated, { FadeInUp, FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
  const { theme, isDarkMode, avatarSource } = useAppContext();
  const insets = useSafeAreaInsets();
  const isSmallPhone = width <= 375; // iPhone X/12 mini width is 375
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
    return () => clearTimeout(timer);
  }, []);

  const featuredPlaces = PLACES.slice(0, 5);
  const categories = [
    { name: 'Hotels', icon: 'bed' },
    { name: 'Restaurants', icon: 'restaurant' },
    { name: 'Attractions', icon: 'camera' },
    { name: 'Events', icon: 'calendar' },
  ];

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.accent} />
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      showsVerticalScrollIndicator={false}
      stickyHeaderIndices={[1]}
    >
      <View style={[styles.header, { paddingTop: insets.top + (isSmallPhone ? 8 : 20) }]}>
        <Animated.View entering={FadeInUp.delay(200)}>
          <Text style={[
            styles.greeting, 
            { color: theme.secondaryText, fontSize: isSmallPhone ? 14 : 16 }
          ]}>
            Bienvenue au Sénégal
          </Text>
          <Text style={[
            styles.title, 
            { color: theme.text, fontSize: isSmallPhone ? 28 : 34 }
          ]}>
            Teranga Experience
          </Text>
        </Animated.View>
        <TouchableOpacity 
          style={[
            styles.profileBtn, 
            { width: isSmallPhone ? 42 : 50, height: isSmallPhone ? 42 : 50, borderRadius: isSmallPhone ? 21 : 25 }
          ]} 
          onPress={() => navigation.navigate('Profile')}
        >
          <ImageBackground 
            source={avatarSource} 
            style={styles.profileImg}
            imageStyle={{ borderRadius: isSmallPhone ? 21 : 25 }}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <BlurView intensity={isDarkMode ? 40 : 80} tint={isDarkMode ? 'dark' : 'light'} style={styles.searchBlur}>
          <TouchableOpacity 
            style={styles.searchBar}
            onPress={() => navigation.navigate('ExploreTab')}
          >
            <Ionicons name="search" size={20} color={theme.secondaryText} />
            <Text style={[styles.searchPlaceholder, { color: theme.secondaryText }]}>Search destinations, hotels...</Text>
            <View style={[styles.filterBtn, { backgroundColor: theme.accent }]}>
              <Ionicons name="options-outline" size={18} color="white" />
            </View>
          </TouchableOpacity>
        </BlurView>
      </View>

      <View style={styles.section}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {categories.map((cat, index) => (
            <Animated.View key={cat.name} entering={FadeInRight.delay(index * 100)}>
              <TouchableOpacity 
                style={[styles.categoryBtn, { backgroundColor: theme.surface, shadowColor: theme.shadow }]}
                onPress={() => navigation.navigate('ExploreTab', { category: cat.name })}
              >
                <View style={[styles.iconBox, { backgroundColor: theme.background }]}>
                  <Ionicons name={cat.icon} size={22} color={theme.accent} />
                </View>
                <Text style={[styles.categoryLabel, { color: theme.text }]}>{cat.name}</Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Featured</Text>
          <TouchableOpacity onPress={() => navigation.navigate('ExploreTab')}>
            <Text style={[styles.seeAll, { color: theme.accent }]}>See all</Text>
          </TouchableOpacity>
        </View>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.featuredScroll}
          snapToInterval={280 + 16}
          decelerationRate="fast"
        >
          {featuredPlaces.map((place) => (
            <PlaceCard 
              key={place.id} 
              place={place} 
              horizontal={true} 
              onPress={(p) => navigation.navigate('Detail', { place: p })}
            />
          ))}
        </ScrollView>
      </View>

      <View style={styles.promoSection}>
        <ImageBackground
          source={{ uri: 'https://images.unsplash.com/photo-1590001158193-79cd7c808f36?q=80&w=1000' }}
          style={[styles.promoCard, { height: isSmallPhone ? 180 : 220 }]}
          imageStyle={{ borderRadius: 32 }}
        >
          <BlurView intensity={30} tint="dark" style={styles.promoBlur}>
            <Text style={styles.promoTitle}>Discover Casamance</Text>
            <Text style={styles.promoSubtitle}>Explore the green jewel of Senegal</Text>
            <TouchableOpacity style={[styles.promoBtn, { backgroundColor: theme.accentYellow }]}>
              <Text style={styles.promoBtnText}>Explore Now</Text>
            </TouchableOpacity>
          </BlurView>
        </ImageBackground>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text, marginLeft: 20, marginBottom: 16 }]}>Recommended for you</Text>
        <View style={styles.recommendGrid}>
          {PLACES.slice(2, 6).map((place) => (
            <PlaceCard 
              key={place.id} 
              place={place} 
              onPress={(p) => navigation.navigate('Detail', { place: p })}
            />
          ))}
        </View>
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  greeting: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  profileBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0px 2px 8px rgba(0,0,0,0.1)',
      }
    }),
  },
  profileImg: {
    width: '100%',
    height: '100%',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingBottom: 15,
    zIndex: 100,
  },
  searchBlur: {
    borderRadius: 25,
    overflow: 'hidden',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    paddingLeft: 16,
  },
  searchPlaceholder: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    fontWeight: '500',
  },
  filterBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    marginTop: 24,
  },
  categoryScroll: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  categoryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    paddingRight: 16,
    borderRadius: 20,
    marginRight: 12,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0px 2px 8px rgba(0,0,0,0.1)',
      }
    }),
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  seeAll: {
    fontSize: 15,
    fontWeight: '600',
  },
  featuredScroll: {
    paddingLeft: 20,
    paddingRight: 4,
  },
  promoSection: {
    paddingHorizontal: 20,
    marginTop: 32,
    marginBottom: 16,
  },
  promoCard: {
    height: 220,
    overflow: 'hidden',
  },
  promoBlur: {
    flex: 1,
    padding: 32,
    justifyContent: 'center',
  },
  promoTitle: {
    color: 'white',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  promoSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 24,
  },
  promoBtn: {
    backgroundColor: 'white',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  promoBtnText: {
    color: '#000',
    fontWeight: '700',
    fontSize: 15,
  },
  recommendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  }
});

export default HomeScreen;
