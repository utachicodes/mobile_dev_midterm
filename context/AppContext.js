import React, { createContext, useState, useContext } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [avatarSource, setAvatarSource] = useState(require('../assets/avatar.jpg'));

  const toggleFavorite = (place) => {
    setFavorites((prev) => {
      const isExist = prev.find((item) => item.id === place.id);
      if (isExist) {
        return prev.filter((item) => item.id !== place.id);
      } else {
        return [...prev, place];
      }
    });
  };

  const isFavorite = (id) => favorites.some((item) => item.id === id);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);
  const updateAvatar = (uri) => setAvatarSource({ uri });
  const useLocalAvatar = () => setAvatarSource(require('../assets/avatar.jpg'));
  const clearFavorites = () => setFavorites([]);

  const theme = {
    background: isDarkMode ? '#000000' : '#F2F2F7',
    surface: isDarkMode ? '#1C1C1E' : '#FFFFFF',
    text: isDarkMode ? '#FFFFFF' : '#000000',
    secondaryText: isDarkMode ? '#8E8E93' : '#636366',
    accent: '#00853F', // Senegal Green
    accentYellow: '#FDEF42', // Senegal Yellow
    accentRed: '#E31B23', // Senegal Red
    error: '#FF3B30',
    success: '#34C759',
    card: isDarkMode ? '#1C1C1E' : '#FFFFFF',
    border: isDarkMode ? '#38383A' : '#D1D1D6',
    shadow: isDarkMode ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.1)',
  };

  return (
    <AppContext.Provider
      value={{
        favorites,
        toggleFavorite,
        isFavorite,
        clearFavorites,
        isDarkMode,
        toggleDarkMode,
        avatarSource,
        updateAvatar,
        useLocalAvatar,
        theme,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
