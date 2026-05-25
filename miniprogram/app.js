// 引入游戏数据模块
const gamesData = require('./data/games.js');

App({
  globalData: {
    userInfo: null,
    userId: null,
    baseUrl: 'http://localhost:9090/api',  // 后端API地址
    games: [], // 游戏数据
    categories: [], // 分类数据
    useLocalData: true // 是否使用本地数据（优先使用本地数据）
  },

  onLaunch: function () {
    // 获取或创建用户ID
    let userId = wx.getStorageSync('userId');
    if (!userId) {
      userId = this.generateUUID();
      wx.setStorageSync('userId', userId);
    }
    this.globalData.userId = userId;
    
    // 加载游戏数据
    this.loadGames();
  },

  generateUUID: function () {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  },

  loadGames: function() {
    const that = this;
    
    // 优先使用本地数据
    if (this.globalData.useLocalData) {
      this.loadLocalData();
      return;
    }
    
    // 尝试从后端获取数据
    wx.request({
      url: `${this.globalData.baseUrl}/games`,
      method: 'GET',
      success: (res) => {
        if (res.statusCode === 200 && res.data && res.data.games) {
          that.globalData.games = res.data.games;
          that.globalData.categories = res.data.categories || gamesData.categories;
          // 触发全局事件，通知页面数据已加载
          that.gamesLoadedCallback && that.gamesLoadedCallback(res.data.games);
        } else {
          // 后端不可用，使用本地数据
          that.loadLocalData();
        }
      },
      fail: () => {
        // 后端不可用，使用本地数据
        that.loadLocalData();
      }
    });
  },

  loadLocalData: function() {
    console.log('使用本地游戏数据');
    this.globalData.games = gamesData.games;
    this.globalData.categories = gamesData.categories;
    
    // 触发全局事件，通知页面数据已加载
    this.gamesLoadedCallback && this.gamesLoadedCallback(gamesData.games);
  },

  // API请求封装
  request: function (options) {
    const that = this;
    return new Promise((resolve, reject) => {
      wx.request({
        url: `${that.globalData.baseUrl}${options.url}`,
        method: options.method || 'GET',
        data: options.data || {},
        header: { 'content-type': 'application/json' },
        success: (res) => res.statusCode === 200 ? resolve(res.data) : reject(res),
        fail: reject
      });
    });
  },

  // 获取游戏详情
  getGameById: function(gameId) {
    return this.globalData.games.find(g => g.id === gameId);
  },

  // 按分类获取游戏
  getGamesByCategory: function(categoryId) {
    if (!categoryId) return this.globalData.games;
    return this.globalData.games.filter(g => g.categoryId === categoryId);
  },

  // 搜索游戏
  searchGames: function(keyword) {
    if (!keyword) return this.globalData.games;
    keyword = keyword.toLowerCase();
    return this.globalData.games.filter(g => 
      g.name.toLowerCase().includes(keyword) ||
      g.description.toLowerCase().includes(keyword) ||
      g.tags.some(tag => tag.toLowerCase().includes(keyword))
    );
  },

  // 获取随机游戏
  getRandomGames: function(count = 5) {
    const games = this.globalData.games;
    if (games.length === 0) return [];
    
    const shuffled = [...games].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(count, games.length));
  },

  // 获取统计信息
  getStats: function() {
    const games = this.globalData.games;
    const categories = this.globalData.categories;
    
    // 按分类统计
    const categoryStats = {};
    categories.forEach(category => {
      const count = games.filter(g => g.categoryId === category.id).length;
      categoryStats[category.name] = count;
    });
    
    // 按难度统计
    const difficultyStats = {};
    games.forEach(game => {
      const difficulty = game.difficulty || '未知';
      difficultyStats[difficulty] = (difficultyStats[difficulty] || 0) + 1;
    });
    
    return {
      totalGames: games.length,
      totalCategories: categories.length,
      categoryStats: categoryStats,
      difficultyStats: difficultyStats
    };
  }
});