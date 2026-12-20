<template>
  <div class="grade-chart">
    <!-- My Grade Label (Left side) -->
    <div class="my-grade-label" :style="{ top: myGradePosition + '%' }">
      <div class="my-grade-box">
        <p class="my-grade-title">{{ myGradeLabel }}</p>
        <p class="my-grade-value">{{ myGradeValue }}</p>
      </div>
      <!-- Dashed line from label to end -->
      <div class="my-grade-line"></div>
    </div>

    <!-- Chart Area -->
    <div class="chart-area">
      <!-- Bars Container -->
      <div class="bars-container">
        <div
          v-for="(bar, index) in bars"
          :key="index"
          class="bar-wrapper"
        >
          <!-- Grade value above bar -->
          <div class="bar-grade">{{ bar.grade }}</div>
          <!-- Bar -->
          <div
            class="bar"
            :style="{ height: bar.height + 'px' }"
          ></div>
          <!-- Label below bar -->
          <div class="bar-label">{{ bar.label }}</div>
        </div>
      </div>

      <!-- Bottom baseline -->
      <div class="baseline"></div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  // My grade info
  myGradeLabel: {
    type: String,
    default: '나의 내신성적'
  },
  myGradeValue: {
    type: String,
    default: '1.5등급'
  },
  // Position of my grade line (0-100, where 0 is top)
  myGradePosition: {
    type: Number,
    default: 47
  },
  // Bar data - heights in pixels based on Figma
  bars: {
    type: Array,
    default: () => [
      { grade: '1.1등급', height: 184, label: '전년도 최고' },
      { grade: '1.1등급', height: 146, label: '전년도 평균' },
      { grade: '1.1등급', height: 114, label: '전년도 70%컷' }
    ]
  }
})
</script>

<style scoped>
.grade-chart {
  position: relative;
  width: 100%;
  height: 260px;
}

/* My Grade Label */
.my-grade-label {
  position: absolute;
  left: 0;
  display: flex;
  align-items: center;
  z-index: 2;
  width: 100%;
  transform: translateY(-50%);
}

.my-grade-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px;
  background-color: rgba(232, 85, 85, 0.08);
  border: 1px solid rgba(232, 85, 85, 0.42);
  border-radius: 4px;
  flex-shrink: 0;
}

.my-grade-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 15px;
  line-height: 1.3;
  letter-spacing: -1.35px;
  color: #e85555;
  margin: 0;
  white-space: nowrap;
  text-align: right;
}

.my-grade-value {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 15px;
  line-height: 1.3;
  letter-spacing: -1.35px;
  color: #0f0f0f;
  margin: 0;
  white-space: nowrap;
  text-align: right;
}

.my-grade-line {
  flex: 1;
  height: 0;
  border-top: 2px dashed #e85555;
  margin-left: 8px;
}

/* Chart Area */
.chart-area {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 100px;
}

/* Bars Container */
.bars-container {
  display: flex;
  justify-content: center;
  align-items: flex-end;
  gap: 40px;
  height: calc(100% - 30px);
  padding-top: 20px;
}

.bar-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 120px;
  position: relative;
}

.bar-grade {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 15px;
  line-height: 1.3;
  letter-spacing: -1.35px;
  color: #0f0f0f;
  text-align: center;
  margin-bottom: 4px;
  white-space: nowrap;
}

.bar {
  width: 120px;
  background: linear-gradient(180deg, #528fff 0%, #325eff 100%);
  border-radius: 6px;
}

.bar-label {
  position: absolute;
  bottom: 0;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 15px;
  line-height: 1.3;
  letter-spacing: -1.35px;
  color: #8a8a8a;
  text-align: center;
  white-space: nowrap;
}

/* Baseline - positioned between bar and label */
.baseline {
  position: absolute;
  bottom: 25px;
  left: 0;
  right: 0;
  height: 0;
  border-top: 1px dashed #c2c2c2;
  z-index: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .grade-chart {
    height: 180px;
  }

  .my-grade-box {
    padding: 6px 8px;
  }

  .my-grade-title,
  .my-grade-value {
    font-size: 12px;
    letter-spacing: -0.48px;
  }

  .chart-area {
    left: 75px;
  }

  .bars-container {
    gap: 20px;
    height: calc(100% - 25px);
    padding-top: 10px;
  }

  .bar-wrapper {
    width: 70px;
  }

  .bar {
    width: 70px;
  }

  /* Scale bar heights for mobile */
  .bar-wrapper:nth-child(1) .bar {
    height: 120px !important;
  }
  .bar-wrapper:nth-child(2) .bar {
    height: 95px !important;
  }
  .bar-wrapper:nth-child(3) .bar {
    height: 75px !important;
  }

  .bar-grade {
    font-size: 11px;
    letter-spacing: -0.44px;
  }

  .bar-label {
    font-size: 10px;
    letter-spacing: -0.4px;
  }

  .baseline {
    bottom: 20px;
  }
}

@media (max-width: 400px) {
  .grade-chart {
    height: 160px;
  }

  .my-grade-box {
    padding: 5px 6px;
  }

  .my-grade-title,
  .my-grade-value {
    font-size: 10px;
    letter-spacing: -0.4px;
  }

  .chart-area {
    left: 60px;
  }

  .bars-container {
    gap: 12px;
    height: calc(100% - 22px);
  }

  .bar-wrapper {
    width: 55px;
  }

  .bar {
    width: 55px;
  }

  /* Scale bar heights for small mobile */
  .bar-wrapper:nth-child(1) .bar {
    height: 100px !important;
  }
  .bar-wrapper:nth-child(2) .bar {
    height: 80px !important;
  }
  .bar-wrapper:nth-child(3) .bar {
    height: 62px !important;
  }

  .bar-grade {
    font-size: 10px;
  }

  .bar-label {
    font-size: 9px;
  }

  .baseline {
    bottom: 18px;
  }
}
</style>
