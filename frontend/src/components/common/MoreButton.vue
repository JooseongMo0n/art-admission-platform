<template>
  <button
    class="more-btn"
    type="button"
    :style="buttonStyle"
    @click="$emit('click', $event)"
  >
    <span class="more-btn__text" :style="textStyle">
      <slot>더보기</slot>
    </span>
    <div class="more-btn__icon-wrapper">
      <img
        :src="getIconPath"
        alt="chevron"
        class="more-btn__icon"
        :style="iconStyle"
      />
    </div>
  </button>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  textColor: {
    type: String,
    default: 'primary',
    validator: (value) => ['primary', 'gray', 'white'].includes(value)
  },
  iconColor: {
    type: String,
    default: 'primary',
    validator: (value) => ['primary', 'gray', 'white'].includes(value)
  },
  fontSize: {
    type: [String, Number],
    default: null
  },
  padding: {
    type: String,
    default: '0.125rem 0.125rem 0.125rem 0.625rem'
  },
  gap: {
    type: [String, Number],
    default: 8
  }
})

defineEmits(['click'])

const getIconPath = computed(() => {
  // Use chevron-right icon
  return new URL(`../../assets/icons/chevron-right.svg`, import.meta.url).href
})

const iconStyle = computed(() => {
  if (props.iconColor === 'white') {
    return {
      filter: 'brightness(0) invert(1)'
    }
  } else if (props.iconColor === 'gray') {
    return {
      filter: 'brightness(0) saturate(100%) invert(71%) sepia(8%) saturate(194%) hue-rotate(201deg) brightness(95%) contrast(87%)'
    }
  }
  // primary color (default) - no filter needed
  return {}
})

const textStyle = computed(() => {
  const colorMap = {
    primary: '#345EF8',
    gray: '#A0A3B2',
    white: '#FFFFFF'
  }
  
  const styles = {
    color: colorMap[props.textColor]
  }
  
  if (props.fontSize) {
    styles.fontSize = typeof props.fontSize === 'number' ? `${props.fontSize / 16}rem` : props.fontSize
  }
  
  return styles
})

const buttonStyle = computed(() => {
  const styles = {
    padding: props.padding,
    gap: typeof props.gap === 'number' ? `${props.gap / 16}rem` : props.gap
  }
  
  return styles
})
</script>

<style scoped>
.more-btn {
  display: inline-flex;
  align-items: center;
  border: none;
  cursor: pointer;
  font-family: 'Pretendard', sans-serif;
  white-space: nowrap;
  transition: all 0.2s;
  box-sizing: border-box;
  border-radius: 6.1875rem;
  background-color: #FFFFFF;
}

.more-btn__text {
  font-weight: 600;
  letter-spacing: -0.04em;
  padding: 0 0.0625rem;
}

.more-btn__icon-wrapper {
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.more-btn__icon {
  flex-shrink: 0;
}

/* Chevron icons - 7x12 ratio */
.more-btn__icon[alt="chevron"] {
  width: 1.875rem;
  height: 1.875rem;
}

.more-btn:hover {
  opacity: 0.8;
}

.more-btn:active {
  transform: translateY(0.0625rem);
}
</style>

