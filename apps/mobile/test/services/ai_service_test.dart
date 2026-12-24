import 'package:flutter_test/flutter_test.dart';

import 'package:bloompath/models/roadmap.dart';
import 'package:bloompath/models/task.dart';
import 'package:bloompath/services/ai_service.dart';

void main() {
  const service = MockAIService();

  group('MockAIService.generateRoadmap', () {
    test('returns a schema-valid sleep Roadmap for a sleep goal', () async {
      final roadmap = await service.generateRoadmap(
        goal: 'Fix my late-night sleep schedule',
        durationWeeks: 2,
      );

      expect(roadmap.id, isNotEmpty);
      expect(roadmap.title, isNotEmpty);
      expect(roadmap.category, 'sleep');
      expect(roadmap.categoryType, RoadmapCategory.sleep);
      expect(roadmap.estimatedDurationWeeks, 2);
      expect(roadmap.safetyDisclaimer, isNotEmpty);
      expect(roadmap.milestones, hasLength(2));
      expect(roadmap.phases, hasLength(2));
      expect(roadmap.phases.first.tasks, isNotEmpty);

      final roundTrip = Roadmap.fromJson(roadmap.toJson());
      expect(roundTrip, equals(roadmap));
    });

    test('returns a schema-valid fitness Roadmap for a workout goal', () async {
      final roadmap = await service.generateRoadmap(
        goal: 'Start a beginner bodyweight workout routine',
        durationWeeks: 3,
      );

      expect(roadmap.category, 'fitness');
      expect(roadmap.categoryType, RoadmapCategory.fitness);
      expect(roadmap.estimatedDurationWeeks, 3);
      expect(roadmap.phases, isNotEmpty);
      for (final phase in roadmap.phases) {
        expect(phase.title, isNotEmpty);
        expect(phase.tasks, isNotEmpty);
        for (final task in phase.tasks) {
          expect(task.taskId, isNotEmpty);
          expect(task.title, isNotEmpty);
          expect(task.durationMinutes, greaterThan(0));
        }
      }

      final roundTrip = Roadmap.fromJson(roadmap.toJson());
      expect(roundTrip, equals(roadmap));
    });

    test('falls back cleanly for generic goals and clamps duration', () async {
      final roadmap = await service.generateRoadmap(
        goal: 'Build a calmer morning habit',
        durationWeeks: 0,
      );

      expect(roadmap.category, 'wellness');
      expect(roadmap.estimatedDurationWeeks, 1);
      expect(roadmap.milestones, hasLength(1));
      expect(roadmap.phases, hasLength(2));
      expect(Roadmap.fromJson(roadmap.toJson()), equals(roadmap));
    });
  });

  group('MockAIService.adaptTask', () {
    const sampleTask = Task(
      taskId: 'sleep-p1-t1',
      title: '10-Minute Morning Sunlight',
      description: 'Step outside within 30 minutes of waking.',
      durationMinutes: 10,
      frequency: 'daily',
      dayOfWeek: <String>['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      recommendedTime: '08:00',
      isCompleted: true,
      easierVariation: 'Sit near a bright window for 5 minutes.',
    );

    test(
      'adapts a task for a short-on-time reason and preserves schema',
      () async {
        final adapted = await service.adaptTask(
          task: sampleTask,
          reason: 'Only have 5 minutes before class',
        );

        expect(adapted.taskId, sampleTask.taskId);
        expect(adapted.title, contains('Quick Version'));
        expect(adapted.durationMinutes, lessThan(sampleTask.durationMinutes));
        expect(adapted.durationMinutes, greaterThan(0));
        expect(adapted.isCompleted, isFalse);
        expect(adapted.completedAt, isNull);
        expect(Task.fromJson(adapted.toJson()), equals(adapted));
      },
    );

    test(
      'adapts a task for a low-energy reason using easierVariation',
      () async {
        final adapted = await service.adaptTask(
          task: sampleTask,
          reason: 'Feeling too tired today',
        );

        expect(adapted.taskId, sampleTask.taskId);
        expect(adapted.description, contains(sampleTask.easierVariation!));
        expect(
          adapted.durationMinutes,
          lessThanOrEqualTo(sampleTask.durationMinutes),
        );
        expect(adapted.isCompleted, isFalse);
        expect(Task.fromJson(adapted.toJson()), equals(adapted));
      },
    );
  });
}
