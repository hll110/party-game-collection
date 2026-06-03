const gamesData = require('./data/games.js');
const env = require('./config/env.js');
const gameStore = require('./utils/game-store.js');

App({
  globalData: {
    userId: null,
    baseUrl: env.baseUrl,
    useLocalData: env.useLocalData,
    dataReady: false
  },

  onLaunch() {
    let userId = wx.getStorageSync('userId');
    if (!userId) {
      userId = 'u-' + Date.now().toString(36);
      wx.setStorageSync('userId', userId);
    }
    this.globalData.userId = userId;
    this.loadGames();
  },

  loadGames() {
    if (this.globalData.useLocalData) {
      this._applyData(gamesData.games, gamesData.categories);
      return;
    }

    wx.request({
      url: `${this.globalData.baseUrl}/games`,
      method: 'GET',
      success: (res) => {
        if (res.statusCode === 200 && res.data && res.data.games) {
          this._applyData(res.data.games, res.data.categories || gamesData.categories);
        } else {
          this._applyData(gamesData.games, gamesData.categories);
        }
      },
      fail: () => {
        this._applyData(gamesData.games, gamesData.categories);
      }
    });
  },

  _applyData(games, categories) {
    gameStore.init(games, categories);
    this.globalData.dataReady = true;
    if (this._readyCallback) {
      this._readyCallback();
      this._readyCallback = null;
    }
  },

  /** 数据就绪后执行（已就绪则立即执行） */
  whenReady(callback) {
    if (gameStore.isReady()) {
      callback();
    } else {
      this._readyCallback = callback;
      gameStore.subscribe(() => {
        if (this._readyCallback) {
          this._readyCallback();
          this._readyCallback = null;
        }
      });
    }
  },

  getGameById(id) {
    return gameStore.getGameById(id);
  },

  searchGames(keyword) {
    return gameStore.searchGames(keyword);
  }
});
