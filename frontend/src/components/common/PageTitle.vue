<template>
    <div class="page-title-section">
        <h1 class="page-title">{{ title }}</h1>
        <p class="page-subtitle" v-html="subtitle"></p>
    </div>
</template>

<script setup>
defineProps({
    title: {
        type: String,
        required: true
    },
    subtitle: {
        type: String,
        required: true
    }
})
</script>

<style scoped>
.page-title-section {
    margin-bottom: 40px;
}

.page-title {
    font-size: 56px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -2.24px;
    color: #0F0F0F;
    margin: 0 0 20px 0;
}

.page-subtitle {
    font-size: 20px;
    font-weight: 400;
    line-height: 1.8;
    letter-spacing: -0.8px;
    color: #3A3A3A;
    margin: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .page-title-section {
        padding-top: 72px;
        margin-bottom: 0;
    }

    .page-title {
        font-size: 32px;
        letter-spacing: -1.28px;
    }

    .page-subtitle {
        font-size: 16px;
        letter-spacing: -0.64px;
    }
}
</style>
