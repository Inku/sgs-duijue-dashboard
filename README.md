# 三国杀·对决 武将对战数据看板

基于 [djol.inkuuu.com](https://djol.inkuuu.com/api/statistics/wujiang) 对战统计与 [duijue.wiki](https://duijue.wiki) 武将基础信息的交互式数据看板。

## 在线访问

部署 GitHub Pages 后，访问地址为：

`https://<你的用户名>.github.io/sanguosha-duijue-dashboard/`

## 本地预览

```bash
cd sanguosha-duijue-dashboard
python -m http.server 8080
```

浏览器打开 http://localhost:8080 （需通过 HTTP 加载 `data.json`）

## 部署到 GitHub Pages

### 方式 A：GitHub 网页（无需 CLI）

1. 在 GitHub 新建仓库 `sanguosha-duijue-dashboard`（Public）
2. 上传本目录全部文件（`index.html`、`assets/`、`data.json`）
3. 进入 **Settings → Pages**
4. **Source** 选 `Deploy from a branch`
5. **Branch** 选 `main`（或 `master`），文件夹选 `/ (root)`
6. 保存后等待 1–2 分钟，访问上方链接

### 方式 B：Git + GitHub CLI

```bash
cd sanguosha-duijue-dashboard
git add .
git commit -m "Add static dashboard for GitHub Pages"
gh repo create sanguosha-duijue-dashboard --public --source=. --remote=origin --push
gh api repos/{owner}/sanguosha-duijue-dashboard/pages -f source[branch]=main -f source[path]=/
```

## 更新数据

1. 重新拉取 API 数据并更新 `data.json`
2. `git add data.json && git commit -m "Update stats" && git push`

## 文件说明

| 文件 | 说明 |
|---|---|
| `index.html` | 页面结构 |
| `assets/style.css` | 样式（深色/浅色主题） |
| `assets/app.js` | 交互逻辑（榜单切换、搜索、排序） |
| `data.json` | 武将统计数据 |

## 数据口径

- 基础库 139 个武将，定量分析纳入选取 ≥150 场的 86 个
- 胜率 / 选取率 / 禁用率来自对战统计接口
