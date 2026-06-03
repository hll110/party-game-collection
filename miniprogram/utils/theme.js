/** 分类主题与难度样式 */
const CATEGORY_THEME = {
  1: { gradient: 'linear-gradient(145deg, #6366f1 0%, #8b5cf6 100%)', accent: '#6366f1', light: '#eef2ff' },
  2: { gradient: 'linear-gradient(145deg, #f59e0b 0%, #f97316 100%)', accent: '#ea580c', light: '#fff7ed' },
  3: { gradient: 'linear-gradient(145deg, #10b981 0%, #14b8a6 100%)', accent: '#059669', light: '#ecfdf5' },
  4: { gradient: 'linear-gradient(145deg, #3b82f6 0%, #06b6d4 100%)', accent: '#2563eb', light: '#eff6ff' }
};

const DIFFICULTY_MAP = {
  '简单': 'easy',
  '中等': 'medium',
  '困难': 'hard'
};

function getCategoryTheme(categoryId) {
  return CATEGORY_THEME[categoryId] || CATEGORY_THEME[1];
}

function getDifficultyLevel(difficulty) {
  return DIFFICULTY_MAP[difficulty] || 'medium';
}

function enrichCategories(categories, games) {
  return categories.map((c) => ({
    ...c,
    count: games.filter((g) => g.categoryId === c.id).length,
    theme: getCategoryTheme(c.id)
  }));
}

function enrichGames(games, categories) {
  return games.map((game) => {
    const category = categories.find((c) => c.id === game.categoryId);
    const theme = getCategoryTheme(game.categoryId);
    return {
      ...game,
      categoryName: category ? category.name : '未分类',
      categoryIcon: category ? category.icon : '🎮',
      icon: game.icon || category?.icon || '🎮',
      iconBg: game.iconBg || theme.light,
      difficultyLevel: getDifficultyLevel(game.difficulty),
      themeAccent: theme.accent,
      themeLight: theme.light
    };
  });
}

module.exports = {
  CATEGORY_THEME,
  getCategoryTheme,
  getDifficultyLevel,
  enrichCategories,
  enrichGames
};
