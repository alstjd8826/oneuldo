import React from 'react';
import {
  FlexWidget,
  TextWidget,
  ListWidget,
} from 'react-native-android-widget';

interface WidgetHabit {
  id: string;
  name: string;
  icon: string;
  completed: boolean;
}

interface HabitWidgetProps {
  habits: WidgetHabit[];
  completionText: string;
}

export function HabitWidget({ habits, completionText }: HabitWidgetProps) {
  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 16,
        flexDirection: 'column',
        gap: 8,
      }}
      clickAction="OPEN_APP"
    >
      <FlexWidget
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: 'match_parent',
        }}
      >
        <TextWidget
          text="오늘도 💪"
          style={{
            fontSize: 18,
            fontWeight: '800',
            color: '#1A1A2E',
          }}
        />
        <TextWidget
          text={completionText}
          style={{
            fontSize: 13,
            fontWeight: '600',
            color: '#6C63FF',
          }}
        />
      </FlexWidget>

      {habits.length === 0 ? (
        <TextWidget
          text="오늘은 쉬는 날이에요 🎉"
          style={{
            fontSize: 14,
            color: '#6B7280',
            marginTop: 8,
          }}
        />
      ) : (
        <ListWidget
          style={{
            height: 'match_parent',
            width: 'match_parent',
          }}
        >
          {habits.map((habit) => (
            <FlexWidget
              key={habit.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                paddingVertical: 4,
                width: 'match_parent',
              }}
            >
              <TextWidget
                text={habit.completed ? '✅' : '⬜'}
                style={{ fontSize: 16 }}
              />
              <TextWidget
                text={`${habit.icon} ${habit.name}`}
                style={{
                  fontSize: 14,
                  fontWeight: '500',
                  color: habit.completed ? '#9CA3AF' : '#1A1A2E',
                  textDecorationLine: habit.completed ? 'line-through' : 'none',
                }}
              />
            </FlexWidget>
          ))}
        </ListWidget>
      )}
    </FlexWidget>
  );
}
