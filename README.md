# 小满即可 · Xiaoman Jike

为 0—12 岁孩子的家长准备的家庭教育公益知识库。不制造焦虑，只把有依据的教育知识拆成每天做得到的一件小事。

- 线上地址：https://xiaomanjike.com
- 性质：免费、无广告、不卖课、不收集个人信息

## 技术形态

纯静态站点，无构建步骤、无框架、无第三方依赖：

- 原生 HTML + CSS + 少量原生 JavaScript（`assets/site.js`、`assets/books.js`）
- 字体使用系统字体栈，图标为内联 SVG
- 部署在 Cloudflare Pages，源站即本仓库的静态文件

## 目录结构

```
.
├── index.html        首页
├── body.html         身体地基（0—3 岁吃睡动与生活节奏）
├── learn.html        学习路径（六个模块）
├── toolkit.html      实用工具（自评、对话脚本、分龄清单）
├── library.html      知识库（理论 + 78 本分龄书单）
├── plan.html         我的 90 天方案（本地生成，可打印）
├── start.html        第一次当爸妈的入口页
├── about.html        关于（使命、编辑原则、许可与参考来源）
├── 404.html          404 页
├── robots.txt
├── sitemap.xml
└── assets/
    ├── styles.css    全站样式
    ├── landing.css   start.html 专用样式
    ├── site.js       导航、交互、工具逻辑
    ├── books.js      书单数据
    └── favicon.svg
```

## 本地预览

任选一种：

```bash
# Python
python3 -m http.server 8000

# 或 Node
npx serve .
```

然后打开 http://localhost:8000。直接双击 `index.html` 也能看，只是 `/about` 这类无扩展名路径在本地不生效。

## 部署

```bash
npx wrangler@latest pages deploy . --project-name xiaomanjike --branch main
```

## 内容原则

1. 只写有研究依据、且在真实家庭里做得到的建议；
2. 不制造比较与焦虑，不用「赢在起跑线」叙事；
3. 不推荐具体商品，不接广告，不做付费转化；
4. 涉及医疗、心理诊断的内容明确标注边界，建议就医。

## 许可

- 站点内容（文字、书单、工具文案）：[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans)，署名、非商业性使用、相同方式共享；
- 站点代码（HTML/CSS/JS 结构）：可自由参考与复用，保留出处即可。

## 声明

站内内容为通识科普，不构成医疗、心理诊断或治疗建议。孩子的发展存在个体差异，遇到具体问题请咨询儿科、儿童心理或相关专业人士。
