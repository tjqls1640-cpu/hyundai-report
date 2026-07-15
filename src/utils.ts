import { Project, Task } from "./types";

export function calculateProgress(tasks: Task[]): number {
  if (tasks.length === 0) return 0;
  const completed = tasks.filter((t) => t.status === "done").length;
  return Math.round((completed / tasks.length) * 100);
}

export function calculateDDay(deadlineStr: string): string {
  if (!deadlineStr) return "D-Day 미정";
  
  // Parse date strings safely to compare only year, month, date
  const deadline = new Date(deadlineStr);
  deadline.setHours(0, 0, 0, 0);
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const diffTime = deadline.getTime() - today.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return "D-Day (오늘)";
  } else if (diffDays > 0) {
    return `D-${diffDays}`;
  } else {
    return `지연 (+${Math.abs(diffDays)})`;
  }
}

// Generate unique IDs
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

// Initial placeholder project to showcase the app state on first load
export const getInitialProject = (): Project => {
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 5);
  const nextWeekStr = nextWeek.toISOString().split("T")[0];

  return {
    id: "welcome-project",
    title: "⛺ 다음주 주말 강원도 캠핑 가기",
    targetDate: nextWeekStr,
    createdAt: new Date().toISOString(),
    originalPrompt: "다음주 주말까지 강원도 캠핑 가기 위해 텐트, 침낭, 취사도구 챙기고 마트에서 장보기",
    tasks: [
      {
        id: "task-1",
        title: "텐트 및 침낭 에어매트 상태 확인",
        status: "done",
        priority: "High",
        order: 1,
      },
      {
        id: "task-2",
        title: "휴대용 가스버너, 코펠 등 취사도구 세척 및 패킹",
        status: "in_progress",
        priority: "Medium",
        order: 2,
      },
      {
        id: "task-3",
        title: "마트 장보기 (고기, 쌈채소, 부탄가스, 생수)",
        status: "todo",
        priority: "High",
        order: 3,
      },
      {
        id: "task-4",
        title: "차량 타이어 공기압 및 연료 충전 확인",
        status: "todo",
        priority: "Low",
        order: 4,
      },
    ],
    suggestions: [
      {
        title: "캠핑장 예약 및 입실 시간 재확인",
        reason: "성수기에는 입실 제한이나 규정이 다를 수 있습니다.",
        added: false,
      },
      {
        title: "야간 방한용 아우터 및 핫팩 준비",
        reason: "강원도 산간 지역은 야간 기온이 급격히 떨어집니다.",
        added: false,
      },
      {
        title: "비상 구급약 (소화제, 밴드, 모기약) 패킹",
        reason: "야외 활동 시 발생할 수 있는 가벼운 상처에 대처할 수 있습니다.",
        added: false,
      },
    ],
  };
};
