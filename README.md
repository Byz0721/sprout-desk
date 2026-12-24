# 青芽书桌 · SproutDesk

面向小学中高年级（3–6 年级）与父母共用的家庭学习陪伴工作台。纯前端静态构建 + PWA 离线安装，打开链接「添加到桌面」即可像原生 App 一样离线秒开，零后端折腾。

## 本地运行与构建

```bash
npm install
npm run dev      # 本地预览
npm run build    # 生成静态部署目录 dist/
```

## 免费一键部署（选任意一个）

- **腾讯 EdgeOne Pages（国内访问最快）**：关联仓库后，构建命令填 `npm run build`，输出目录填 `dist`。
- **Cloudflare Pages**：连接 GitHub 仓库，Framework 选 `Vite`，构建命令 `npm run build`，输出目录 `dist`。
- **GitHub Pages**：将 `dist/` 目录推送或通过 GitHub Actions 发布（已配置 `base: './'`，兼容任意子路径）。

## 给爸妈的 30 秒上手步骤

1. 打开部署好的网址，按提示完成 3 步布置（填弟弟昵称/年级 → 选伙伴 → 设 4 位家长密码）。
2. 在 Safari（iPad）或 Edge/Chrome（电脑）点击「添加到主屏幕 / 安装应用」，桌面出现图标后即可离线秒开。
3. 平时弟弟自由勾选日常习惯、记作业、开陪读专注钟；晚上爸妈输 4 位密码进「家长中心 → 今晚日结」，1 分钟一键验收、批复兑换、顺手夸一句。
