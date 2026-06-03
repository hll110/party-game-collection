/**
 * 统一页面跳转：预加载 + 轻触感 + 防重复点击
 */
const gameStore = require('./game-store.js');

let navigating = false;
const PRELOAD_CACHE = {};

function haptic() {
  wx.vibrateShort({ type: 'light' }).catch(() => {});
}

function preloadDetail(gameId) {
  if (!gameId || PRELOAD_CACHE[gameId]) return;
  PRELOAD_CACHE[gameId] = true;
  if (wx.preloadPage) {
    wx.preloadPage({
      url: `/pages/game-detail/game-detail?id=${gameId}`
    }).catch(() => {});
  }
}

function goGameDetail(gameId, options = {}) {
  const id = parseInt(gameId, 10);
  if (!id || navigating) return;

  navigating = true;
  if (options.haptic !== false) haptic();

  gameStore.addHistory(id);

  wx.navigateTo({
    url: `/pages/game-detail/game-detail?id=${id}`,
    success: () => {
      setTimeout(() => {
        navigating = false;
      }, 300);
    },
    fail: () => {
      navigating = false;
      wx.showToast({ title: '打开失败', icon: 'none' });
    }
  });
}

function goCategory(categoryId) {
  haptic();
  if (categoryId === 'favorites') {
    wx.setStorageSync('pendingCategoryId', 'favorites');
  } else if (categoryId) {
    wx.setStorageSync('pendingCategoryId', categoryId);
  } else {
    wx.setStorageSync('pendingCategoryId', 'all');
  }
  wx.switchTab({ url: '/pages/category/category' });
}

function goFavorites() {
  goCategory('favorites');
}

module.exports = {
  preloadDetail,
  goGameDetail,
  goCategory,
  goFavorites,
  haptic
};
