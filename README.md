# 极简统计工坊 (Stat Studio)

面向 Tilburg MSc DSS **Statistics and Methodology (880270-M-5)** 补考（2027-01-12）的交互式零基础学习网页。

## 启动方式（家里 Wi-Fi 手机直连）

```zsh
cd "/Volumes/Sword Art Online/2DimensionalM/documents/stat-studio"
./start.sh 8787
```

或在后台常驻运行：

```zsh
nohup python3 "/Volumes/Sword Art Online/2DimensionalM/documents/stat-studio/server.py" 8787 > /tmp/stat-studio.log 2>&1 < /dev/null &
```

## 当前进度
- **Week 1（完整可玩）**：1.1 SLR 模型 → 1.2 OLS 估计/中心化/R² → 1.3 统计推断与读懂 R 回归表 → 1.4 急诊室（3 题看图/读表排雷）→ 1.5 工具卡（5 张白话卡片 + 4 道模拟实战）
- **Week 2–7**：已按课程金字塔排好衔接地图，待试玩反馈后继续补齐。
