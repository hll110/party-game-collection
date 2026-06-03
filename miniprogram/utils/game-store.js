/**
 * 游戏数据缓存层：启动时 enrich 一次，查询 O(1)，减少页面重复计算
 */
const { enrichCategories, enrichGames } = require('./theme.js');

const STORAGE = {
  FAVORITES: 'favoriteGameIds',
  HISTORY: 'gameViewHistory'
};

const state = {
  ready: false,
  enrichedGames: [],
  enrichedCategories: [],
  gameMap: {},
  listeners: []
};

function notify() {
  state.listeners.forEach((fn) => {
    try {
      fn(state.enrichedGames);
    } catch (e) {
      console.warn('game-store listener error', e);
    }
  });
}

function init(rawGames, rawCategories) {
  if (!rawGames || !rawGames.length) return false;

  state.enrichedGames = enrichGames(rawGames, rawCategories);
  state.enrichedCategories = enrichCategories(rawCategories, rawGames);
  state.gameMap = {};
  state.enrichedGames.forEach((g) => {
    state.gameMap[g.id] = g;
  });
  state.ready = true;
  notify();
  return true;
}

function isReady() {
  return state.ready;
}

function subscribe(fn) {
  if (typeof fn !== 'function') return () => {};
  state.listeners.push(fn);
  if (state.ready) fn(state.enrichedGames);
  return () => {
    state.listeners = state.listeners.filter((f) => f !== fn);
  };
}

function getAllGames() {
  return state.enrichedGames;
}

function getCategories() {
  return state.enrichedCategories;
}

function getGameById(id) {
  return state.gameMap[id] || null;
}

function searchGames(keyword) {
  if (!keyword) return state.enrichedGames;
  const key = keyword.toLowerCase();
  return state.enrichedGames.filter(
    (g) =>
      g.name.toLowerCase().includes(key) ||
      g.description.toLowerCase().includes(key) ||
      g.tags.some((t) => t.toLowerCase().includes(key))
  );
}

function filterGames({ categoryId = 0, keyword = '', sortBy = 'default' } = {}) {
  let list = state.enrichedGames;
  if (categoryId) list = list.filter((g) => g.categoryId === categoryId);
  if (keyword) {
    const key = keyword.toLowerCase();
    list = list.filter(
      (g) =>
        g.name.toLowerCase().includes(key) ||
        g.description.toLowerCase().includes(key) ||
        g.tags.some((t) => t.toLowerCase().includes(key))
    );
  }
  return sortGames(list, sortBy);
}

const DIFF_ORDER = { easy: 0, medium: 1, hard: 2 };

function sortGames(list, sortBy) {
  const arr = [...list];
  switch (sortBy) {
    case 'name':
      return arr.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
    case 'difficulty':
      return arr.sort(
        (a, b) =>
          (DIFF_ORDER[a.difficultyLevel] || 1) - (DIFF_ORDER[b.difficultyLevel] || 1)
      );
    case 'players':
      return arr.sort((a, b) => a.players.localeCompare(b.players, 'zh-CN'));
    default:
      return arr.sort((a, b) => b.id - a.id);
  }
}

function getHotGames(count = 8) {
  return sortGames(state.enrichedGames, 'default').slice(0, count);
}

function getRelatedGames(gameId, count = 4) {
  const game = getGameById(gameId);
  if (!game) return [];
  return state.enrichedGames
    .filter((g) => g.categoryId === game.categoryId && g.id !== gameId)
    .slice(0, count);
}

function parseRules(rulesText) {
  if (!rulesText) return [];
  return rulesText
    .split('\n')
    .map((r) => r.replace(/^\d+[\.\、\)]\s*/, '').trim())
    .filter(Boolean);
}

/* —— 收藏 —— */
function getFavoriteIds() {
  return wx.getStorageSync(STORAGE.FAVORITES) || [];
}

function isFavorite(id) {
  return getFavoriteIds().includes(id);
}

function toggleFavorite(id) {
  let ids = getFavoriteIds();
  const exists = ids.includes(id);
  if (exists) {
    ids = ids.filter((i) => i !== id);
  } else {
    ids = [id, ...ids.filter((i) => i !== id)].slice(0, 50);
  }
  wx.setStorageSync(STORAGE.FAVORITES, ids);
  return !exists;
}

function getFavoriteGames() {
  const ids = getFavoriteIds();
  return ids.map((id) => getGameById(id)).filter(Boolean);
}

/* —— 浏览历史 —— */
function addHistory(id) {
  let ids = wx.getStorageSync(STORAGE.HISTORY) || [];
  ids = [id, ...ids.filter((i) => i !== id)].slice(0, 20);
  wx.setStorageSync(STORAGE.HISTORY, ids);
}

function getHistoryGames(limit = 6) {
  const ids = wx.getStorageSync(STORAGE.HISTORY) || [];
  return ids.slice(0, limit).map((id) => getGameById(id)).filter(Boolean);
}

module.exports = {
  init,
  isReady,
  subscribe,
  getAllGames,
  getCategories,
  getGameById,
  searchGames,
  filterGames,
  sortGames,
  getHotGames,
  getRelatedGames,
  parseRules,
  getFavoriteIds,
  isFavorite,
  toggleFavorite,
  getFavoriteGames,
  addHistory,
  getHistoryGames
};
