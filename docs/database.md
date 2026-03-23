# 数据库结构文档

## 概述

本文档描述微信小程序408考研知识点管理系统的云数据库集合结构。

---

## 1. subjects（科目集合）

存储408考研的科目信息。

### 字段说明

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| subject_id | string | 是 | 科目唯一标识（业务ID） | "ds" |
| name | string | 是 | 科目名称 | "数据结构" |
| enName | string | 否 | 英文名称 | "Data Structure" |
| description | string | 否 | 科目描述 | "计算机考研408必考科目..." |
| order | number | 否 | 排序序号 | 1 |
| chapter_count | number | 否 | 章节数量 | 8 |
| knowledge_point_count | number | 否 | 知识点数量 | 0 |

### 示例文档

```json
{
  "subject_id": "ds",
  "name": "数据结构",
  "enName": "Data Structure",
  "description": "计算机考研408必考科目，包括线性表、栈队列、树与二叉树、图、查找与排序等核心内容",
  "order": 1,
  "chapter_count": 8,
  "knowledge_point_count": 0
}
```

---

## 2. chapters（章节集合）

存储各科目下的章节信息。

### 字段说明

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| chapter_id | string | 是 | 章节唯一标识（业务ID） | "ds-1" |
| subject_id | string | 是 | 所属科目ID（关联subjects） | "ds" |
| subject_name | string | 否 | 所属科目名称 | "数据结构" |
| chapter_number | number | 否 | 章节序号 | 1 |
| name | string | 是 | 章节名称 | "绪论" |
| order | number | 否 | 排序序号 | 1 |
| knowledge_point_count | number | 否 | 知识点数量 | 2 |
| is_free | boolean | 否 | 是否免费 | true |

### 示例文档

```json
{
  "chapter_id": "ds-1",
  "subject_id": "ds",
  "subject_name": "数据结构",
  "chapter_number": 1,
  "name": "绪论",
  "order": 1,
  "knowledge_point_count": 2,
  "is_free": true
}
```

---

## 3. knowledge_points（知识点目录集合）

存储章节下的知识点目录信息（不含详细内容）。

### 字段说明

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| kp_id | string | 是 | 知识点唯一标识（业务ID） | "kp-ds-1-1" |
| chapter_id | string | 是 | 所属章节ID（关联chapters） | "ds-1" |
| chapter_name | string | 否 | 所属章节名称 | "绪论" |
| subject_id | string | 是 | 所属科目ID | "ds" |
| subject_name | string | 否 | 所属科目名称 | "数据结构" |
| section_number | string | 否 | 节号（如1.1、1.2） | "1.1" |
| name | string | 是 | 知识点名称 | "数据结构的基本概念" |
| order | number | 否 | 排序序号 | 1 |
| content_id | string | 是 | 内容ID（关联knowledge_contents） | "content-kp-ds-1-1" |
| is_free | boolean | 否 | 是否免费 | true |

### 示例文档

```json
{
  "kp_id": "kp-ds-1-1",
  "chapter_id": "ds-1",
  "chapter_name": "绪论",
  "subject_id": "ds",
  "subject_name": "数据结构",
  "section_number": "1.1",
  "name": "数据结构的基本概念",
  "order": 1,
  "content_id": "content-kp-ds-1-1"
  "is_free": true
}
```

---

## 4. knowledge_contents（知识点内容集合）

存储知识点的详细内容（Word解析后的结构化数据）。

### 字段说明

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| content_id | string | 是 | 内容唯一标识（关联knowledge_points） | "content-kp-ds-1-1" |
| blocks | array | 是 | 内容块数组 | 见下方结构 |
| _openid | string | 系统自动 | 上传者OpenID | "o2nKX5SExIqMmn9pBXM032WeJKhE" |

### blocks数组元素结构

| 类型 | 字段 | 说明 |
|------|------|------|
| heading（标题） | type: "heading"<br>level: 1/2/3<br>content: "标题文本" | 一级/二级/三级标题 |
| paragraph（段落） | type: "paragraph"<br>content: "段落文本" | 正文段落 |
| image（图片） | type: "image"<br>src: "cloud://..."<br>name: "image1.png" | 图片，src为云存储文件ID |

### 示例文档

```json
{
  "content_id": "content-kp-ds-1-1",
  "blocks": [
    {
      "type": "heading",
      "level": 2,
      "content": "数据结构的基本概念"
    },
    {
      "type": "heading",
      "level": 3,
      "content": "数据结构三要素"
    },
    {
      "type": "paragraph",
      "content": "逻辑结构、存储结构和数据的运算。"
    },
    {
      "type": "paragraph",
      "content": "一般数据结构的课程都围绕着逻辑结构展开教学..."
    },
    {
      "type": "image",
      "src": "cloud://cloud1-xxx/ds/ds-1/content-kp-ds-1-1/image1.png",
      "name": "image1.png"
    },
    {
      "type": "heading",
      "level": 3,
      "content": "存储结构"
    },
    {
      "type": "paragraph",
      "content": "数据的存储结构是用计算机语言实现的逻辑结构..."
    }
  ],
  "_openid": "o2nKX5SExIqMmn9pBXM032WeJKhE"
}
```

---

## 集合关系图

```
subjects (科目)
    │
    ├── subject_id: "ds"
    │
    ▼
chapters (章节)
    │
    ├── chapter_id: "ds-1"
    ├── subject_id: "ds" ─────┐
    │                          │
    ▼                          │
knowledge_points (知识点目录)  │
    │                          │
    ├── kp_id: "kp-ds-1-1"     │
    ├── chapter_id: "ds-1" ────┤
    ├── subject_id: "ds" ──────┘
    ├── content_id: "content-kp-ds-1-1" ───┐
    │                                         │
    ▼                                         │
knowledge_contents (知识点内容)               │
    │                                         │
    ├── content_id: "content-kp-ds-1-1" ◄────┘
    └── blocks: [...]
```

---

## 关键关联字段总结

| 从集合 | 字段 | 关联到集合 | 字段 |
|--------|------|------------|------|
| chapters | subject_id | subjects | subject_id |
| knowledge_points | chapter_id | chapters | chapter_id |
| knowledge_points | subject_id | subjects | subject_id |
| knowledge_points | content_id | knowledge_contents | content_id |

---

## 图片存储路径说明

图片上传后存储在云存储的路径格式：

```
{subject_id}/{chapter_id}/{content_id}/{filename}
```

例如：
```
ds/ds-1/content-kp-ds-1-1/image1.png
```

---

## 注意事项

1. **业务ID vs _id**：系统中使用业务ID（如 subject_id、chapter_id）进行关联，而非 MongoDB 自动生成的 _id
2. **内容覆盖**：knowledge_contents 支持同名 content_id 内容覆盖（更新 blocks）
3. **图片引用**：blocks 中的图片 src 为云存储 fileID（cloud:// 格式）
