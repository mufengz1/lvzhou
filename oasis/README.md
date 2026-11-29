# 绿洲 · OASIS — 预览官网

这是「绿洲」的预览官网。现在有两个世界：

- 输入 **`1129`** → 平行世界「绿洲」内部档案门户。
- 输入 **`0820`** → 现实世界「绿洲应急救援与灾害防控中心」官网。
- 输入 **`0417`** → 两秒跳脸后进入坏结局页。
- 数字都在 `app.js` 的 `CONFIG` 里，仅用于剧情演示，不是真正的安全验证。

预览版本：`BUILD 0.4`。纯静态站点，无外部依赖，可直接部署到 GitHub Pages。

## 部署到 GitHub Pages

1. 把**整个 `oasis/` 文件夹**放到仓库根目录，保持 `index.html`、`img/`、`audio/`、CSS 和 JS 的相对位置不变。
2. 进入仓库 **Settings → Pages**，Source 选 **Deploy from a branch**，分支选 `main`，目录选 `/ (root)`，保存。
3. 等 1–2 分钟，访问 `https://<你的用户名>.github.io/<仓库名>/oasis/`。
4. 不要只上传 `index.html`；调查通报、真结局、跳脸图和片尾音乐都在同目录下的其他文件里。
5. 片尾音乐受浏览器自动播放限制，进入真结局后点一次「播放片尾音乐」即可出声。

如果这个仓库只放绿洲，也可以把 `oasis/` 里的文件直接传到仓库根目录，访问 `https://<你的用户名>.github.io/<仓库名>/`。

## 当前通关流程

1. 在准入页输入 `1129`，进入平行世界门户。
2. 打开「查找档案」，输入**任意关键词**。
3. 所有检索都会返回 **403 / 权限不足**。平行站没有可用档案，也不再提供申请编号。
4. 回到准入页，输入 `0820`，进入现实世界绿洲官网。
5. 在现实站右上角的站内搜索里输入 **`20200223`**。
6. 页面跳转到绿洲官方发布的《关于陵安大学失踪事件的调查通报》。
7. 读完通报后，文章右下角出现「输入密码加入绿洲」。
8. 输入 `19740611` → 跳转到 `true-ending.html`：你正式加入绿洲，配合官方行动组，在怨渊会卧底管理员 E 的接应下围剿怨渊会。

`20200223` 是陵安大学失踪事件的发生日；`19740611` 是归墟小队成立日，也是真结局的加入密码。两者都不是准入码。

## 文件

```text
oasis/
├── index.html            准入页 + 平行世界门户
├── style.css             准入页 / 平行世界样式
├── app.js                准入、双世界分流、日期、通告、403
├── real.html             现实世界绿洲官网
├── real.css              现实世界官网样式
├── real.js               现实站日期、检索、弹窗、导航
├── investigation.html    绿洲官方调查通报（搜索 20200223 进入，含加入绿洲表单）
├── investigation.js      真结局入口密码校验（19740611）
├── real-post.css         调查通报文章页 + 加入绿洲表单样式
├── true-ending.html      真结局页（电影片尾滚动）
├── true-ending.css       真结局页独立样式（片尾、结束卡、控制条）
├── true-ending.js        片尾音乐、跳过、重播、结束卡
├── bad-ending.html       0417 坏结局页
├── bad-ending.css        坏结局页独立样式
├── README.md             本说明
├── img/
│   ├── oasis-logo.jpg      原始完整 logo（1536×1536）
│   ├── oasis-mark-360.png  裁切后的完整 logo（准入页）
│   ├── oasis-rings.svg     双环矢量标志（页头/页脚/favicon）
│   └── bad-jumpscare.jpg   0417 坏结局前的两秒跳脸图
└── audio/
    └── ending.mp3          真结局片尾音乐
```

## 本地预览

在 `oasis/` 目录下起一个静态服务器：

```bash
python -m http.server 8770
```

打开 `http://127.0.0.1:8770/`：

- 输入 `1129` 看平行世界；
- 输入 `0820` 看现实世界官网；
- 在现实站搜索 `20200223` 看调查通报；读完后用 `19740611` 进入真结局。

直接双击 `index.html` 也能打开，但 `sessionStorage` 在部分浏览器的 `file://` 环境下不可用，建议用本地服务器。

## 想改哪里

### 1. 改准入码 / 分流

`app.js` 顶部：

```js
const CONFIG = {
  parallelCode: "1129",       // 平行世界绿洲
  realCode: "0820",           // 现实世界官网
  realUrl: "real.html",
  badCode: "0417",            // 坏结局
  badEndingUrl: "bad-ending.html",
  badJumpscare: "img/bad-jumpscare.jpg",
  badJumpscareMs: 2000,
  sessionKey: "oasis_access_v2"
};
```

`index.html` 头部恢复登录状态时用的是 `oasis_access_v2`；如果改 `sessionKey`，这里也要同步。

### 2. 改通告

