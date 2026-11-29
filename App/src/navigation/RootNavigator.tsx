import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, Image, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { DriverTripProvider } from '../context/DriverTripContext';
import { CallProvider } from '../context/CallContext';
import { IncomingCallSheet } from '../components/common/IncomingCallSheet';
import { ActiveCallSheet } from '../components/common/ActiveCallSheet';
import { LoginScreen } from '../screens/LoginScreen';
import { TabItem, TabBar } from '../components/common/BottomMenu';
import { colors } from '../lib/theme';

// Ensure foreground notifications can alert the user
if (Platform.OS !== 'web') {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
        priority: Notifications.AndroidNotificationPriority.MAX,
      }),
    });
  } catch (e) {
    console.warn('setNotificationHandler error:', e);
  }
}

// Driver Screens
import { DriverDashboardScreen } from '../screens/driver/DriverDashboardScreen';
import { DriverTripScreen } from '../screens/driver/DriverTripScreen';
import { DriverCallParentScreen } from '../screens/driver/DriverCallParentScreen';
import { DriverNotificationsScreen } from '../screens/driver/DriverNotificationsScreen';
import { DriverSOSScreen } from '../screens/driver/DriverSOSScreen';
import { DriverProfileScreen } from '../screens/driver/DriverProfileScreen';
import { DriverAllStudentsScreen } from '../screens/driver/DriverAllStudentsScreen';

// Parent Screens
import { ParentDashboardScreen } from '../screens/parent/ParentDashboardScreen';
import { ParentLiveTrackingScreen } from '../screens/parent/ParentLiveTrackingScreen';
import { ParentNotificationsScreen } from '../screens/parent/ParentNotificationsScreen';
import { ParentCallDriverScreen } from '../screens/parent/ParentCallDriverScreen';
import { ParentSOSScreen } from '../screens/parent/ParentSOSScreen';
import { ParentProfileScreen } from '../screens/parent/ParentProfileScreen';

