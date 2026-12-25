# 给然姐的一封圣诞来信

> 奶油手账 · 圣诞来信  
> 一封可以拆开、慢慢读、还能亲手点亮的圣诞祝福。

**在线打开**：<https://bigtree1291.github.io/christmas-for-ranjie/>

![桌面端预览](docs/preview-desktop.webp)

<p>
  <img src="docs/preview-mobile.webp" width="270" alt="手机端：给然姐的圣诞信封" />
  <img src="docs/preview-letter.webp" width="270" alt="手机端：信纸正文" />
  <img src="docs/preview-tree.webp" width="270" alt="手机端：点亮后的圣诞树" />
</p>

## 这封信里有什么

- **一封会拆开的信**：点一下桌上的奶油色信封，火漆印章淡去，封口翻开，信纸从里面升起来。
- **一封认真写的长信**：从「圣诞快乐呀」开始，把平安、健康、快乐这些最重要的话，慢慢说给然姐听。
- **一棵会发光的圣诞树**：树上藏着七个愿望，每点亮一颗小圆球，就听见一个愿望。七颗灯全亮时，星星会发光，彩纸会落下，并出现最后的祝福。
- **可以重来**：点完七颗灯后，可以按「再点亮一次」重新收藏七个愿望。

## 设计方向

**奶油手账 · 圣诞来信**：用奶油白、莓果红、松针绿和一点旧金色，把信封、邮票、火漆、纸胶带、手写便笺和纸艺圣诞树拼成一页可以翻动的冬日手帐。

页面是纯静态的 HTML / CSS / JavaScript，没有运行时依赖、没有统计脚本、没有第三方请求。字体也全部放在本地，断网时依然能完整显示。

## 本地预览

在项目根目录运行任意一个静态服务器：

```powershell
python -m http.server 4173
```

然后打开 <http://127.0.0.1:4173/>。也可以直接双击 `index.html`；通过本地服务器预览时的字体加载会更稳定。

建议用手机尺寸（390 × 844 或更小）查看：信封、信纸上方的折角和圣诞树都按手机竖屏单独排版过。

## 改成你的专属版本

1. **改信中正文、称呼、署名**：打开 `index.html` 搜索 `✏️`。所有可替换的文案都标出来了。
2. **改七个愿望**：在 `js/main.js` 顶部找到 `WISHES` 数组；`initialText` 是圣诞树还没点亮时的提示语。全部点亮后的祝福在 `index.html` 的 `wishFinale` 区块里。
3. **改配色**：在 `css/styles.css` 顶部的 `:root` 里改 `--paper`、`--berry`、`--pine`、`--gold` 等变量，整页的纸张和装饰色都会跟着变。
4. **改完之后重新生成字体子集**：如果新增了页面里没用过的汉字，运行 `python tools/prepare_fonts.py`。它只下载页面实际用到的字形，重建后的网页字体仍可离线显示；这一步需要联网。需要 `numpy`、`Pillow` 的 `tools/prepare_art.py` 只用于重新生成纸张颗粒，平时不用运行。

> 文案是按「通用温柔版」写的，署名暂为「一个希望你永远开心的人」。等你想加入专属回忆、照片或自己的名字时，把内容发我即可。

## 目录

```text
.
├─ index.html                  页面内容与内联 SVG（信封、邮票、圣诞树）
├─ css/styles.css              全部样式、动效与响应式
├─ js/main.js                  拆信、雪花、点亮圣诞树、彩纸与状态管理
├─ assets/
│  ├─ fonts/                   本地字体子集、fonts.css 与 OFL 许可
│  └─ images/                  纸张颗粒、favicon、应用图标
├─ docs/                       README 用预览图（WebP）
├─ tools/                      字体子集与纸张颗粒的可复现构建脚本
├─ site.webmanifest
└─ README.md
```

## 用到的技术与细节

- **响应式**：从 320px 的小屏到 1920px 桌面都检查过；没有横向滚动，点击区域不小于 44px。桌面端是左右分栏的版式，手机端收成一封竖着展开的信。
- **可访问性**：语义化标题与区块、跳转链接、键盘可操作的信封和七颗灯、`:focus-visible` 焦点样式、`aria-live` 愿望播报、进度条语义、尊重 `prefers-reduced-motion`。
- **字体**：霞鹜文楷 Screen（正文）、马善政毛笔楷书（标题与手写）、Cormorant Garamond（英文衬线）、Caveat（P.S. 手写）。全部为 SIL OFL 1.1，许可原文保存在 `assets/fonts/OFL-*.txt`。
- **图形**：信封、邮票、邮戳、冬青、圣诞树、礼物盒和星星均为本项目手工编写的 SVG / CSS，没有使用第三方插画；纸张颗粒由 `tools/prepare_art.py` 生成。
- **检查结果**：以 Chrome 无头模式在 320 / 360 / 375 / 390 / 430 / 768 / 1024 / 1280 / 1440 / 1920 宽度下检查过布局；用 axe-core 4.14.1 检查初始状态与点亮全部圣诞球后的状态，WCAG A/AA 与 best-practice 规则均无违规。

## 公开地址

网页已通过 **GitHub Pages** 发布：<https://bigtree1291.github.io/christmas-for-ranjie/>

仓库已设为 public，`main` 分支根目录会自动构建 Pages。页面本身保留了 `noindex, nofollow`，不会主动让搜索引擎收录；但任何拿到链接的人都可以访问，分享时请留意。

---

**仓库**：[BIGTREE1291/christmas-for-ranjie](https://github.com/BIGTREE1291/christmas-for-ranjie) · **2026 年冬**
