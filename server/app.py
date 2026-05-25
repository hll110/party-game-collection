from flask import Flask, jsonify, request
from flask_cors import CORS
import json
import os

app = Flask(__name__)
CORS(app)  # 允许跨域请求

# 游戏数据
GAMES_DATA = [
    # 桌游类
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
    },
    {
        "id": 2,
        "name": "狼人真言",
        "categoryId": 1,
        "players": "6-12人",
        "duration": "20-40分钟",
        "difficulty": "中等",
        "description": "社交推理游戏，玩家分为狼人、村民阵营，通过发言和投票找出狼人。",
        "rules": "1. 角色分配：狼人、预言家、女巫、猎人、村民\n2. 夜间：狼人睁眼选择猎杀目标，预言家查验身份\n3. 白天：全员发言，投票放逐可疑玩家\n4. 胜利条件：狼人全灭或村民全灭",
        "materials": ["狼人杀卡牌或APP"],
        "tips": "发言要有逻辑，观察微表情，狼人需要团队配合",
        "tags": ["社交", "推理", "角色扮演"]
    },
    {
        "id": 3,
        "name": "阿瓦隆",
        "categoryId": 1,
        "players": "5-10人",
        "duration": "30-60分钟",
        "difficulty": "困难",
        "description": "阵营对抗游戏，好人方完成任务，坏人方破坏任务，通过投票组建队伍。",
        "rules": "1. 角色：梅林、派西维尔、好人、莫德雷德、刺客、坏人\n2. 游戏分5轮，每轮需完成任务\n3. 领袖提议任务队伍，全员投票是否同意\n4. 任务成员秘密投票决定任务成功或失败\n5. 3次任务成功则好人胜，3次失败则坏人胜\n6. 坏人可刺杀梅林逆转胜负",
        "materials": ["阿瓦隆桌游一套"],
        "tips": "好人要隐藏梅林身份，坏人要伪装好人，注意投票模式",
        "tags": ["阵营", "推理", "策略"]
    },
    # 喝酒游戏类
    {
        "id": 4,
        "name": "小姐牌",
        "categoryId": 2,
        "players": "3-10人",
        "duration": "20-40分钟",
        "difficulty": "简单",
        "description": "经典喝酒游戏，通过抽牌决定喝酒惩罚，适合活跃气氛。",
        "rules": "1. 准备扑克牌，去掉大小王\n2. 洗牌后背面朝上放置\n3. 玩家轮流抽牌，根据牌面喝酒：\n   A: 任意指定一人喝酒\n   2: 你喝\n   3: 左边人喝\n   4: 右边人喝\n   5: 全体喝\n   6: 自己喝\n   7: 逢7过（7、17、27...）\n   8: 厕所牌（可去厕所）\n   9: 自己喝\n   10: 社交达人（所有人喝）\n   J: 左边人喝\n   Q: 右边人喝\n   K: 制定规则牌（制定一条新规则）",
        "materials": ["扑克牌一副", "酒杯若干"],
        "tips": "适量饮酒，可准备饮料代替，注意安全",
        "tags": ["喝酒", "派对", "简单"]
    },
    {
        "id": 5,
        "name": "冲浪",
        "categoryId": 2,
        "players": "4-8人",
        "duration": "15-30分钟",
        "difficulty": "简单",
        "description": "考验反应速度的喝酒游戏，失误者喝酒。",
        "rules": "1. 玩家围坐，准备一个杯子和骰子\n2. 按顺序进行，每人有三个选择：\n   a) 将杯子传给下一个人\n   b) 将杯子传给自己（反向）\n   c) 将杯子放到桌子中央（冲浪）\n3. 如果选择冲浪，下一个人必须继续冲浪\n4. 如果有人做错动作或犹豫过久，喝酒\n5. 连续冲浪次数越多，节奏越快",
        "materials": ["杯子一个", "骰子一个（可选）"],
        "tips": "保持节奏，集中注意力，失误者喝酒",
        "tags": ["喝酒", "反应", "节奏"]
    },
    {
        "id": 6,
        "name": "梦幻扎金花",
        "categoryId": 2,
        "players": "3-6人",
        "duration": "20-40分钟",
        "difficulty": "中等",
        "description": "结合扎金花规则和喝酒惩罚的游戏，考验心理博弈。",
        "rules": "1. 每人发3张牌，牌面朝下\n2. 游戏分为下注和比牌阶段\n3. 下注阶段：玩家可选择跟注、加注、看牌、弃牌\n4. 比牌阶段：剩余玩家比较牌型大小\n5. 牌型从大到小：豹子>顺金>金花>顺子>对子>单牌\n6. 输家喝酒，赢家可指定他人喝酒",
        "materials": ["扑克牌一副", "筹码或记分纸"],
        "tips": "学会观察对手表情，合理下注，适时弃牌",
        "tags": ["喝酒", "卡牌", "心理博弈"]
    },
    # 卡牌游戏类
    {
        "id": 7,
        "name": "谁是卧底",
        "categoryId": 3,
        "players": "5-10人",
        "duration": "15-30分钟",
        "difficulty": "简单",
        "description": "语言描述游戏，平民描述相同词语，卧底描述相近词语，找出卧底。",
        "rules": "1. 所有玩家拿到一个词语，其中一人词语不同（卧底）\n2. 每人轮流用一句话描述自己的词语（不能直接说出词语）\n3. 每轮投票选出最可疑的玩家\n4. 被投票最多的玩家出局，若是卧底则游戏结束\n5. 若出局的是平民，游戏继续\n6. 卧底存活到最后2人时卧底胜",
        "materials": ["词语卡片或APP"],
        "tips": "描述要模糊但贴切，观察他人描述矛盾之处",
        "tags": ["语言", "推理", "社交"]
    },
    {
        "id": 8,
        "name": "害你在心口难开",
        "categoryId": 3,
        "players": "3-8人",
        "duration": "20-30分钟",
        "difficulty": "简单",
        "description": "惩罚游戏，每人头上贴一个不能做或说的动作/词语，触发者喝酒。",
        "rules": "1. 每人写一个禁忌词/动作在纸条上\n2. 纸条贴在他人额头上，自己看不到\n3. 游戏中需诱导他人触发禁忌\n4. 触发禁忌者喝酒，并换新纸条\n5. 可以通过提问猜测自己头上的禁忌",
        "materials": ["纸条", "笔", "胶带"],
        "tips": "自然诱导，不要过于明显，观察他人反应",
        "tags": ["惩罚", "诱导", "派对"]
    },
    # 户外游戏类
    {
        "id": 9,
        "name": "真心话大冒险",
        "categoryId": 4,
        "players": "3-10人",
        "duration": "30-60分钟",
        "difficulty": "简单",
        "description": "经典聚会游戏，通过转瓶子选择玩家，选择真心话或大冒险。",
        "rules": "1. 玩家围坐，中间放置瓶子\n2. 转动瓶子，瓶口指向的玩家被选中\n3. 选中者选择真心话或大冒险\n4. 真心话：回答一个私人问题\n5. 大冒险：完成一个指定任务\n6. 拒绝回答或完成任务者喝酒",
        "materials": ["瓶子", "真心话问题列表", "大冒险任务列表"],
        "tips": "问题/任务要适度，尊重他人隐私和界限",
        "tags": ["户外", "社交", "经典"]
    },
    {
        "id": 10,
        "name": "抢凳子",
        "categoryId": 4,
        "players": "5-15人",
        "duration": "15-30分钟",
        "difficulty": "简单",
        "description": "经典派对游戏，音乐停止时抢凳子，没凳子者淘汰。",
        "rules": "1. 准备比人数少一个的凳子围成圈\n2. 音乐响起时玩家围着凳子走\n3. 音乐停止时抢凳子坐下\n4. 没抢到凳子者淘汰\n5. 每轮减少一个凳子，直到最后一人\n6. 最后剩余者获胜",
        "materials": ["凳子若干", "音乐播放设备"],
        "tips": "保持节奏感，观察他人位置，快速反应",
        "tags": ["户外", "运动", "派对"]
    }
]

# 游戏分类数据
CATEGORIES_DATA = [
    {"id": 1, "name": "桌游", "icon": "🎲"},
    {"id": 2, "name": "喝酒游戏", "icon": "🍺"},
    {"id": 3, "name": "卡牌游戏", "icon": "🃏"},
    {"id": 4, "name": "户外游戏", "icon": "🏃"}
]

@app.route('/')
def index():
    return jsonify({
        "message": "聚会游戏库API服务",
        "version": "1.0.0",
        "endpoints": [
            "/api/games",
            "/api/games/<id>",
            "/api/categories",
            "/api/health"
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
    
    return jsonify(games)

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
    return jsonify(CATEGORIES_DATA)

@app.route('/api/categories/<int:category_id>/games', methods=['GET'])
def get_games_by_category(category_id):
    """获取指定分类的游戏"""
    games = [g for g in GAMES_DATA if g['categoryId'] == category_id]
    return jsonify(games)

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
    
    return jsonify(results)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=9090, debug=True)