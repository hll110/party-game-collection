# 聚会游戏库 (Party Game Collection)

一个微信小程序，提供多人聚会游戏规则大全，包含桌游、喝酒游戏、卡牌游戏、户外游戏等分类。

## 功能特点

- 🎲 **游戏分类**: 桌游、喝酒游戏、卡牌游戏、户外游戏
- 📖 **详细规则**: 每个游戏包含完整规则说明、所需道具、游戏技巧
- 🔍 **搜索功能**: 按名称、描述、标签搜索游戏
- 📱 **微信小程序**: 无需下载，扫码即用
- 🔄 **离线可用**: 内置游戏数据，无需网络连接

## 游戏清单

### 桌游
1. **UNO** - 经典卡牌游戏
2. **狼人真言** - 社交推理游戏
3. **阿瓦隆** - 阵营对抗游戏

### 喝酒游戏
4. **小姐牌** - 经典喝酒游戏
5. **冲浪** - 反应速度游戏
6. **梦幻扎金花** - 心理博弈游戏

### 卡牌游戏
7. **谁是卧底** - 语言描述游戏
8. **害你在心口难开** - 惩罚诱导游戏

### 户外游戏
9. **真心话大冒险** - 经典聚会游戏
10. **抢凳子** - 派对运动游戏

## 技术栈

### 前端 (微信小程序)
- WXML/WXSS/JavaScript
- 微信小程序API
- 本地存储

### 后端 (Flask API)
- Python Flask
- Flask-CORS
- RESTful API

## 项目结构

```
party-game-collection/
├── miniprogram/              # 微信小程序前端
│   ├── pages/
│   │   ├── index/           # 首页
│   │   ├── category/        # 分类页
│   │   └── game-detail/     # 游戏详情页
│   ├── utils/               # 工具函数
│   ├── images/              # 图标资源
│   ├── app.js               # 小程序入口
│   ├── app.json             # 小程序配置
│   └── app.wxss             # 全局样式
├── server/                   # Flask后端
│   ├── app.py               # Flask应用
│   ├── requirements.txt     # Python依赖
│   ├── Dockerfile           # Docker配置
│   ├── static/              # 静态资源
│   └── templates/           # 模板文件
├── project.config.json       # 微信项目配置
├── package.json              # 项目元数据
├── start.sh                  # 启动脚本
└── README.md                 # 项目文档
```

## 快速开始

### 1. 启动后端服务

```bash
# 方法1: 使用启动脚本
./start.sh

# 方法2: 手动启动
cd server
pip install -r requirements.txt
python3 app.py
```

后端服务将在 http://localhost:9090 启动

### 2. 配置微信小程序

1. 下载并安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 打开微信开发者工具
3. 选择“导入项目”
4. 项目目录选择 `miniprogram` 目录
5. 填入AppID（测试可使用 `wxAppId`）
6. 点击“编译”

### 3. 测试API

```bash
# 测试后端API
curl http://localhost:9090/api/health
curl http://localhost:9090/api/games
curl http://localhost:9090/api/categories
```

## API文档

### 基础端点

| 端点 | 方法 | 描述 |
|------|------|------|
| `/` | GET | API信息 |
| `/api/health` | GET | 健康检查 |
| `/api/games` | GET | 获取所有游戏 |
| `/api/games/:id` | GET | 获取单个游戏详情 |
| `/api/categories` | GET | 获取所有分类 |
| `/api/categories/:id/games` | GET | 获取分类下的游戏 |
| `/api/search?q=keyword` | GET | 搜索游戏 |

### 查询参数

- `categoryId`: 按分类筛选
- `search`: 按关键词搜索
- `q`: 搜索关键词（用于搜索端点）

## 开发指南

### 添加新游戏

1. 编辑 `server/app.py` 中的 `GAMES_DATA` 数组
2. 添加游戏对象，包含以下字段：
   - `id`: 唯一ID
   - `name`: 游戏名称
   - `categoryId`: 分类ID（1-4）
   - `players`: 人数范围
   - `duration`: 游戏时长
   - `difficulty`: 难度等级
   - `description`: 游戏描述
   - `rules`: 游戏规则（换行分隔）
   - `materials`: 所需道具数组
   - `tips`: 游戏技巧
   - `tags`: 标签数组

### 添加新分类

1. 编辑 `server/app.py` 中的 `CATEGORIES_DATA` 数组
2. 编辑 `miniprogram/app.js` 中的 `categories` 数组

### 自定义样式

- 全局样式: `miniprogram/app.wxss`
- 页面样式: 对应页面目录下的 `.wxss` 文件

## 部署

### Docker部署

```bash
cd server
docker build -t party-game-collection .
docker run -d -p 9090:9090 party-game-collection
```

### 生产环境

1. 修改 `app.js` 中的 `baseUrl` 为实际API地址
2. 在微信后台配置服务器域名
3. 上传小程序代码并提交审核

## 注意事项

1. **微信限制**: 小程序网络请求必须使用HTTPS（开发阶段可关闭域名校验）
2. **数据存储**: 当前使用内存存储，生产环境建议使用数据库
3. **跨域问题**: 已配置CORS，支持跨域请求
4. **图标资源**: 使用PIL生成简单图标，可替换为自定义图标

## 贡献

欢迎提交Issue和Pull Request，添加更多游戏规则！

## 许可证

MIT License

## 联系方式

- 项目地址: https://github.com/hll110/party-game-collection
- 问题反馈: 创建GitHub Issue

---

**聚会游戏库** - 让每次聚会都充满乐趣! 🎉