import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  TextInput, 
  ActivityIndicator,
  Dimensions,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';
import { PLACES, CATEGORIES } from '../data/places';
import PlaceCard from '../components/PlaceCard';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const ExploreScreen = ({ navigation, route }) => {
  const { theme, isDarkMode } = useAppContext();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(route.params?.category || 'All');
  const [filteredPlaces, setFilteredPlaces] = useState(PLACES);
  const [sortBy, setSortBy] = useState('Rating');

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (route.params?.category) {
      setSelectedCategory(route.params.category);
    }
  }, [route.params?.category]);

  useEffect(() => {
    const filtered = PLACES.filter((place) => {
      const matchesSearch = place.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          place.location.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || place.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
    let sorted = [...filtered];
    if (sortBy === 'Rating') sorted.sort((a, b) => b.rating - a.rating);
    if (sortBy === 'Name') sorted.sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'Reviews') sorted.sort((a, b) => b.reviews - a.reviews);
    setFilteredPlaces(sorted);
  }, [searchQuery, selectedCategory, sortBy]);

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={[styles.title, { color: theme.text }]}>Explore</Text>
      
      <View style={styles.searchRow}>
        <BlurView intensity={isDarkMode ? 40 : 80} tint={isDarkMode ? 'dark' : 'light'} style={styles.searchBlur}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color={theme.secondaryText} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder="Where to?"
              placeholderTextColor={theme.secondaryText}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color={theme.secondaryText} />
              </TouchableOpacity>
            )}
          </View>
        </BlurView>
        <TouchableOpacity 
          style={[styles.mapToggle, { backgroundColor: theme.accent }]}
          onPress={() => navigation.navigate('Map')}
        >
          <Ionicons name="map-outline" size={22} color="white" />
        </TouchableOpacity>
      </View>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={CATEGORIES}
        keyExtractor={(item) => item}
        style={styles.categoriesList}
        contentContainerStyle={{ paddingRight: 20 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.categoryChip,
              { backgroundColor: selectedCategory === item ? theme.accent : theme.surface },
              { shadowColor: theme.shadow }
            ]}
            onPress={() => setSelectedCategory(item)}
          >
            <Text 
              style={[
                styles.categoryChipText,
                { color: selectedCategory === item ? 'white' : theme.text }
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        )}
      />
      
      <View style={styles.sortRow}>
        {['Rating', 'Name', 'Reviews'].map(key => (
          <TouchableOpacity 
            key={key}
            style={[
              styles.sortChip,
              { backgroundColor: sortBy === key ? theme.accent : theme.surface }
            ]}
            onPress={() => setSortBy(key)}
          >
            <Text style={[
              styles.sortChipText, 
              { color: sortBy === key ? 'white' : theme.text }
            ]}>
              {key}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="search-outline" size={80} color={theme.border} />
      <Text style={[styles.emptyText, { color: theme.text }]}>No results found</Text>
      <Text style={[styles.emptySubtext, { color: theme.secondaryText }]}>
        Try adjusting your filters or searching for something else
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      ) : (
        <FlatList
          data={filteredPlaces}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInDown.delay(index * 100)}>
              <PlaceCard 
                place={item} 
                onPress={(p) => navigation.navigate('Detail', { place: p })} 
              />
            </Animated.View>
          )}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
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
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  searchBlur: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    marginRight: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    fontWeight: '500',
  },
  mapToggle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0px 2px 4px rgba(0,0,0,0.1)',
      }
    }),
  },
  categoriesList: {
    marginBottom: 8,
  },
  sortRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  sortChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
  },
  sortChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  categoryChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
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
  categoryChipText: {
    fontSize: 14,
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: 40,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  emptyContainer: {
    marginTop: 100,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 20,
    letterSpacing: -0.3,
  },
  emptySubtext: {
    fontSize: 15,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
});

export default ExploreScreen;
