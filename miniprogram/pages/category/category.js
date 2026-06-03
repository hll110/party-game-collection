const gameStore = require('../../utils/game-store.js');
const nav = require('../../utils/nav.js');
const { debounce } = require('../../utils/common.js');

const SORT_OPTIONS = [
  { key: 'default', label: '综合' },
  { key: 'name', label: '名称' },
  { key: 'difficulty', label: '难度' }
];

Page({
  data: {
    loading: true,
    categories: [],
    filteredGames: [],
    activeCategory: 0,
    showFavoritesOnly: false,
    sortBy: 'default',
    sortOptions: SORT_OPTIONS,
    gamesCount: 0,
    searchKey: '',
    searchFocus: false,
    page: 1,
    pageSize: 15,
    hasMore: true,
    isLoading: false
  },

  onLoad(options) {
    if (options.categoryId) {
      this.setData({ activeCategory: parseInt(options.categoryId, 10) });
    }
    this._debouncedSearch = debounce(() => this.resetAndLoad(), 280);
    this._unsub = gameStore.subscribe(() => this.bootstrap());
    if (!gameStore.isReady()) {
      this.setData({ loading: true });
    }
  },

  onUnload() {
    if (this._unsub) this._unsub();
  },

  onShow() {
    const pending = wx.getStorageSync('pendingCategoryId');
    if (pending !== '' && pending !== undefined && pending !== null) {
      wx.removeStorageSync('pendingCategoryId');
      if (pending === 'favorites') {
        this.setData({
          showFavoritesOnly: true,
          activeCategory: 0,
          searchKey: '',
          filteredGames: [],
          page: 1,
          hasMore: true
        });
      } else if (pending === 'all') {
        this.setData({
          showFavoritesOnly: false,
          activeCategory: 0,
          searchKey: '',
          filteredGames: [],
          page: 1,
          hasMore: true
        });
      } else {
        this.setData({
          showFavoritesOnly: false,
          activeCategory: parseInt(pending, 10) || 0,
          searchKey: '',
          filteredGames: [],
          page: 1,
          hasMore: true
        });
      }
      if (gameStore.isReady()) this.resetAndLoad();
    } else if (gameStore.isReady() && !this.data.filteredGames.length) {
      this.resetAndLoad();
    }
  },

  bootstrap() {
    if (!gameStore.isReady()) return;
    this.setData({
      loading: false,
      gamesCount: gameStore.getAllGames().length,
      categories: gameStore.getCategories()
    });
    this.resetAndLoad();
    wx.hideLoading();
  },

  getFilteredSource() {
    const { activeCategory, searchKey, sortBy, showFavoritesOnly } = this.data;

    if (showFavoritesOnly) {
      let list = gameStore.getFavoriteGames();
      if (searchKey) {
        const key = searchKey.toLowerCase();
        list = list.filter(
          (g) =>
            g.name.toLowerCase().includes(key) ||
            g.description.toLowerCase().includes(key)
        );
      }
      return gameStore.sortGames(list, sortBy);
    }

    return gameStore.filterGames({
      categoryId: activeCategory,
      keyword: searchKey,
      sortBy
    });
  },

  loadMoreGames() {
    if (this.data.isLoading || !this.data.hasMore) return;

    this.setData({ isLoading: true });

    const filtered = this.getFilteredSource();
    const { page, pageSize } = this.data;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const pageGames = filtered.slice(start, end);
    const current = page === 1 ? pageGames : this.data.filteredGames.concat(pageGames);

    this.setData({
      filteredGames: current,
      page: page + 1,
      hasMore: end < filtered.length,
      isLoading: false,
      loading: false
    });
  },

  resetAndLoad() {
    this.setData({
      filteredGames: [],
      page: 1,
      hasMore: true
    });
    this.loadMoreGames();
  },

  filterAll() {
    this.setData({ activeCategory: 0, showFavoritesOnly: false });
    this.resetAndLoad();
  },

  filterByCategory(e) {
    this.setData({
      activeCategory: e.currentTarget.dataset.id,
      showFavoritesOnly: false
    });
    this.resetAndLoad();
  },

  filterFavorites() {
    this.setData({ showFavoritesOnly: true, activeCategory: 0 });
    this.resetAndLoad();
  },

  changeSort(e) {
    const sortBy = e.currentTarget.dataset.key;
    if (sortBy === this.data.sortBy) return;
    this.setData({ sortBy });
    this.resetAndLoad();
  },

  onSearch(e) {
    this.setData({ searchKey: (e.detail.value || '').trim() });
    this._debouncedSearch();
  },

  onSearchFocus() {
    this.setData({ searchFocus: true });
  },

  onSearchBlur() {
    this.setData({ searchFocus: false });
  },

  clearSearch() {
    this.setData({ searchKey: '' });
    this.resetAndLoad();
  },

  onCardTouchStart(e) {
    nav.preloadDetail(e.currentTarget.dataset.id);
  },

  goToDetail(e) {
    nav.goGameDetail(e.currentTarget.dataset.id);
  },

  onReachBottom() {
    this.loadMoreGames();
  },

  onPullDownRefresh() {
    this.setData({ searchKey: '' });
    this.bootstrap();
    wx.stopPullDownRefresh();
  },

  onShareAppMessage() {
    return {
      title: '聚会游戏库 - 浏览全部分类',
      path: '/pages/category/category'
    };
  }
});
