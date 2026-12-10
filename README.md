# 云朵果园 · Cloudy Orchard

> 一款面向移动端的清新治愈手绘风物理合成消除小游戏，基于 **React 18 + TypeScript + Canvas 2D + Web Audio API + Capacitor** 构建，支持 Web 端与原生 Android APK 离线畅玩。

---

## 核心亮点

- **自研轻量 2D 圆形物理引擎（`src/game/physics.ts`）**
  - 固定 60fps 时间步长 + **5 子步（Substeps）× 2 轮碰撞迭代求解**，质量按面积（$r^2$）分配，堆叠稳定、防抖动、防穿模。
  - 完整的物理状态机：发射冷却防误触、新落果子警戒线宽限期（`DROP_GRACE = 1.2s`）、满罐红晕倒计时判定（`DANGER_LIMIT = 2.2s`）、果冻弹性形变时间戳。
- **零外部贴图的 Canvas 2D 手绘矢量渲染（`src/game/characters.ts` / `src/game/board.ts`）**
  - 10 阶原创手绘软萌角色（露珠芽 → 小蓝莓 → 蜜桃团 → 抹茶丸 → 奶油橘 → 草莓云 → 蜂蜜梨 → 樱花兔 → 星月糕 → 大太阳云宝），带腮红、眨眼表情、叶片/兔耳装饰与果冻压缩弹跳动画。
  - 自适应设备像素比（`devicePixelRatio`），全屏锁定 `100dvh` 适配移动端全面屏安全区，APK 安装包体积仅 **4.2 MB**。
- **零音频外链的 Web Audio API 多声部合成器（`src/game/sound.ts`）**
  - 内置 A+B 两段 64 拍治愈田园循环配乐（电钢琴七和弦分解 + 温暖低音 + 卡林巴/八音盒主旋律 + 高音风铃装饰 + 柔和沙锤节拍），自动处理浏览器首次触摸解锁与前后台切换静音。
  - 交互音效随连击（Combo）自动升调，并集成移动端震动反馈（`navigator.vibrate` + Android `VIBRATE` 权限）。
- **双模式与完整收集闭环**
  - **无尽解压模式** + **6 关渐进闯关模式**，本地持久化历史最高分、解锁进度与 10 阶治愈图鉴；
  - 内置「微风吹一吹」（施加随机解局冲量）与「星光魔棒」（点选指定果子升阶）两款交互道具，以及结算战绩卡片。
- **跨端原生打包（Capacitor Android）**
  - 基于 Capacitor 封装为原生 Android App（`com.cloudyorchard.app`），锁定竖屏并支持 Android 7.0+（`minSdkVersion = 24`, `targetSdkVersion = 35`）纯离线运行。

---

## 技术架构

```text
healing-merge-game/
├── src/
│   ├── game/
│   │   ├── physics.ts        # 5 子步 2D 圆形碰撞与合成物理引擎
│   │   ├── characters.ts     # 10 阶手绘角色参数与 Canvas 2D 矢量绘制
│   │   ├── board.ts          # 场景背景、警戒线、星光花瓣粒子与连击飘字
│   │   ├── sound.ts          # Web Audio API 多声部治愈 BGM 与动态 SFX 合成
│   │   └── levels.ts         # 无尽模式与 6 关渐进关卡配置
│   ├── GameCanvas.tsx        # 触控瞄准、RAF 主循环与 DPR 高清适配
│   ├── CollectionModal.tsx   # 10 阶果园治愈图鉴弹窗
│   ├── ResultModal.tsx       # 结算与过关战绩分享卡片
│   └── App.tsx               # 全局状态管理、道具交互与本地存档
├── android/                  # Capacitor 原生 Android 工程
├── .github/workflows/        # GitHub Pages 自动构建部署
└── capacitor.config.ts       # Capacitor 跨端配置
```

---

## 本地运行与构建

```bash
# 安装依赖
npm install

# 本地开发预览
npm run dev

# 类型检查与生产构建
npm run build

# 同步到 Android 工程并编译 Debug APK
npx cap sync android
cd android && ./gradlew assembleDebug
```

---

## 下载体验

- **Android APK**：前往本仓库 [Releases](../../releases) 页面下载最新 `CloudyOrchard-v1.0.1.apk` 安装体验。
- **在线试玩**：开启 GitHub Pages 后可直接通过手机/电脑浏览器在线游玩。
