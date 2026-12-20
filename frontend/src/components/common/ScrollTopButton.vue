<template>
  <button
    class="scroll-top-button"
    @click="scrollToTop"
    aria-label="맨 위로 스크롤"
  >
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12 5L12 19M12 5L19 12M12 5L5 12"
        stroke="white"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </button>
</template>

<script setup>
const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
};
</script>

<style scoped>
.scroll-top-button {
  position: fixed;
  bottom: 40px;
  right: 28px;
  width: 48px;
  height: 48px;
  background-color: #1144ff;
  border: none;
  border-radius: 79px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  box-shadow: 0 4px 12px rgba(17, 68, 255, 0.3);
  transition: all 0.2s;
  z-index: 1000;
}

.scroll-top-button:hover {
  background-color: #0d35cc;
  transform: translateY(-2px);
}

.scroll-top-button svg {
  width: 24px;
  height: 24px;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .scroll-top-button {
    bottom: 35px;
    right: 25px;
    width: 54px;
    height: 54px;
  }
}
</style>
