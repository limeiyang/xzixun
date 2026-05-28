---
name: "docx-to-static-news"
description: "Convert docx news files to static HTML pages for X资讯网. Invoke when user wants to publish news from a docx document."
---

# Docx to Static News

这个 Skill 可以将 docx 格式的新闻文档转换为 X资讯网 的静态 HTML 页面，并自动更新所有相关页面。

## 使用方式

1. 将您的新闻保存为 docx 文件
2. 调用此 Skill，提供 docx 文件路径和新闻元数据（标题、作者、分类等）
3. Skill 会自动：
   - 读取并解析 docx 文件内容
   - 将新闻添加到 news-data.json
   - 重新生成所有静态页面（首页、分类页、文章详情页）

## 新闻元数据

需要提供以下信息：
- **标题**: 新闻标题
- **作者**: 作者或来源
- **分类**: 选择一个分类（politics-时政、economy-财经、technology-科技、sports-体育、entertainment-娱乐、society-社会）
- **发布时间**: 格式为 YYYY-MM-DD HH:MM（可选，默认为当前时间）
- **阅读量**: 数字（可选，默认为随机数）

## Docx 文件格式

Docx 文件中的内容将被转换为新闻正文，建议的格式：
- 第一段为新闻摘要
- 后续段落为正文内容
- 段落之间用空行分隔

## 依赖

此 Skill 依赖以下 Node.js 包：
- mammoth: 用于解析 docx 文件
