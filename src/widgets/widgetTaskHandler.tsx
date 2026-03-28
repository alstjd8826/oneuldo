import React from 'react';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HabitWidget } from './HabitWidget';

const nameToWidget: Record<string, React.FC<any>> = {
  HabitWidget: HabitWidget,
};

async function getWidgetData() {
  try {
    const raw = await AsyncStorage.getItem('habit-storage');
    if (!raw) return { habits: [], completionText: '0%' };

    const { state } = JSON.parse(raw);
    const { habits = [], logs = [] } = state;

    const today = new Date().toISOString().split('T')[0];
    const dayOfWeek = new Date().getDay();

    const todayHabits = habits.filter((h: any) => h.days.includes(dayOfWeek));

    const widgetHabits = todayHabits.map((h: any) => ({
      id: h.id,
      name: h.name,
      icon: h.icon,
      completed: logs.some(
        (l: any) => l.habitId === h.id && l.date === today && l.completed
      ),
    }));

    const completedCount = widgetHabits.filter((h: any) => h.completed).length;
    const total = widgetHabits.length;
    const rate = total > 0 ? Math.round((completedCount / total) * 100) : 0;
    const completionText = total > 0 ? `${completedCount}/${total} (${rate}%)` : '오늘은 쉬는 날';

    return { habits: widgetHabits, completionText };
  } catch {
    return { habits: [], completionText: '0%' };
  }
}

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const widgetInfo = props.widgetInfo;
  const Widget = nameToWidget[widgetInfo.widgetName];

  if (!Widget) return;

  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED': {
      const data = await getWidgetData();
      props.renderWidget(<Widget {...data} />);
      break;
    }
    case 'WIDGET_CLICK': {
      // clickAction="OPEN_APP" handles opening the app
      const data = await getWidgetData();
      props.renderWidget(<Widget {...data} />);
      break;
    }
    default:
      break;
  }
}
