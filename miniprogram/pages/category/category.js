// pages/category/category.js
const app = getApp();

Page({
  data: {
    categories: [],
    filteredGames: [],
    activeCategory: 0, // 0表示全部
    gamesCount: 0,
    newGamesCount: 0,
    page: 1,
    pageSize: 10,
    hasMore: true,
    isLoading: false,
    allGames: []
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
    
    // 保存所有游戏
    this.setData({ allGames: processedGames });
    
    // 根据当前选中的分类筛选
    let filteredGames = processedGames;
    if (this.data.activeCategory !== 0) {
      filteredGames = processedGames.filter(game => game.categoryId === this.data.activeCategory);
    }
    
    // 计算统计数据
    const gamesCount = processedGames.length;
    // 简单计算：假设ID大的游戏是最近添加的
    const newGamesCount = processedGames.filter(game => game.id > gamesCount - 10).length;
    
    // 重置分页
    this.setData({
      page: 1,
      hasMore: true,
      gamesCount: gamesCount,
      newGamesCount: newGamesCount
    });
    
    // 加载第一页
    this.loadMoreGames();
  },

  loadMoreGames: function() {
    if (this.data.isLoading || !this.data.hasMore) return;
    
    this.setData({ isLoading: true });
    
    const { allGames, activeCategory, page, pageSize } = this.data;
    
    // 筛选游戏
    let filteredGames = allGames;
    if (activeCategory !== 0) {
      filteredGames = allGames.filter(game => game.categoryId === activeCategory);
    }
    
    // 分页
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const pageGames = filteredGames.slice(start, end);
    
    // 合并游戏列表
    const currentGames = this.data.filteredGames;
    const newGames = page === 1 ? pageGames : [...currentGames, ...pageGames];
    
    // 更新数据
    this.setData({
      filteredGames: newGames,
      page: page + 1,
      hasMore: end < filteredGames.length,
      isLoading: false
    });
  },

  filterAll: function() {
    this.setData({ 
      activeCategory: 0,
      filteredGames: [],
      page: 1,
      hasMore: true
    });
    this.loadMoreGames();
  },

  filterByCategory: function(e) {
    const categoryId = e.currentTarget.dataset.id;
    this.setData({ 
      activeCategory: categoryId,
      filteredGames: [],
      page: 1,
      hasMore: true
    });
    this.loadMoreGames();
  },

  goToDetail: function(e) {
    const gameId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/game-detail/game-detail?id=${gameId}`
    });
  },

  onReachBottom: function() {
    // 触底加载更多
    this.loadMoreGames();
  },

  onPullDownRefresh: function() {
    // 下拉刷新
    this.setData({
      filteredGames: [],
      page: 1,
      hasMore: true
    });
    this.loadMoreGames();
    wx.stopPullDownRefresh();
  },

  onShareAppMessage: function () {
    return {
      title: '聚会游戏库 - 多人游戏规则大全',
      path: '/pages/category/category'
    };
  }
});