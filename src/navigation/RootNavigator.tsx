import { useCallback, useEffect } from 'react';
import { View } from 'react-native';
import { BookOpen, House, Search, Settings } from 'lucide-react-native';
import { DarkTheme as NavigationDarkTheme, DefaultTheme as NavigationLightTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { MainTabParamList, RootStackParamList } from './types';
import { useAppTheme } from '../theme/provider';
import { typography } from '../theme/tokens';
import { LoadingView } from '../components/feedback/LoadingView';
import { ErrorView } from '../components/feedback/ErrorView';
import { AppIcon } from '../components/icons/AppIcon';
import { HomeScreen } from '../features/home/screens/HomeScreen';
import { ExploreScreen } from '../features/discovery/screens/ExploreScreen';
import { SearchScreen } from '../features/discovery/screens/SearchScreen';
import { SettingsScreen } from '../features/settings/screens/SettingsScreen';
import { CollectionDetailScreen } from '../features/discovery/screens/CollectionDetailScreen';
import { MeditationDetailScreen } from '../features/discovery/screens/MeditationDetailScreen';
import { PlayerScreen } from '../features/player/screens/PlayerScreen';
import { CompletionScreen } from '../features/progress/screens/CompletionScreen';
import { ProgressScreen } from '../features/progress/screens/ProgressScreen';
import { FavoritesScreen } from '../features/favorites/screens/FavoritesScreen';
import { CourseDetailScreen } from '../features/courses/screens/CourseDetailScreen';
import { OnboardingScreen } from '../features/onboarding/screens/OnboardingScreen';
import { ProfileEntryScreen } from '../features/profile/screens/ProfileEntryScreen';
import { CreateProfileScreen } from '../features/profile/screens/CreateProfileScreen';
import { EditProfileScreen } from '../features/profile/screens/EditProfileScreen';
import { ProfileSettingsScreen } from '../features/profile/screens/ProfileSettingsScreen';
import { SleepLibraryScreen } from '../features/sleep/screens/SleepLibraryScreen';
import { SleepCategoryScreen } from '../features/sleep/screens/SleepCategoryScreen';
import { SleepDetailScreen } from '../features/sleep/screens/SleepDetailScreen';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { bootstrapSession } from '../services/sessionBootstrap';
import { bootstrapFailed, bootstrapped, retryBootstrap, setOnboardingCompleted } from '../features/profile/store/sessionSlice';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

const tabIcons = { Home: House, Explore: BookOpen, Search, Settings } as const;

function TabIcon({ name, focused }: { name: keyof MainTabParamList; focused: boolean }) {
  const { colors } = useAppTheme();
  return <AppIcon icon={tabIcons[name]} size={24} color={focused ? colors.primary : colors.textSecondary} strokeWidth={1.8} />;
}

function MainTabs() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: 56 + insets.bottom, paddingTop: 5, paddingBottom: Math.max(5, insets.bottom) },
        tabBarLabelStyle: [typography.caption, { fontSize: 13, lineHeight: 17 }],
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
      })}
    >
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="Explore" component={ExploreScreen} />
      <Tabs.Screen name="Search" component={SearchScreen} />
      <Tabs.Screen name="Settings" component={SettingsScreen} />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  const { colors, resolvedMode } = useAppTheme();
  const dispatch = useAppDispatch();
  const { status, ownerId, onboardingCompleted, error } = useAppSelector((state) => state.session);
  const baseNavigationTheme = resolvedMode === 'dark' ? NavigationDarkTheme : NavigationLightTheme;
  const navigationTheme = {
    ...baseNavigationTheme,
    colors: {
      ...baseNavigationTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.accent,
    },
  };

  const loadSession = useCallback(async () => {
    dispatch(retryBootstrap());
    try {
      dispatch(bootstrapped(await bootstrapSession()));
    } catch {
      dispatch(bootstrapFailed('The app could not open local data. Your saved data has not been removed. Try again.'));
    }
  }, [dispatch]);

  useEffect(() => { void loadSession(); }, [loadSession]);

  if (status === 'loading') return <LoadingView label="Opening the app" />;
  if (status === 'error') return <ErrorView message={error ?? 'Local data could not be opened.'} onRetry={() => void loadSession()} />;

  const navigationFlow = !onboardingCompleted ? 'onboarding' : ownerId === null ? 'entry' : 'active';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <NavigationContainer key={navigationFlow} theme={navigationTheme}>
        {!onboardingCompleted ? (
          <OnboardingScreen onComplete={() => dispatch(setOnboardingCompleted(true))} />
        ) : ownerId === null ? (
          <Stack.Navigator key="entry" screenOptions={{ headerShadowVisible: false, contentStyle: { backgroundColor: colors.background }, animation: 'slide_from_right' }}>
            <Stack.Screen name="ProfileEntry" component={ProfileEntryScreen} options={{ headerShown: false }} />
            <Stack.Screen name="CreateProfile" component={CreateProfileScreen} options={{ title: 'Create local profile' }} />
          </Stack.Navigator>
        ) : (
          <Stack.Navigator key="active" screenOptions={{ headerShadowVisible: false, contentStyle: { backgroundColor: colors.background }, animation: 'slide_from_right' }}>
            <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen name="ProfileSettings" component={ProfileSettingsScreen} options={{ title: 'Profile', headerShown: false }} />
            <Stack.Screen name="CreateProfile" component={CreateProfileScreen} options={{ title: 'Create local profile' }} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Edit profile' }} />
            <Stack.Screen name="CollectionDetail" component={CollectionDetailScreen} options={{ headerShown: false }} />
            <Stack.Screen name="MeditationDetail" component={MeditationDetailScreen} options={{ headerShown: false }} />
            <Stack.Screen name="PlayerModal" component={PlayerScreen} options={{ presentation: 'fullScreenModal', headerShown: false, animation: 'fade' }} />
            <Stack.Screen name="Completion" component={CompletionScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Progress" component={ProgressScreen} options={{ title: 'Progress' }} />
            <Stack.Screen name="History" component={ProgressScreen} options={{ title: 'History' }} />
            <Stack.Screen name="Favorites" component={FavoritesScreen} options={{ title: 'Favorites' }} />
            <Stack.Screen name="CourseDetail" component={CourseDetailScreen} options={{ headerShown: false }} />
            <Stack.Screen name="SleepLibrary" component={SleepLibraryScreen} options={{ headerShown: false, animation: 'slide_from_right' }} />
            <Stack.Screen name="SleepCategory" component={SleepCategoryScreen} options={{ headerShown: false, animation: 'slide_from_right' }} />
            <Stack.Screen name="SleepDetail" component={SleepDetailScreen} options={{ headerShown: false, animation: 'slide_from_right' }} />
          </Stack.Navigator>
        )}
      </NavigationContainer>
    </View>
  );
}
