const gameStore = require('../../utils/game-store.js');
const nav = require('../../utils/nav.js');

Page({
  data: {
    game: null,
    rules: [],
    relatedGames: [],
    isFavorite: false,
    rulesExpanded: true
  },

  onLoad(options) {
    this._gameId = parseInt(options.id, 10);
    this._unsub = gameStore.subscribe(() => this.renderDetail(this._gameId));
    if (gameStore.isReady()) {
      this.renderDetail(this._gameId);
    }
  },

  onUnload() {
    if (this._unsub) this._unsub();
  },

  renderDetail(gameId) {
    const game = gameStore.getGameById(gameId);
    if (!game) {
      wx.showToast({ title: '游戏不存在', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1200);
      return;
    }

    gameStore.addHistory(gameId);

    const rules = gameStore.parseRules(game.rules);
    const relatedGames = gameStore.getRelatedGames(gameId, 4);

    this.setData({
      game,
      rules,
      relatedGames,
      isFavorite: gameStore.isFavorite(gameId)
    });

    wx.setNavigationBarTitle({ title: game.name });
    wx.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#4f46e5'
    });
  },

  toggleFavorite() {
    const id = this.data.game.id;
    const isFavorite = gameStore.toggleFavorite(id);
    this.setData({ isFavorite });
    wx.showToast({
      title: isFavorite ? '已收藏' : '已取消收藏',
      icon: 'none',
      duration: 1200
    });
    nav.haptic();
  },

  copyRules() {
    const { game, rules } = this.data;
    if (!game) return;

    const text = [
      `【${game.name}】`,
      `人数：${game.players} | 时长：${game.duration} | 难度：${game.difficulty}`,
      '',
      game.description,
      '',
      '—— 游戏规则 ——',
      rules.map((r, i) => `${i + 1}. ${r}`).join('\n'),
      game.tips ? `\n技巧：${game.tips}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    wx.setClipboardData({
      data: text,
      success: () => {
        wx.showToast({ title: '规则已复制', icon: 'success' });
        nav.haptic();
      }
    });
  },

  onRelatedTouchStart(e) {
    nav.preloadDetail(e.currentTarget.dataset.id);
  },

  goToRelatedGame(e) {
    nav.goGameDetail(e.currentTarget.dataset.id);
  },

  onShareAppMessage() {
    const { game } = this.data;
    if (!game) {
      return { title: '聚会游戏库', path: '/pages/index/index' };
    }
    return {
      title: `${game.name} · 聚会游戏规则`,
      path: `/pages/game-detail/game-detail?id=${game.id}`,
      imageUrl: '/images/share-bg.png'
    };
  },

  onShareTimeline() {
    const { game } = this.data;
    if (!game) {
      return { title: '聚会游戏库 - 派对游戏规则大全' };
    }
    return {
      title: `${game.name} · 聚会游戏规则`,
      query: `id=${game.id}`,
      imageUrl: '/images/share-bg.png'
    };
  }
});
