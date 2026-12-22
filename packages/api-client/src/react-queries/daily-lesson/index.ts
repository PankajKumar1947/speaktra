export const dailyLessonQueries = {
  create: {
    key: ["createDailyLesson"],
    endpoint: "/daily-lesson",
  },
  generate: {
    key: ["generateDailyLesson"],
    endpoint: "/daily-lesson/generate",
  },
  getForUser: {
    key: ["daily-lesson"],
    endpoint: "/daily-lesson/user",
  },
  getVocabularies: {
    key: ["vocabularies"],
    endpoint: (dailyLessonId: string) =>
      `/daily-lesson/${dailyLessonId}/vocabularies`,
  },
  getSentences: {
    key: ["sentences"],
    endpoint: (dailyLessonId: string) =>
      `/daily-lesson/${dailyLessonId}/sentences`,
  },
  getArticles: {
    key: ["articles"],
    endpoint: (dailyLessonId: string) =>
      `/daily-lesson/${dailyLessonId}/articles`,
  },
  getCompletion: {
    key: ["daily-lesson-completion"],
    endpoint: (dailyLessonId: string) =>
      `/daily-lesson/${dailyLessonId}/completion`,
  },
  setModuleCompletion: {
    key: ["setDailyLessonModuleCompletion"],
    endpoint: (dailyLessonId: string, module: string) =>
      `/daily-lesson/${dailyLessonId}/modules/${module}/completion`,
  },
};
