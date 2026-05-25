// pages/category/category.js
const app = getApp();

Page({
  data: {
    categories: [],
    filteredGames: [],
    activeCategory: 0, // 0表示全部
    gamesCount: 0,
    newGamesCount: 0
  },

  onLoad: function (options) {
    this.setData({
      categories: app.globalData.categories
    });
    
    // 如果有传入分类ID，则筛选该分类
    if (options.categoryId) {
      const categoryId = parseInt(options.categoryId);
      this.setData({ activeCategory: categoryId });
    }
    
    this.loadGames();
  },

  onShow: function () {
    // 每次显示页面时刷新数据
    if (app.globalData.games && app.globalData.games.length > 0) {
      this.processGames();
    }
  },

  loadGames: function() {
    if (app.globalData.games && app.globalData.games.length > 0) {
      this.processGames();
    } else {
      // 数据尚未加载，等待回调
      wx.showLoading({ title: '加载中...' });
      
      // 设置数据加载回调
      app.gamesLoadedCallback = (games) => {
        this.processGames();
        wx.hideLoading();
      };
      
      // 超时处理
      setTimeout(() => {
        wx.hideLoading();
        if (app.globalData.games && app.globalData.games.length > 0) {
          this.processGames();
        }
      }, 1000);
    }
  },

  processGames: function() {
    const games = app.globalData.games || [];
    const categories = app.globalData.categories;
    
    // 为每个游戏添加分类名称
    const processedGames = games.map(game => {
      const category = categories.find(c => c.id === game.categoryId);
      return {
        ...game,
        categoryName: category ? category.name : '未分类'
      };
    });
    
    // 根据当前选中的分类筛选
    let filteredGames = processedGames;
    if (this.data.activeCategory !== 0) {
      filteredGames = processedGames.filter(game => game.categoryId === this.data.activeCategory);
    }
    
    // 计算统计数据
    const gamesCount = processedGames.length;
    // 简单计算：假设ID大的游戏是最近添加的
    const newGamesCount = processedGames.filter(game => game.id > gamesCount - 3).length;
    
    this.setData({
      filteredGames: filteredGames,
      gamesCount: gamesCount,
      newGamesCount: newGamesCount
    });
  },

  filterAll: function() {
    this.setData({ activeCategory: 0 });
    this.processGames();
  },

  filterByCategory: function(e) {
    const categoryId = e.currentTarget.dataset.id;
    this.setData({ activeCategory: categoryId });
    this.processGames();
  },

  goToDetail: function(e) {
    const gameId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/game-detail/game-detail?id=${gameId}`
    });
  },

  onShareAppMessage: function () {
    return {
      title: '聚会游戏库 - 多人游戏规则大全',
      path: '/pages/category/category'
    };
  }
});