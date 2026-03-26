import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  Switch,
  Alert,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';
import { BlurView } from 'expo-blur';
import Animated, { FadeInUp } from 'react-native-reanimated';

const ProfileScreen = () => {
  const { theme, isDarkMode, toggleDarkMode, avatarSource, updateAvatar, useLocalAvatar } = useAppContext();

  const menuItems = [
    { icon: 'person', label: 'Personal Information', color: '#5856D6' },
    { icon: 'notifications', label: 'Notifications', color: '#FF9500' },
    { icon: 'shield-checkmark', label: 'Privacy & Security', color: '#34C759' },
    { icon: 'wallet', label: 'Payment Methods', color: '#AF52DE' },
    { icon: 'help-circle', label: 'Help & Support', color: '#007AFF' },
  ];

  const handlePress = (label) => {
    Alert.alert(label, `${label} settings are coming soon!`);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Profile</Text>
        <TouchableOpacity style={styles.settingsBtn}>
          <Ionicons name="settings-outline" size={24} color={theme.text} />
        </TouchableOpacity>
      </View>

      <Animated.View entering={FadeInUp.delay(200)} style={styles.profileSection}>
        <View style={styles.avatarWrapper}>
          <Image 
            source={avatarSource} 
            style={styles.avatar} 
          />
          <TouchableOpacity 
            style={[styles.editBadge, { backgroundColor: theme.accent }]}
            onPress={() => {
              useLocalAvatar();
              Alert.alert('Profile Photo Updated', 'Your local photo has been applied.');
            }}
          >
            <Ionicons name="camera" size={16} color="white" />
          </TouchableOpacity>
        </View>
        <Text style={[styles.userName, { color: theme.text }]}>Moussa Diop</Text>
        <Text style={[styles.userEmail, { color: theme.secondaryText }]}>moussa.diop@teranga.sn</Text>
        
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.text }]}>32</Text>
            <Text style={[styles.statLabel, { color: theme.secondaryText }]}>Trips</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.text }]}>156</Text>
            <Text style={[styles.statLabel, { color: theme.secondaryText }]}>Reviews</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.text }]}>4.5k</Text>
            <Text style={[styles.statLabel, { color: theme.secondaryText }]}>Points</Text>
          </View>
        </View>
      </Animated.View>

      <View style={styles.menuSection}>
        <BlurView intensity={isDarkMode ? 40 : 80} tint={isDarkMode ? 'dark' : 'light'} style={styles.menuBlur}>
          <View style={styles.menuItem}>
            <View style={styles.menuLeft}>
              <View style={[styles.iconContainer, { backgroundColor: '#323232' }]}>
                <Ionicons name="moon" size={20} color="white" />
              </View>
              <Text style={[styles.menuLabel, { color: theme.text }]}>Dark Mode</Text>
            </View>
            <Switch
              trackColor={{ false: '#767577', true: theme.accent }}
              thumbColor={Platform.OS === 'ios' ? '#FFFFFF' : isDarkMode ? theme.accent : '#f4f3f4'}
              onValueChange={toggleDarkMode}
              value={isDarkMode}
            />
          </View>

          {menuItems.map((item, index) => (
            <TouchableOpacity 
              key={index} 
              style={[
                styles.menuItem, 
                index === menuItems.length - 1 ? { borderBottomWidth: 0 } : { borderBottomColor: theme.border, borderBottomWidth: 0.5 }
              ]} 
              onPress={() => handlePress(item.label)}
            >
              <View style={styles.menuLeft}>
                <View style={[styles.iconContainer, { backgroundColor: item.color }]}>
                  <Ionicons name={item.icon} size={20} color="white" />
                </View>
                <Text style={[styles.menuLabel, { color: theme.text }]}>{item.label}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.secondaryText} />
            </TouchableOpacity>
          ))}
        </BlurView>

        <TouchableOpacity 
          style={[styles.logoutBtn, { backgroundColor: isDarkMode ? '#1C1C1E' : '#FFFFFF' }]}
          onPress={() => Alert.alert('Logout', 'Are you sure you want to logout?')}
        >
          <Ionicons name="log-out-outline" size={22} color={theme.error} />
          <Text style={[styles.logoutText, { color: theme.error }]}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.versionText, { color: theme.secondaryText }]}>Version 2.4.0 (Build 102)</Text>
      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 20,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: 'white',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'white',
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  userEmail: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-evenly',
    paddingVertical: 20,
    borderRadius: 24,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 30,
    alignSelf: 'center',
  },
  menuSection: {
    paddingHorizontal: 20,
  },
  menuBlur: {
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 20,
    marginBottom: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: '0px 2px 8px rgba(0,0,0,0.05)',
      }
    }),
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 10,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '500',
  }
});

export default ProfileScreen;
