#!/usr/bin/env python3
"""生成简单的图标文件"""

from PIL import Image, ImageDraw
import os

def create_icon(filename, color, active=False):
    """创建简单图标"""
    size = 81  # 微信小程序推荐尺寸
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    if active:
        # 激活状态：填充圆形
        draw.ellipse([10, 10, 70, 70], fill=color)
        # 内部图标颜色
        icon_color = (255, 255, 255)
    else:
        # 非激活状态：圆形边框
        draw.ellipse([10, 10, 70, 70], outline=color, width=3)
        icon_color = color
    
    # 根据文件名绘制不同图标
    if 'home' in filename:
        # 房子图标
        draw.polygon([40, 25, 25, 40, 25, 55, 55, 55, 55, 40], fill=icon_color)
        draw.rectangle([30, 45, 50, 55], fill=icon_color)
    elif 'category' in filename:
        # 分类图标（网格）
        draw.rectangle([25, 25, 35, 35], fill=icon_color)
        draw.rectangle([45, 25, 55, 35], fill=icon_color)
        draw.rectangle([25, 45, 35, 55], fill=icon_color)
        draw.rectangle([45, 45, 55, 55], fill=icon_color)
    
    # 保存图片
    img.save(filename, 'PNG')
    print(f'Created: {filename}')

def main():
    # 确保目录存在
    icon_dir = '/opt/Project/party-game-collection/miniprogram/images'
    os.makedirs(icon_dir, exist_ok=True)
    
    # 主题颜色
    primary_color = (99, 102, 241)  # #6366f1
    inactive_color = (148, 163, 184)  # #94a3b8
    
    # 创建图标
    create_icon(f'{icon_dir}/home.png', inactive_color, active=False)
    create_icon(f'{icon_dir}/home-active.png', primary_color, active=True)
    create_icon(f'{icon_dir}/category.png', inactive_color, active=False)
    create_icon(f'{icon_dir}/category-active.png', primary_color, active=True)
    
    print('All icons created successfully!')

if __name__ == '__main__':
    main()