export const RootNavigator: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

  // Navigation states
  const [driverTab, setDriverTab] = useState('dashboard');
  const [parentTab, setParentTab] = useState('dashboard');
  const [isDriverSOSOpen, setIsDriverSOSOpen] = useState(false);
  const [isParentSOSOpen, setIsParentSOSOpen] = useState(false);

  // Lazy tab mounting: tabs only mount on first visit, then stay retained in memory
  const [visitedParentTabs, setVisitedParentTabs] = useState<Set<string>>(new Set(['dashboard']));
  const [visitedDriverTabs, setVisitedDriverTabs] = useState<Set<string>>(new Set(['dashboard']));

  useEffect(() => {
    if (!user) {
      setDriverTab('dashboard');
      setParentTab('dashboard');
      setVisitedDriverTabs(new Set(['dashboard']));
      setVisitedParentTabs(new Set(['dashboard']));
      setIsDriverSOSOpen(false);
      setIsParentSOSOpen(false);
    }
  }, [user]);

  useEffect(() => {
    setVisitedParentTabs((prev) => {
      if (prev.has(parentTab)) return prev;
      const next = new Set(prev);
      next.add(parentTab);
      return next;
    });
  }, [parentTab]);

  useEffect(() => {
    setVisitedDriverTabs((prev) => {
      if (prev.has(driverTab)) return prev;
      const next = new Set(prev);
      next.add(driverTab);
      return next;
    });
  }, [driverTab]);

  // Configure high-priority Android notification channel for incoming VoIP calls
  useEffect(() => {
    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('calls', {
        name: 'Incoming SafeRoute Calls',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 500, 500, 500],
        lightColor: '#007AFF',
        sound: 'default',
        enableLights: true,
        enableVibrate: true,
        showBadge: true,
      }).catch((err: any) => console.warn('setNotificationChannelAsync error:', err));
    }

    const responseSub = Notifications.addNotificationResponseReceivedListener(() => {
      // CallContext checkActiveRinging picks up the active call on foreground
    });

    return () => {
      responseSub.remove();
    };
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="dark" />
        <View style={styles.loadingLogoWrapper}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={styles.loadingLogo}
            resizeMode="contain"
          />
        </View>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Connecting to SafeRoute...</Text>
      </View>
    );
  }

  // Not authenticated -> Show Login screen
  if (!isAuthenticated || !user) {
    return <LoginScreen />;
  }

  // ==========================================
  // 1. DRIVER PORTAL
  // ==========================================
  if (user.role === 'driver') {
    const driverTabs: TabItem[] = [
      { id: 'dashboard', label: 'Dashboard', icon: 'speedometer-outline' },
      { id: 'trip', label: 'Trip', icon: 'bus-outline' },
      { id: 'sos', label: 'SOS', icon: 'alert-circle', isEmergency: true },
      { id: 'call', label: 'Call Parent', icon: 'call-outline' },
      { id: 'profile', label: 'Profile', icon: 'person-outline' },
    ];

    const handleDriverTabPress = (tabId: string) => {
      if (tabId === 'sos') {
        setIsDriverSOSOpen(true);
      } else {
        setIsDriverSOSOpen(false);
        setDriverTab(tabId === 'roster' ? 'trip' : tabId);
      }
    };

    const renderDriverScreen = () => {
      return (
        <View style={styles.tabContainer}>
          {visitedDriverTabs.has('dashboard') && (
            <View
              style={[
                styles.tabPane,
                driverTab === 'dashboard' ? styles.tabPaneVisible : styles.tabPaneHidden,
              ]}
            >
              <DriverDashboardScreen
                onNavigateTab={setDriverTab}
                onOpenSOS={() => setIsDriverSOSOpen(true)}
              />
            </View>
          )}

          {(visitedDriverTabs.has('trip') || visitedDriverTabs.has('roster')) && (
            <View
              style={[
                styles.tabPane,
                driverTab === 'trip' || driverTab === 'roster'
                  ? styles.tabPaneVisible
                  : styles.tabPaneHidden,
              ]}
            >
              <DriverTripScreen
                onBack={() => setDriverTab('dashboard')}
                onOpenNotifications={() => setDriverTab('notifications')}
              />
            </View>
          )}

          {visitedDriverTabs.has('call') && (
            <View
              style={[
                styles.tabPane,
                driverTab === 'call' ? styles.tabPaneVisible : styles.tabPaneHidden,
              ]}
            >
              <DriverCallParentScreen
                onBack={() => setDriverTab('dashboard')}
                onOpenNotifications={() => setDriverTab('notifications')}
              />
            </View>
          )}

          {visitedDriverTabs.has('profile') && (
            <View
              style={[
                styles.tabPane,
                driverTab === 'profile' ? styles.tabPaneVisible : styles.tabPaneHidden,
              ]}
            >
              <DriverProfileScreen
                onOpenNotifications={() => setDriverTab('notifications')}
              />
            </View>
          )}

          {driverTab === 'students' && (
            <View style={styles.tabPane}>
              <DriverAllStudentsScreen
                onBack={() => setDriverTab('dashboard')}
                onOpenNotifications={() => setDriverTab('notifications')}
              />
            </View>
          )}

          {driverTab === 'notifications' && (
            <View style={styles.tabPane}>
              <DriverNotificationsScreen onBack={() => setDriverTab('dashboard')} />
            </View>
          )}
        </View>
      );
    };

    return (
      <CallProvider>
        <DriverTripProvider>
          <SafeAreaView style={styles.safeContainer} edges={['top', 'bottom']}>
            <StatusBar style="dark" />
            <View style={styles.screenBody}>
              {isDriverSOSOpen ? (
                <DriverSOSScreen
                  onBack={() => setIsDriverSOSOpen(false)}
                  onOpenNotifications={() => {
                    setIsDriverSOSOpen(false);
                    setDriverTab('notifications');
                  }}
                />
              ) : (
                renderDriverScreen()
              )}
            </View>
            <TabBar
              tabs={driverTabs}
              activeTab={isDriverSOSOpen ? 'sos' : driverTab}
              onTabPress={handleDriverTabPress}
            />
            <IncomingCallSheet />
            <ActiveCallSheet />
          </SafeAreaView>
        </DriverTripProvider>
      </CallProvider>
    );
  }

  // ==========================================
  // 2. PARENT PORTAL
  // ==========================================
  const parentTabs: TabItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: 'home-outline' },
    { id: 'tracking', label: 'Live Track', icon: 'navigate-outline' },
    { id: 'sos', label: 'SOS', icon: 'alert-circle', isEmergency: true },
    { id: 'call', label: 'Contact', icon: 'call-outline' },
    { id: 'profile', label: 'Profile', icon: 'person-outline' },
  ];

  const handleParentTabPress = (tabId: string) => {
    if (tabId === 'sos') {
      setIsParentSOSOpen(true);
    } else {
      setIsParentSOSOpen(false);
      setParentTab(tabId);
    }
  };

  const renderParentScreen = () => {
    return (
      <View style={styles.tabContainer}>
        {visitedParentTabs.has('dashboard') && (
          <View
            style={[
              styles.tabPane,
              parentTab === 'dashboard' ? styles.tabPaneVisible : styles.tabPaneHidden,
            ]}
          >
            <ParentDashboardScreen
              onNavigateTab={setParentTab}
              onOpenSOS={() => setIsParentSOSOpen(true)}
            />
          </View>
        )}

        {visitedParentTabs.has('tracking') && (
          <View
            style={[
              styles.tabPane,
              parentTab === 'tracking' ? styles.tabPaneVisible : styles.tabPaneHidden,
            ]}
          >
            <ParentLiveTrackingScreen
              onBack={() => setParentTab('dashboard')}
              onCallDriver={() => setParentTab('call')}
              onOpenNotifications={() => setParentTab('notifications')}
            />
          </View>
        )}

        {visitedParentTabs.has('call') && (
          <View
            style={[
              styles.tabPane,
              parentTab === 'call' ? styles.tabPaneVisible : styles.tabPaneHidden,
            ]}
          >
            <ParentCallDriverScreen
              onBack={() => setParentTab('dashboard')}
              onOpenNotifications={() => setParentTab('notifications')}
            />
          </View>
        )}

        {visitedParentTabs.has('profile') && (
          <View
            style={[
              styles.tabPane,
              parentTab === 'profile' ? styles.tabPaneVisible : styles.tabPaneHidden,
            ]}
          >
            <ParentProfileScreen
              onOpenNotifications={() => setParentTab('notifications')}
            />
          </View>
        )}

        {parentTab === 'notifications' && (
          <View style={styles.tabPane}>
            <ParentNotificationsScreen onBack={() => setParentTab('dashboard')} />
          </View>
        )}
      </View>
    );
  };

  return (
    <CallProvider>
      <SafeAreaView style={styles.safeContainer} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <View style={styles.screenBody}>
          {isParentSOSOpen ? (
            <ParentSOSScreen
              onBack={() => setIsParentSOSOpen(false)}
              onOpenNotifications={() => {
                setIsParentSOSOpen(false);
                setParentTab('notifications');
              }}
            />
          ) : (
            renderParentScreen()
          )}
        </View>
        <TabBar
          tabs={parentTabs}
          activeTab={isParentSOSOpen ? 'sos' : parentTab}
          onTabPress={handleParentTabPress}
        />
        <IncomingCallSheet />
        <ActiveCallSheet />
      </SafeAreaView>
    </CallProvider>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingLogoWrapper: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 8,
  },
  loadingLogo: {
    width: '100%',
    height: '100%',
  },
  loadingText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  safeContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screenBody: {
    flex: 1,
  },
  tabContainer: {
    flex: 1,
  },
  tabPane: {
    flex: 1,
  },
  tabPaneVisible: {
    display: 'flex',
  },
  tabPaneHidden: {
    display: 'none',
  },
});

export default RootNavigator;
