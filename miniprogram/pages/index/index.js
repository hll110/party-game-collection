const gameStore = require('../../utils/game-store.js');
const nav = require('../../utils/nav.js');
const { debounce } = require('../../utils/common.js');

/** 底部快捷直达的人气游戏 */
const QUICK_GAME_IDS = [1, 2, 11, 17, 8, 21, 26, 31];

Page({
  data: {
    loading: true,
    categories: [],
    hotGames: [],
    recentGames: [],
    historyGames: [],
    favoriteGames: [],
    quickGames: [],
    searchKey: '',
    searchFocus: false,
    allGames: [],
    totalCount: 0
  },

  onLoad() {
    this._debouncedSearch = debounce((key) => this.applySearch(key), 280);
    this._unsub = gameStore.subscribe(() => this.refresh());
    if (!gameStore.isReady()) {
      this.setData({ loading: true });
    }
  },

  onUnload() {
    if (this._unsub) this._unsub();
  },

  onShow() {
    if (gameStore.isReady()) {
      this.refreshHistoryAndFavorites();
    }
  },

  onPullDownRefresh() {
    this.refresh();
    wx.stopPullDownRefresh();
  },

  buildQuickGames() {
    return QUICK_GAME_IDS.map((id) => gameStore.getGameById(id)).filter(Boolean);
  },

  refresh() {
    if (!gameStore.isReady()) return;

    const all = gameStore.getAllGames();
    const searchKey = this.data.searchKey;
    const list = searchKey ? gameStore.searchGames(searchKey) : all;

    this.setData({
      loading: false,
      totalCount: all.length,
      categories: gameStore.getCategories(),
      allGames: list,
      hotGames: gameStore.getHotGames(8),
      recentGames: list.slice(0, 10),
      quickGames: this.buildQuickGames()
    });
    this.refreshHistoryAndFavorites();
    wx.hideLoading();
  },

  refreshHistoryAndFavorites() {
    this.setData({
      historyGames: gameStore.getHistoryGames(6),
      favoriteGames: gameStore.getFavoriteGames().slice(0, 6)
    });
  },

  onSearch(e) {
    const searchKey = (e.detail.value || '').trim();
    this.setData({ searchKey });
    this._debouncedSearch(searchKey);
  },

  applySearch(searchKey) {
    if (!gameStore.isReady()) return;
    const list = searchKey ? gameStore.searchGames(searchKey) : gameStore.getAllGames();
    this.setData({
      allGames: list,
      recentGames: list.slice(0, 10)
    });
  },

  onSearchFocus() {
    this.setData({ searchFocus: true });
  },

  onSearchBlur() {
    this.setData({ searchFocus: false });
  },

  clearSearch() {
    this.setData({ searchKey: '' });
    this.applySearch('');
  },

  onCardTouchStart(e) {
    nav.preloadDetail(e.currentTarget.dataset.id);
  },

  pickRandomGame() {
    const games = gameStore.getAllGames();
    if (!games.length) {
      wx.showToast({ title: '暂无游戏', icon: 'none' });
      return;
    }
    const game = games[Math.floor(Math.random() * games.length)];
    nav.goGameDetail(game.id);
  },

  goToDetail(e) {
    nav.goGameDetail(e.currentTarget.dataset.id);
  },

  viewAllGames() {
    nav.goCategory(0);
  },

  viewCategoryGames(e) {
    nav.goCategory(e.currentTarget.dataset.id);
  },

  viewFavorites() {
    nav.goFavorites();
  },

  onShareAppMessage() {
    return {
      title: '聚会游戏库 - 派对必备游戏规则',
      path: '/pages/index/index'
    };
  }
});
