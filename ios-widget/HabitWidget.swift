import WidgetKit
import SwiftUI

struct HabitEntry: TimelineEntry {
    let date: Date
    let habits: [HabitItem]
    let completionText: String
}

struct HabitItem: Identifiable {
    let id: String
    let name: String
    let icon: String
    let completed: Bool
}

struct HabitProvider: TimelineProvider {
    func placeholder(in context: Context) -> HabitEntry {
        HabitEntry(date: Date(), habits: [
            HabitItem(id: "1", name: "물 2L 마시기", icon: "💧", completed: false),
            HabitItem(id: "2", name: "운동 30분", icon: "💪", completed: true),
        ], completionText: "1/2 (50%)")
    }

    func getSnapshot(in context: Context, completion: @escaping (HabitEntry) -> Void) {
        completion(placeholder(in: context))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<HabitEntry>) -> Void) {
        let entry = loadHabits()
        let nextUpdate = Calendar.current.date(byAdding: .minute, value: 30, to: Date())!
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
        completion(timeline)
    }

    private func loadHabits() -> HabitEntry {
        guard let userDefaults = UserDefaults(suiteName: "group.com.oneuldo.app"),
              let data = userDefaults.string(forKey: "habit-widget-data"),
              let jsonData = data.data(using: .utf8),
              let parsed = try? JSONSerialization.jsonObject(with: jsonData) as? [String: Any],
              let habitsArray = parsed["habits"] as? [[String: Any]],
              let completionText = parsed["completionText"] as? String
        else {
            return HabitEntry(date: Date(), habits: [], completionText: "데이터 없음")
        }

        let habits = habitsArray.compactMap { dict -> HabitItem? in
            guard let id = dict["id"] as? String,
                  let name = dict["name"] as? String,
                  let icon = dict["icon"] as? String,
                  let completed = dict["completed"] as? Bool
            else { return nil }
            return HabitItem(id: id, name: name, icon: icon, completed: completed)
        }

        return HabitEntry(date: Date(), habits: habits, completionText: completionText)
    }
}

struct HabitWidgetEntryView: View {
    var entry: HabitEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text("오늘도 💪")
                    .font(.system(size: 16, weight: .heavy))
                Spacer()
                Text(entry.completionText)
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundColor(Color(red: 0.42, green: 0.39, blue: 1.0))
            }

            if entry.habits.isEmpty {
                Text("오늘은 쉬는 날이에요 🎉")
                    .font(.system(size: 13))
                    .foregroundColor(.gray)
                    .padding(.top, 4)
            } else {
                ForEach(entry.habits.prefix(5)) { habit in
                    HStack(spacing: 8) {
                        Text(habit.completed ? "✅" : "⬜")
                            .font(.system(size: 13))
                        Text("\(habit.icon) \(habit.name)")
                            .font(.system(size: 13, weight: .medium))
                            .foregroundColor(habit.completed ? .gray : .primary)
                            .strikethrough(habit.completed)
                        Spacer()
                    }
                }
            }

            Spacer()
        }
        .padding(12)
    }
}

@main
struct OneuldoWidget: Widget {
    let kind: String = "HabitWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: HabitProvider()) { entry in
            HabitWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("오늘도 습관")
        .description("오늘의 습관 체크리스트를 확인하세요")
        .supportedFamilies([.systemMedium, .systemLarge])
    }
}
