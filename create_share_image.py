#!/usr/bin/env python3
"""生成分享背景图"""

from PIL import Image, ImageDraw, ImageFont
import os

def create_share_image():
    """创建分享背景图"""
    width, height = 500, 400
    img = Image.new('RGB', (width, height), color=(99, 102, 241))
    draw = ImageDraw.Draw(img)
    
    # 绘制渐变效果
    for y in range(height):
        r = int(99 + (139 - 99) * y / height)
        g = int(102 + (92 - 102) * y / height)
        b = int(241 + (246 - 241) * y / height)
        draw.line([(0, y), (width, y)], fill=(r, g, b))
    
    # 绘制文字
    try:
        # 尝试使用系统字体
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
    except:
        # 使用默认字体
        font = ImageFont.load_default()
    
    text = "聚会游戏库"
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    
    x = (width - text_width) // 2
    y = (height - text_height) // 2 - 30
    
    # 绘制文字阴影
    draw.text((x+2, y+2), text, font=font, fill=(0, 0, 0, 128))
    # 绘制文字
    draw.text((x, y), text, font=font, fill=(255, 255, 255))
    
    # 绘制副标题
    try:
        small_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 20)
    except:
        small_font = ImageFont.load_default()
    
    subtitle = "多人聚会游戏规则大全"
    bbox = draw.textbbox((0, 0), subtitle, font=small_font)
    sub_width = bbox[2] - bbox[0]
    
    x = (width - sub_width) // 2
    y = y + text_height + 20
    
    draw.text((x, y), subtitle, font=small_font, fill=(255, 255, 255, 200))
    
    # 绘制装饰图标
    icons = ["🎲", "🍺", "🃏", "🏃"]
    icon_positions = [(100, 250), (200, 250), (300, 250), (400, 250)]
    
    for icon, pos in zip(icons, icon_positions):
        # 简单绘制圆形作为图标背景
        draw.ellipse([pos[0]-20, pos[1]-20, pos[0]+20, pos[1]+20], 
                    fill=(255, 255, 255, 100), outline=(255, 255, 255, 200))
    
    # 保存图片
    save_path = '/opt/Project/party-game-collection/miniprogram/images/share-bg.png'
    img.save(save_path, 'PNG')
    print(f'Share image created: {save_path}')

if __name__ == '__main__':
    create_share_image()