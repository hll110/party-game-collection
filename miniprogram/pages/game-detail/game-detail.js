// pages/game-detail/game-detail.js
const app = getApp();

Page({
  data: {
    game: null,
    rules: [],
    relatedGames: []
  },

  onLoad: function (options) {
    const gameId = parseInt(options.id);
    this.loadGameDetail(gameId);
  },

  loadGameDetail: function(gameId) {
    const that = this;
    
    // 确保游戏数据已加载
    if (app.globalData.games && app.globalData.games.length > 0) {
      this.processGameDetail(gameId);
    } else {
      // 等待数据加载
      wx.showLoading({ title: '加载中...' });
      
      // 设置数据加载回调
      app.gamesLoadedCallback = (games) => {
        that.processGameDetail(gameId);
        wx.hideLoading();
      };
      
      // 超时处理
      setTimeout(() => {
        wx.hideLoading();
        if (app.globalData.games && app.globalData.games.length > 0) {
          that.processGameDetail(gameId);
        } else {
          wx.showToast({
            title: '加载失败',
            icon: 'none'
          });
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        }
      }, 2000);
    }
  },

  processGameDetail: function(gameId) {
    const games = app.globalData.games;
    const categories = app.globalData.categories;
    
    const game = games.find(g => g.id === gameId);
    if (!game) {
      wx.showToast({
        title: '游戏不存在',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
      return;
    }
    
    // 添加分类名称
    const category = categories.find(c => c.id === game.categoryId);
    game.categoryName = category ? category.name : '未分类';
    
    // 解析规则文本为数组
    const rules = game.rules.split('\n').filter(rule => rule.trim());
    
    // 获取相关推荐（同分类的其他游戏）
    const relatedGames = games
      .filter(g => g.categoryId === game.categoryId && g.id !== game.id)
      .slice(0, 3)
      .map(g => {
        const cat = categories.find(c => c.id === g.categoryId);
        return {
          ...g,
          categoryName: cat ? cat.name : '未分类'
        };
      });
    
    this.setData({
      game: game,
      rules: rules,
      relatedGames: relatedGames
    });
    
    // 设置页面标题
    wx.setNavigationBarTitle({
      title: game.name
    });
  },

  shareGame: function() {
    const game = this.data.game;
    if (!game) return;
    
    // 调用微信分享
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  goToRelatedGame: function(e) {
    const gameId = e.currentTarget.dataset.id;
    wx.redirectTo({
      url: `/pages/game-detail/game-detail?id=${gameId}`
    });
  },

  onShareAppMessage: function () {
    const game = this.data.game;
    if (!game) {
      return {
        title: '聚会游戏库',
        path: '/pages/index/index'
      };
    }
    
    return {
      title: `${game.name} - 聚会游戏规则`,
      path: `/pages/game-detail/game-detail?id=${game.id}`,
      imageUrl: '/images/share-bg.png'
    };
  },

  onShareTimeline: function() {
    const game = this.data.game;
    if (!game) {
      return {
        title: '聚会游戏库 - 多人游戏规则大全'
      };
    }
    
    return {
      title: `${game.name} - 聚会游戏规则`,
      query: `id=${game.id}`,
      imageUrl: '/images/share-bg.png'
    };
  }
});