`app.js` 里的 `NOTICES` 数组，默认三条：

```js
{
  date: "2028年7月13日",
  tag: "终局公告",
  title: "灵异时代于2028年7月13日彻底结束",
  body: "<p>...</p>"
}
```

第一条对应 2028 年 7 月 13 日江沉终结灵异时代；第二条是江镇国与渊主交战死亡，并写明他是绿洲最高领导人；第三条是 2026 年 11 月 30 日灵异时代彻底降临。

改通告时记得同步 `index.html` 里的 ticker 和状态卡。

### 3. 平行站 403

平行站「查找档案」没有档案列表，只保留搜索框和拒绝面板：

- 搜索框：`index.html` 的 `#archive-search`。
- 拒绝面板：`index.html` 的 `#archive-denied`，写着 403、权限不足。
- 逻辑：`app.js` 的 `handleSearch()`，输入非空就显示拒绝面板，清空就隐藏。
- 面板不再显示 `LY-2029-1129` 或任何申请编号；这里没有任何可用档案。

### 4. 现实站检索 `20200223`

`real.js` 顶部：

```js
const INVESTIGATION_CODE = "20200223";
const INVESTIGATION_URL = "investigation.html";
```

- 用户在 `#site-search` 输入 `20200223` 后，跳到 `investigation.html`。
- `2020-02-23`、`2020年2月23日` 也会归一化成 `20200223`。
- 其他关键词执行站内过滤；没有匹配时不显示“没有找到”，直接恢复全部条目。
- 脚本加载后会再检查一次输入框，避免在脚本加载前输入时漏跳转。
- 要改线索日期，改这两个常量，并同步改 `investigation.html` 的正文和检索码。

### 5. 改调查通报

官方通报在 `investigation.html`，样式在 `real-post.css`。

- 标题、正文、案件编号、附件列表都在 `investigation.html`。
- 页面里的案件编号默认 `LY-2020-0223`，公开检索码默认 `20200223`。
- 文章使用 `real.css` 的官网页头、导航和页脚，只额外加载 `real-post.css`。
- 修改通报时，不要把它写成“已确认死亡”：当前设定是“失踪、未结案、没有死亡确证”。
- 文章右下角的加入绿洲表单在 `#join-form`，输入框 `#join-code`，错误提示 `#join-error`。
- 真结局密码在 `investigation.js` 顶部：`const JOIN_CODE = "19740611";`；正确后跳转 `true-ending.html`。
- 改密码后要同步 `true-ending.html` 中出现的 `19740611` 与 `1974.06.11` 文案。

### 6. 改现实站

`real.html` 是独立的静态页；从准入页输入 `0820` 会跳转过去。

- 新闻：`.news-card`，用 `data-modal-title` / `data-modal-meta` / `data-modal-body` 配置弹窗内容。
- 通知公告：`.notice-row`，同样用 `data-modal-*`。
- 政务服务：`.service-card`，目前是占位链接 `href="#services"`。
- 顶部日期：`real.js` 写入访问当天的真实日期。
- 站内搜索：过滤带 `data-search` 的新闻、服务、公告；输入 `20200223` 时跳转调查通报；无结果时不显示提示。
- 页脚「内部办公入口」回到 `index.html`。

### 7. 改站内日期

平行站 `app.js` 顶部：

```js
const SITE_DATE_START = { year: 2029, month: 1, day: 23 };
const SITE_DATE_EPOCH = Date.UTC(2026, 10, 29);
```

规则：`SITE_DATE_EPOCH` 对应 `SITE_DATE_START`；现实时间每过一天，站内日期加一天。页面每 60 秒检查一次，从后台切回前台也会刷新。右上角 `#site-date` 显示 `YYYY年M月D日`。

现实站显示访问当天的真实日期，由 `real.js` 写入 `#today-date`。

### 8. 改坏结局

坏结局是独立页面，且会先经过两秒跳脸：

- 触发配置：`app.js` 的 `CONFIG.badCode`、`badEndingUrl`。
- 跳脸图：`CONFIG.badJumpscare`（默认 `img/bad-jumpscare.jpg`）。
- 跳脸时长：`CONFIG.badJumpscareMs`（默认 `2000` 毫秒）。
- 页面文案：直接改 `bad-ending.html` 里的标题、段落和终端日志。
- 页面样式：`bad-ending.css`，颜色变量在文件顶部。
- 页面底部的「重新输入准入码」链接回 `index.html`。

注意：`bad-ending.html` 可以直接通过 URL 打开，它不检查准入码，也不会再播一次跳脸；它只是剧情页，不是安全边界。

### 9. 改真结局

真结局入口在调查通报底部，密码和跳转在 `investigation.js`：

```js
const JOIN_CODE = "19740611";
```

