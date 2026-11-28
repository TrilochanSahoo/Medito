import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { MockCourseRepository } from '../../../repositories/mock/MockCourseRepository';
import type { Course } from '../../../types/content';
import { localImages } from '../../../utils/assets';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { useAppTheme } from '../../../theme/provider';
import { radius, spacing, typography } from '../../../theme/tokens';

const repository = new MockCourseRepository();

export function CourseDetailScreen() {
  const { colors } = useAppTheme();
  const route = useRoute<RouteProp<RootStackParamList, 'CourseDetail'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [course, setCourse] = useState<Course | null>(null);

  useEffect(() => {
    void repository.getCourse(route.params.courseId).then(setCourse);
  }, [route.params.courseId]);

  if (!course) return <LoadingView />;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }}>
      {course.artworkUri ? <Image source={localImages[course.artworkUri]} style={{ width: '100%', height: 220 }} resizeMode="cover" /> : null}
      <View style={{ padding: spacing.lg }}>
        <Text style={[typography.title, { color: colors.text }]}>{course.title}</Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm }]}>{course.description}</Text>
        <Text style={[typography.heading, { color: colors.text, marginTop: spacing.xl, marginBottom: spacing.md }]}>Sessions</Text>
        {course.sessions.map((session, index) => (
          <Pressable
            key={session.id}
            onPress={() => navigation.navigate('MeditationDetail', { meditationId: session.meditationId })}
            accessibilityRole="button"
            style={{ marginBottom: spacing.sm, padding: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', alignItems: 'center' }}
          >
            <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm }}>
              <Text style={[typography.label, { color: colors.primary }]}>{index + 1}</Text>
            </View>
            <Text style={[typography.label, { color: colors.text }]}>Session {index + 1}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
