<template>
  <button
    class="btn"
    :type="type"
    :style="buttonStyle"
    @click="$emit('click', $event)"
  >
    <div v-if="iconPosition === 'left' && iconType" class="btn__icon-wrapper">
      <img
        :src="getIconPath"
        :alt="iconType"
        class="btn__icon btn__icon--left"
        :style="[iconStyle, { transform: 'scaleX(-1)' }]"
      />
    </div>
    <span class="btn__text">
      <slot>버튼</slot>
    </span>
    <div v-if="iconPosition === 'right' && iconType" class="btn__icon-wrapper">
      <img
        :src="getIconPath"
        :alt="iconType"
        class="btn__icon btn__icon--right"
        :style="iconStyle"
      />
    </div>
  </button>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  // Layout props
  padding: {
    type: String,
    default: '0.4375rem 1.125rem'
  },
  gap: {
    type: [String, Number],
    default: 8
  },
  
  // Border props
  borderStyle: {
    type: String,
    default: 'none',
    validator: (value) => ['none', 'solid', 'dashed', 'dotted'].includes(value)
  },
  borderWidth: {
    type: String,
    default: '0.0625rem'
  },
  borderColor: {
    type: String,
    default: '#1144FF'
  },
  borderRadius: {
    type: String,
    default: '0.375rem'
  },
  
  // Text props
  fontSize: {
    type: [String, Number],
    default: 16
  },
  fontWeight: {
    type: [String, Number],
    default: 600
  },
  textColor: {
    type: String,
    default: '#1144FF'
  },
  
  // Background
  backgroundColor: {
    type: String,
    default: '#E3E9FF'
  },
  
  // Icon props (keeping original)
  iconPosition: {
    type: String,
    default: 'none',
    validator: (value) => ['none', 'left', 'right'].includes(value)
  },
  iconType: {
    type: String,
    default: null,
    validator: (value) => !value || ['chevron', 'arrow'].includes(value)
  },
  iconColor: {
    type: String,
    default: 'primary',
    validator: (value) => ['primary', 'white', 'gray', 'custom'].includes(value)
  },
  iconColorValue: {
    type: String,
    default: null
  },
  
  // Button type
  type: {
    type: String,
    default: 'button'
  }
})

defineEmits(['click'])

const getIconPath = computed(() => {
  if (!props.iconType || props.iconPosition === 'none') return null

  // Use specific color version if available
  let suffix = ''
  if (props.iconColor === 'gray') {
    suffix = '-grey'
  } else if (props.iconColor === 'white') {
    suffix = '-white'
  }
  // Always use right icon, will flip it with CSS for left position
  return new URL(`../../assets/icons/${props.iconType}-right${suffix}.svg`, import.meta.url).href
})

const buttonStyle = computed(() => {
  const styles = {
    padding: props.padding,
    gap: typeof props.gap === 'number' ? `${props.gap / 16}rem` : props.gap,
    fontSize: typeof props.fontSize === 'number' ? `${props.fontSize / 16}rem` : props.fontSize,
    fontWeight: props.fontWeight,
    color: props.textColor,
    backgroundColor: props.backgroundColor,
    borderRadius: props.borderRadius
  }
  
  // Add border styles
  if (props.borderStyle !== 'none') {
    styles.borderStyle = props.borderStyle
    styles.borderWidth = props.borderWidth
    styles.borderColor = props.borderColor
  } else {
    styles.border = 'none'
  }

  return styles
})

const iconStyle = computed(() => {
  if (props.iconColor === 'white' || props.iconColor === 'gray') {
    // Use color-specific SVG file directly, no filter needed
    return {}
  } else if (props.iconColor === 'custom' && props.iconColorValue) {
    // For custom colors, we'll need to apply a filter or use the color directly
    // This is a simplified approach - you might want to enhance this
    return {
      filter: `brightness(0) saturate(100%)`
    }
  }
  // primary color (default) - no filter needed
  return {}
})
</script>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-family: 'Pretendard', sans-serif;
  white-space: nowrap;
  transition: all 0.2s;
  box-sizing: border-box;
  letter-spacing: -0.04em;
  line-height: 1;
}

/* Icon Styles */
.btn__icon-wrapper {
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.btn__icon {
  flex-shrink: 0;
}

/* Chevron icons - 7x12 ratio */
.btn__icon[alt="chevron"] {
  width: 2rem;
  height: 2rem;
}

/* Arrow icons - 16x16 ratio */
.btn__icon[alt="arrow"] {
  width: 1rem;
  height: 1rem;
}

.btn__text {
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  padding: 0 0.0625rem;
}

.btn--icon-left .btn__text {
  margin-left: 0;
}

.btn--icon-right .btn__text {
  margin-right: 0;
}

/* Hover Effects */
.btn:hover {
  opacity: 0.9;
}

.btn:active {
  transform: translateY(0.0625rem);
}
</style>

