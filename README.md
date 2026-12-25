<h1 align="center">晴屿 · 个人起始页</h1>

<p align="center">在同一页搜索、打开常用网站、记下今天的待办。手机和电脑都能用，无需登录。</p>

<p align="center">
  <strong><a href="https://abczxcqwqqcom-rgb.github.io/jjjjj/">🌐 在线体验晴屿 ↗</a></strong>
  &nbsp; · &nbsp;
  <a href="docs/mobile.webp">手机截图</a>
  &nbsp; · &nbsp;
  <a href="#使用指南">使用指南</a>
</p>

[![点击打开晴屿。海边小屋和蓝天背景上显示时钟、农历、搜索框和常用网站。](docs/desktop.webp)](https://abczxcqwqqcom-rgb.github.io/jjjjj/)

## 使用指南

想每天打开浏览器时看到晴屿？在浏览器设置中找到「启动时」→「打开特定网页」，添加下面的网址即可。

**[https://abczxcqwqqcom-rgb.github.io/jjjjj/](https://abczxcqwqqcom-rgb.github.io/jjjjj/)**

| 想做什么 | 在哪里操作 |
| --- | --- |
| 搜索或打开网址 | 在搜索框里输入关键词或网址，按回车。点击左侧图标可切换 Google、百度、必应和 DuckDuckGo。 |
| 收藏常用网站 | 点击「添加」。要改名或删除，打开「设置」→「管理快捷方式」。 |
| 记录待办 | 点击右上角「待办」，输入任务后按回车。完成后勾选，可一次清除已完成的任务。 |
| 切换壁纸 | 点击右下角的图片图标，选择内置风景或上传自己的图片。开启「跟随时间切换壁纸」后，晴天、日落、星夜分别在当地时间 06:00、17:00、19:00 切换。 |
| 调整时钟和寄语 | 点击右上角齿轮，可显示秒数、隐藏农历或开启深色模式。点击左下角寄语可修改文字。 |
| 查看天气 | 点击右上角「当地天气」，选择城市或授权定位。 |

## 数据与隐私

待办、快捷方式、设置、城市和自定义壁纸保存在当前浏览器的本地存储里。**把网址分享给朋友，他们看不到你的待办。** 不同设备之间不会同步，清除站点数据会删除记录。

只有选择城市或授权定位后，晴屿才会将城市坐标或保留一位小数的大致位置发给 [Open-Meteo](https://open-meteo.com/) 查询天气。可以在天气面板里清除位置并停止更新。

## 本地开发

项目使用 React 和 Vite。安装 Node.js 22.12 或更高版本，在仓库根目录运行以下命令。项目已在 Node.js 24 上测试。

```sh
npm ci
npm run dev
```

| 命令 | 用途 |
| --- | --- |
| `npm test` | 检查网址识别、搜索词编码和农历日期 |
| `npm run build` | 将页面、字体、图标和三张壁纸打包为 `dist/index.html` |
| `npm run preview` | 在本地预览构建结果 |

构建后可用浏览器直接打开 `dist/index.html`。如果浏览器限制本地文件，请使用预览服务。本地文件的存储行为取决于浏览器，移动或重命名文件后可能无法读取之前的设置。搜索、访问外部网站和查询天气需要联网。

默认设置见 [src/main.jsx](src/main.jsx)，预设网站见 [src/Shortcuts.jsx](src/Shortcuts.jsx)。第三方许可见 [THIRD_PARTY.txt](THIRD_PARTY.txt)。
