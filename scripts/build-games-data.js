/**
 * 从 games-catalog.js 生成 games_data.json 与 miniprogram/data/games.js
 * 运行: node scripts/build-games-data.js
 */
const fs = require('fs');
const path = require('path');
const { getCategories, getAllGames } = require('./games-catalog.js');
const GAME_ICONS = require('./game-icons.js');

const root = path.join(__dirname, '..');
const games = getAllGames().map((g) => {
  const meta = GAME_ICONS[g.id] || { icon: '🎮', iconBg: '#f1f5f9' };
  return { ...g, icon: meta.icon, iconBg: meta.iconBg };
});
const categories = getCategories();

const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
games.forEach((g) => counts[g.categoryId]++);
const expected = { 1: 30, 2: 30, 3: 20, 4: 20 };
Object.keys(expected).forEach((k) => {
  if (counts[k] !== expected[k]) {
    console.error(`分类 ${k} 数量应为 ${expected[k]}，实际 ${counts[k]}`);
    process.exit(1);
  }
});
if (games.length !== 100) {
  console.error('游戏总数必须为 100');
  process.exit(1);
}

const ids = games.map((g) => g.id).sort((a, b) => a - b);
for (let i = 1; i <= 100; i++) {
  if (ids[i - 1] !== i) {
    console.error(`缺少 id ${i}`);
    process.exit(1);
  }
}

const payload = { categories, games };
fs.writeFileSync(path.join(root, 'games_data.json'), JSON.stringify(payload, null, 2), 'utf8');

const jsContent = `/** 
 * 游戏数据模块
 * 自动生成，请勿手动修改
 * 运行 node scripts/build-games-data.js 重新生成
 * 游戏总数: ${games.length}
 * 分类总数: ${categories.length}
 */

const categories = ${JSON.stringify(categories, null, 2)};

const games = ${JSON.stringify(games, null, 2)};

module.exports = {
  categories,
  games
};
`;

fs.writeFileSync(path.join(root, 'miniprogram/data/games.js'), jsContent, 'utf8');

console.log('✓ games_data.json');
console.log('✓ miniprogram/data/games.js');
console.log(`  共 ${games.length} 款游戏 | 桌游 ${counts[1]} | 喝酒 ${counts[2]} | 卡牌 ${counts[3]} | 户外 ${counts[4]}`);
