<template>
  <div class="content-wrapper">
    <slot></slot>
  </div>
</template>

<style scoped>
.content-wrapper {
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  min-width: 1728px;
  width: 1728px;
  margin: 0 auto;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .content-wrapper {
    min-width: 100%;
    width: 100%;
  }
}
</style>