- 改密码：改 `JOIN_CODE`，同时同步 `true-ending.html` 里的 `19740611` 显示。
- 真结局页现在是电影片尾式滚动：`true-ending.html` 的 `#credits-track` 按 `CAST / THE ARCHIVE / OPERATION / OASIS / SPECIAL THANKS` 分段；结束卡在 `#credits-end`。
- 片尾滚动约 90 秒；结束后 `#credits-end` 可以上下滑动，翻看完整结局文案、雪夜获救与感谢玩家的话术。
- 片尾音乐：`audio/ending.mp3`，由 `true-ending.js` 控制。进入页面会立即尝试播放；浏览器允许时直接响起，被自动播放策略拦截时显示「进入片尾」闸门，点一次按钮后音乐与片尾同时开始。播放后底部控制条或结束卡内的按钮可随时「暂停音乐 / 播放片尾音乐」。
- 跳过/重播：底部「跳过片尾」立即显示结束卡；进入结束卡后底部控制条隐藏，卡内「片尾音乐」控制声音，「重播片尾」重新加载页面。
- 改样式：`true-ending.css`，深绿、金色、滚动速度（`--credits-duration: 90s`）和移动端断点都在这里。
- 加入绿洲的设定：与官方行动组配合，在怨渊会卧底管理员 E 的接应下救出雪夜，并端掉陵安市怨渊会所有窝点；林雪眠/雪夜与陈夏均写作 2019 级。
- 论坛里管理员 E 的 2018 级是故意留错的旧信息，官网通报已写明“所述年级与死亡结论均与校方档案及现有物证不符”，不要同步修改论坛数据。

### 10. 换 logo

替换 `img/oasis-mark-360.png`（准入页 / 现实站页头）和 `img/oasis-rings.svg`（平行世界页头/页脚）即可。完整原始 logo 是 `img/oasis-logo.jpg`。

## 交互说明

- 输入 `1129` → 进入平行世界绿洲内部档案；错误会抖动并提示。
- 输入 `0820` → 直接进入现实世界绿洲官网 `real.html`，并清除当前标签页的平行世界解锁状态。
- 输入 `0417` → 全屏跳脸图显示 2 秒，然后进入 `bad-ending.html`；不显示错误提示。
- 平行站只有「通告」和「查找档案」两段；没有行动与计划、没有复核进度条、没有终局卡、没有档案卡片。
- 平行站搜索任意关键词 → 403 权限不足；没有可用档案，也没有申请编号。
- 现实站搜索 `20200223` → 绿洲官方调查通报 `investigation.html`。
- 通报底部输入 `19740611` → 真结局 `true-ending.html`：电影片尾滚动 + 片尾音乐，结束后显示“你成为了绿洲的人。”；可上下滑动翻看完整结局文案、雪夜获救和感谢玩家的话术。
- 片尾可跳过、可重播；自动播放受限时点「播放片尾音乐」。
- 平行世界右侧日期按现实时间每天 +1；现实世界官网显示访问当天的真实日期。
- `Esc` 关闭现实站的新闻/公告弹窗。
- 页脚「退出」会清除当前标签页的解锁状态并刷新。
- 顶部导航按滚动位置高亮。

## 和论坛的连接

目前论坛里搜索「绿洲」仍然跳到 `post-chen-oasis`。论坛现有的 `SPECIAL_ROUTES` 只会拼 `post.html?id=...`，不能直接跳到一个目录，所以要接本官网，需要先给论坛的跳转分支加一个 `url` 字段。

论坛 `index.html` 的 `runSearch` 里，把：

```js
} else if (route.type === "jump") {
  window.location.href = "post.html?id=" + route.postId;
}
```

改成：

```js
} else if (route.type === "jump") {
  window.location.href = route.url || ("post.html?id=" + route.postId);
}
```

然后在 `js/search.js` 的 `SPECIAL_ROUTES` 里把绿洲改成：

```js
lvzhou: { type: "jump", url: "oasis/index.html" }
```

具体路径取决于你把 `oasis/` 放在论坛仓库的哪一层。最省事的做法是把整个 `oasis/` 目录放进论坛仓库根目录，跳转写 `oasis/index.html`。

## 备注

- 页面里的「应急救援与灾害防控」「异常事务管理」是绿洲的对外/对内身份；不要再写回旧的校准或节点编号。
- 平行站剧情文本在 `app.js` 顶部；现实站内容在 `real.html`，交互在 `real.js`；调查通报在 `investigation.html`；坏结局文本在 `bad-ending.html`。
- `20200223` 是失踪事件线索，`19740611` 是归墟小队成立日和真结局密码；两者都不是安全验证，查看源码可以看到，这是 ARG 谜题。
- 0417 跳脸采用“完整竖图 contain + 同图模糊铺底”，桌面端不再裁掉脸部；论坛里的林雪眠跳脸仍走它自己的 `fit` 配置。
- 林雪眠/雪夜与陈夏是 2019 级；论坛管理员 E 的 2018 级是故意留错的信息。
- 真结局设定是加入绿洲，不是成为灯或成为门；旧终端选项已移除。
