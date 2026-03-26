import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';
import PlaceCard from '../components/PlaceCard';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown } from 'react-native-reanimated';

const FavoritesScreen = ({ navigation }) => {
  const { theme, favorites, isDarkMode, clearFavorites } = useAppContext();

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <BlurView intensity={isDarkMode ? 30 : 60} tint={isDarkMode ? 'dark' : 'light'} style={styles.emptyBlur}>
        <Ionicons name="heart-outline" size={80} color={theme.accent} />
        <Text style={[styles.emptyTitle, { color: theme.text }]}>No Favorites Yet</Text>
        <Text style={[styles.emptySubtitle, { color: theme.secondaryText }]}>
          Save the places you love to find them here later.
        </Text>
        <TouchableOpacity 
          style={[styles.exploreBtn, { backgroundColor: theme.accent }]}
          onPress={() => navigation.navigate('ExploreTab')}
        >
          <Text style={styles.exploreBtnText}>Start Exploring</Text>
        </TouchableOpacity>
      </BlurView>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Favorites</Text>
        {favorites.length > 0 && (
          <TouchableOpacity onPress={clearFavorites} style={styles.clearBtn}>
            <Ionicons name="trash-outline" size={18} color={theme.error} />
            <Text style={[styles.clearText, { color: theme.error }]}>Clear</Text>
          </TouchableOpacity>
        )}
        <BlurView intensity={isDarkMode ? 40 : 80} tint={isDarkMode ? 'dark' : 'light'} style={styles.countBadge}>
          <Text style={[styles.countText, { color: theme.accent }]}>
            {favorites.length} {favorites.length === 1 ? 'place' : 'places'}
          </Text>
        </BlurView>
      </View>

      <FlatList
        data={favorites}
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
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 20,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    marginLeft: 'auto',
    marginRight: 10,
  },
  clearText: {
    marginLeft: 6,
    fontWeight: '700',
  },
  countBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
  },
  countText: {
    fontSize: 14,
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: 40,
    flexGrow: 1,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  emptyBlur: {
    padding: 40,
    borderRadius: 32,
    alignItems: 'center',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0px 4px 12px rgba(0,0,0,0.1)',
      }
    }),
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 24,
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  exploreBtn: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 20,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0px 4px 8px rgba(0,0,0,0.2)',
      }
    }),
  },
  exploreBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default FavoritesScreen;
