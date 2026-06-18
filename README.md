# NBS Studio

**Minecraft Note Block Studio** — Android 上的 NBS 编辑器与播放器。

基于 [Apache Cordova](https://cordova.apache.org/) 构建，使用 Web Audio API 播放原汁原味的 Minecraft 音色。

## 功能

- 🎵 **编辑** — 钢琴卷帘编辑器，支持 16 种乐器、力度、声像、音高
- ▶️ **播放** — 使用 Minecraft 原版 OGG 音色回放（Web Audio API）
- 📂 **导入** — 打开 `.nbs` 文件，导入标准 MIDI
- 💾 **导出** — 导出 `.nbs`、`.mid`、Minecraft `.schem`（Schematic）
- 🧱 **Schematic 导出** — 支持环形/普通过道、层压缩、自定义方块 ID
- 🎨 **Canvas 渲染** — 钢琴卷帘使用 Canvas 2D 渲染，乐器以方块纹理显示
- 🌐 **多语言** — 简体中文、English、日本語、한국어、Español、Français、Deutsch

## 截图

```
┌──────────────────────────────────────────────────┐
│  ＋ 📂 💾 📦  ↩ ↪         ☰  Tempo − 10.0 ＋  │
├──────────┬───────────────────────────────────────┤
│ Layer 1  │  ████  ██      ████                   │
│ Layer 2  │    ████  ████      ████  ██           │
│ Layer 3  │      ██      ██      ██               │
├──────────┴───────────────────────────────────────┤
│  ▶ ⏹  ════════════════○══════  0:12 / 1:30  Vol │
└──────────────────────────────────────────────────┘
```

## 构建

### 前置要求

| 工具 | 版本 | 路径 |
|------|------|------|
| Java JDK | 21+ | `C:\Program Files\Microsoft\jdk-21.0.9.10-hotspot` |
| Android SDK | cmdline-tools 12 | `D:\Android\` |
| Android Build Tools | 36.0.0 | `D:\Android\build-tools\36.0.0` |
| Android Platform | android-36 | `D:\Android\platforms\android-36` |
| Gradle | 8.11.1 | `D:\Android\gradle\` |
| Cordova | 13.x | 全局 npm |

### 环境变量

```powershell
$env:ANDROID_HOME="D:\Android"
$env:JAVA_HOME="C:\Program Files\Microsoft\jdk-21.0.9.10-hotspot"
$env:CORDOVA_ANDROID_GRADLE_DISTRIBUTION_URL="https://mirrors.cloud.tencent.com/gradle/gradle-8.11.1-bin.zip"
$env:Path="D:\Android\gradle\bin;D:\Android\cmdline-tools\latest\bin;$env:Path"
```

### Debug APK

```powershell
cd D:\NBSPlayer-work
cordova build android --no-telemetry
```

### Release APK（已签名）

```powershell
cd D:\NBSPlayer-work\platforms\android
.\gradlew assembleRelease -x lintVitalRelease
```

### APK 输出

```
platforms/android/app/build/outputs/apk/
├── debug/app-debug.apk          (自动签名)
└── release/app-release.apk      (已签名)
```

## 获取 Minecraft 音色

播放需要 Minecraft 原版 16 种乐器音色（`.ogg` 文件），路径为 `www/sounds/`。由于版权原因不随仓库分发。

**获取方式**：从 NoteBlockStudio 桌面版的 `datafiles/Data/Sounds/` 目录复制，或从 Minecraft 游戏资源中提取。需要的文件：

```
banjo.ogg  bdrum.ogg  bell.ogg    bit.ogg      click.ogg
cow_bell.ogg  dbass.ogg  didgeridoo.ogg  flute.ogg  guitar.ogg
harp.ogg  icechime.ogg  iron_xylophone.ogg  pling.ogg
sdrum.ogg  xylobone.ogg
```

也可从 [OpenNBS/NoteBlockStudio](https://github.com/OpenNBS/NoteBlockStudio) 仓库的 `datafiles/Data/Sounds/` 获取。

## 项目结构

```
www/
├── index.html          入口
├── css/style.css       暗色主题样式
├── js/
│   ├── app.js          主逻辑 + 钢琴卷帘编辑器
│   ├── player.js       音频回放引擎 (Web Audio API)
│   ├── nbs-parser.js   NBS 文件解析
│   ├── nbs-serializer.js NBS 文件写入
│   ├── midi-parser.js  MIDI 导入器
│   ├── schematic-export.js Schematic 导出 + NBTWriter
│   └── lang.js         国际化 (7 种语言)
├── sounds/*.ogg        Minecraft 原版音色
├── samples/*.nbs       示例文件
└── img/                图片资源
```

## 技术栈

- **运行时**: Apache Cordova (Android WebView)
- **音频**: Web Audio API (`AudioContext`)
- **渲染**: Canvas 2D
- **构建**: Gradle + Android SDK
- **格式**: NBS v0–v5, MIDI, Sponge Schematic

## 许可

基于 [OpenNBS/NoteBlockStudio](https://github.com/OpenNBS/NoteBlockStudio)（[MIT License](https://github.com/OpenNBS/NoteBlockStudio/blob/main/LICENSE)）。
Minecraft 音色资源需遵守 [Mojang EULA](https://www.minecraft.net/eula)。
