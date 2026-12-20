import { ref, computed, watch } from 'vue'
import { formatNumberInput, parseNumber } from '@/utils/format'

/**
 * 가격 입력 composable
 * 천 단위 콤마 자동 포맷팅 지원
 *
 * @param {Ref<number|null>} modelValue - 실제 숫자 값을 저장할 ref
 * @returns {Object} displayValue (표시용 문자열), handleInput (입력 핸들러)
 *
 * @example
 * const price = ref(null)
 * const { displayValue, handleInput } = usePriceInput(price)
 * // template: <input :value="displayValue" @input="handleInput" />
 */
export function usePriceInput(modelValue) {
  // 표시용 포맷팅된 문자열
  const displayValue = computed(() => {
    if (modelValue.value === null || modelValue.value === undefined) return ''
    return formatNumberInput(modelValue.value)
  })

  // 입력 핸들러
  const handleInput = (event) => {
    const input = event.target
    const cursorPos = input.selectionStart
    const oldValue = input.value
    const oldLength = oldValue.length

    // 숫자만 추출하여 저장
    const numValue = parseNumber(event.target.value)
    modelValue.value = numValue

    // 포맷팅된 새 값
    const newValue = numValue !== null ? formatNumberInput(numValue) : ''
    const newLength = newValue.length

    // 커서 위치 조정 (콤마 추가/제거 시)
    if (input.value !== newValue) {
      input.value = newValue
      const diff = newLength - oldLength
      const newCursorPos = Math.max(0, cursorPos + diff)
      input.setSelectionRange(newCursorPos, newCursorPos)
    }
  }

  return {
    displayValue,
    handleInput
  }
}

export default usePriceInput
