import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RootStackParamList } from '../../../navigation/types';
import { MockCourseRepository } from '../../../repositories/mock/MockCourseRepository';
import type { Course } from '../../../types/content';
import { localImages } from '../../../utils/assets';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { useAppTheme } from '../../../theme/provider';
import { DetailActionBar } from '../../../components/navigation/DetailActionBar';
import { DetailScreenFallback } from '../../../components/navigation/DetailScreenFallback';
import { spacing, typography } from '../../../theme/tokens';

const repository = new MockCourseRepository();

export function CourseDetailScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const route = useRoute<RouteProp<RootStackParamList, 'CourseDetail'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [course, setCourse] = useState<Course | null>(null);

  useEffect(() => {
    void repository.getCourse(route.params.courseId).then(setCourse);
  }, [route.params.courseId]);

  if (!course) return <DetailScreenFallback onBack={() => navigation.goBack()}><LoadingView /></DetailScreenFallback>;
  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.background }}>
      <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: spacing.lg }}>
        {course.artworkUri ? <Image source={localImages[course.artworkUri]} style={{ width: '100%', height: 240 }} resizeMode="cover" /> : null}
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg }}>
          <Text style={[typography.title, { color: colors.text }]}>{course.title}</Text>
          <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm }]}>{course.description}</Text>
          <Text style={[typography.heading, { color: colors.text, marginTop: spacing.xl, marginBottom: spacing.sm }]}>Sessions</Text>
          {course.sessions.map((session, index) => (
            <Pressable
              key={session.id}
              onPress={() => navigation.navigate('MeditationDetail', { meditationId: session.meditationId })}
              accessibilityRole="button"
              style={({ pressed }) => ({ minHeight: 78, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border, flexDirection: 'row', alignItems: 'center', opacity: pressed ? 0.75 : 1 })}
            >
              <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md }}>
                <Text style={[typography.label, { color: colors.text }]}>{index + 1}</Text>
              </View>
              <Text style={[typography.label, { color: colors.text }]}>Session {index + 1}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <DetailActionBar onBack={() => navigation.goBack()} />
    </View>
  );
}
