from flask import Flask, jsonify, request
from flask_cors import CORS
import json
import os

app = Flask(__name__)
CORS(app)  # 允许跨域请求

# 数据文件路径
DATA_FILE = os.path.join(os.path.dirname(__file__), '..', 'games_data.json')

def load_games_data():
    """从JSON文件加载游戏数据"""
    try:
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            data = json.load(f)
            return data.get('categories', []), data.get('games', [])
    except FileNotFoundError:
        print(f"警告: 数据文件 {DATA_FILE} 不存在，使用默认数据")
        return get_default_data()
    except Exception as e:
        print(f"警告: 加载数据文件失败: {e}，使用默认数据")
        return get_default_data()

def get_default_data():
    """返回默认数据（如果文件加载失败）"""
    categories = [
        {"id": 1, "name": "桌游", "icon": "🎲"},
        {"id": 2, "name": "喝酒游戏", "icon": "🍺"},
        {"id": 3, "name": "卡牌游戏", "icon": "🃏"},
        {"id": 4, "name": "户外游戏", "icon": "🏃"}
    ]
    
    games = [
        {
            "id": 1,
            "name": "UNO",
            "categoryId": 1,
            "players": "2-10人",
            "duration": "15-30分钟",
            "difficulty": "简单",
            "description": "经典卡牌游戏，通过匹配颜色或数字出牌，最先出完手牌者获胜。",
            "rules": "1. 每人发7张牌\n2. 翻开牌堆顶牌作为起始牌\n3. 出牌需匹配颜色或数字\n4. 功能牌：跳过、反转、+2、+4、变色\n5. 当手牌剩一张时需喊\"UNO\"\n6. 最先出完手牌者获胜",
            "materials": ["UNO牌一副"],
            "tips": "保留功能牌关键时刻使用，注意观察对手手牌数量",
            "tags": ["经典", "卡牌", "策略"]
        }
    ]
    
    return categories, games

# 加载数据
CATEGORIES_DATA, GAMES_DATA = load_games_data()

@app.route('/')
def index():
    return jsonify({
        "message": "聚会游戏库API服务",
        "version": "1.0.0",
        "total_games": len(GAMES_DATA),
        "total_categories": len(CATEGORIES_DATA),
        "endpoints": [
            "/api/games",
            "/api/games/<id>",
            "/api/categories",
            "/api/health",
            "/api/search",
            "/api/stats"
        ]
    })

@app.route('/api/health')
def health():
    return jsonify({'status': 'ok', 'message': '服务正常运行'})

@app.route('/api/games', methods=['GET'])
def get_games():
    """获取所有游戏列表"""
    # 支持分类筛选
    category_id = request.args.get('categoryId')
    search_key = request.args.get('search')
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    
    games = GAMES_DATA.copy()
    
    if category_id:
        try:
            category_id = int(category_id)
            games = [g for g in games if g['categoryId'] == category_id]
        except ValueError:
            pass
    
    if search_key:
        search_key = search_key.lower()
        games = [g for g in games if 
                 search_key in g['name'].lower() or
                 search_key in g['description'].lower() or
                 any(search_key in tag.lower() for tag in g['tags'])]
    
    # 分页
    total = len(games)
    start = (page - 1) * per_page
    end = start + per_page
    paginated_games = games[start:end]
    
    return jsonify({
        "games": paginated_games,
        "total": total,
        "page": page,
        "per_page": per_page,
        "total_pages": (total + per_page - 1) // per_page
    })

@app.route('/api/games/<int:game_id>', methods=['GET'])
def get_game(game_id):
    """获取单个游戏详情"""
    game = next((g for g in GAMES_DATA if g['id'] == game_id), None)
    if game:
        return jsonify(game)
    return jsonify({'error': '游戏不存在'}), 404

@app.route('/api/categories', methods=['GET'])
def get_categories():
    """获取所有游戏分类"""
    # 为每个分类添加游戏数量
    categories_with_count = []
    for category in CATEGORIES_DATA:
        count = len([g for g in GAMES_DATA if g['categoryId'] == category['id']])
        category_with_count = category.copy()
        category_with_count['count'] = count
        categories_with_count.append(category_with_count)
    
    return jsonify(categories_with_count)

@app.route('/api/categories/<int:category_id>/games', methods=['GET'])
def get_games_by_category(category_id):
    """获取指定分类的游戏"""
    games = [g for g in GAMES_DATA if g['categoryId'] == category_id]
    return jsonify({
        "games": games,
        "total": len(games),
        "category_id": category_id
    })

@app.route('/api/search', methods=['GET'])
def search_games():
    """搜索游戏"""
    query = request.args.get('q', '').lower()
    if not query:
        return jsonify([])
    
    results = [g for g in GAMES_DATA if 
               query in g['name'].lower() or
               query in g['description'].lower() or
               any(query in tag.lower() for tag in g['tags'])]
    
    return jsonify({
        "results": results,
        "total": len(results),
        "query": query
    })

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """获取统计信息"""
    # 按分类统计
    category_stats = {}
    for category in CATEGORIES_DATA:
        count = len([g for g in GAMES_DATA if g['categoryId'] == category['id']])
        category_stats[category['name']] = count
    
    # 按难度统计
    difficulty_stats = {}
    for game in GAMES_DATA:
        difficulty = game.get('difficulty', '未知')
        difficulty_stats[difficulty] = difficulty_stats.get(difficulty, 0) + 1
    
    # 按玩家数量统计
    player_stats = {}
    for game in GAMES_DATA:
        players = game.get('players', '未知')
        player_stats[players] = player_stats.get(players, 0) + 1
    
    return jsonify({
        "total_games": len(GAMES_DATA),
        "total_categories": len(CATEGORIES_DATA),
        "category_stats": category_stats,
        "difficulty_stats": difficulty_stats,
        "player_stats": player_stats
    })

@app.route('/api/random', methods=['GET'])
def get_random_games():
    """获取随机游戏推荐"""
    import random
    count = request.args.get('count', 5, type=int)
    count = min(count, len(GAMES_DATA))
    
    random_games = random.sample(GAMES_DATA, count)
    return jsonify({
        "games": random_games,
        "count": count
    })

if __name__ == '__main__':
    print(f"加载游戏数据: {len(GAMES_DATA)}个游戏")
    print(f"加载分类数据: {len(CATEGORIES_DATA)}个分类")
    app.run(host='0.0.0.0', port=9090, debug=True)