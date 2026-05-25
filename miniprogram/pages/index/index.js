// pages/index/index.js
const app = getApp();

Page({
  data: {
    categories: [],
    hotGames: [],
    recentGames: [],
    searchKey: '',
    allGames: []
  },

  onLoad: function () {
    this.setData({
      categories: app.globalData.categories
    });
    
    // 加载游戏数据
    this.loadGames();
    
    // 设置数据加载回调
    app.gamesLoadedCallback = (games) => {
      this.processGames(games);
    };
  },

  onShow: function () {
    // 每次显示页面时刷新数据
    if (app.globalData.games && app.globalData.games.length > 0) {
      this.processGames(app.globalData.games);
    }
  },

  loadGames: function() {
    if (app.globalData.games && app.globalData.games.length > 0) {
      this.processGames(app.globalData.games);
    } else {
      // 数据尚未加载，等待回调
      wx.showLoading({ title: '加载中...' });
      setTimeout(() => {
        wx.hideLoading();
        if (app.globalData.games && app.globalData.games.length > 0) {
          this.processGames(app.globalData.games);
        }
      }, 1000);
    }
  },

  processGames: function(games) {
    // 为每个游戏添加分类名称
    const categories = app.globalData.categories;
    const processedGames = games.map(game => {
      const category = categories.find(c => c.id === game.categoryId);
      return {
        ...game,
        categoryName: category ? category.name : '未分类'
      };
    });
    
    // 保存所有游戏
    this.setData({ allGames: processedGames });
    
    // 按热度排序（这里简单使用ID倒序，实际可以有热度字段）
    const hotGames = [...processedGames].sort((a, b) => b.id - a.id).slice(0, 6);
    
    // 最近添加的游戏
    const recentGames = [...processedGames].sort((a, b) => b.id - a.id).slice(0, 10);
    
    this.setData({
      hotGames: hotGames,
      recentGames: recentGames
    });
    
    wx.hideLoading();
  },

  onSearch: function(e) {
    const searchKey = e.detail.value.toLowerCase();
    this.setData({ searchKey });
    
    if (!searchKey) {
      this.processGames(app.globalData.games);
      return;
    }
    
    // 搜索过滤
    const filteredGames = app.globalData.games.filter(game => 
      game.name.toLowerCase().includes(searchKey) ||
      game.description.toLowerCase().includes(searchKey) ||
      game.tags.some(tag => tag.toLowerCase().includes(searchKey))
    );
    
    this.processGames(filteredGames);
  },

  goToCategory: function(e) {
    const categoryId = e.currentTarget.dataset.id;
    wx.switchTab({
      url: `/pages/category/category?categoryId=${categoryId}`
    });
  },

  goToDetail: function(e) {
    const gameId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/game-detail/game-detail?id=${gameId}`
    });
  },

  // 查看全部游戏
  viewAllGames: function() {
    wx.switchTab({
      url: '/pages/category/category'
    });
  },

  // 查看分类游戏
  viewCategoryGames: function(e) {
    const categoryId = e.currentTarget.dataset.id;
    wx.switchTab({
      url: `/pages/category/category?categoryId=${categoryId}`
    });
  },

  onShareAppMessage: function () {
    return {
      title: '聚会游戏库 - 多人游戏规则大全',
      path: '/pages/index/index'
    };
  }
});