<script setup lang="ts">
const passwd = ref('')
const loading = ref(false)
const powProgress = ref(0)
const powPercent = computed(() => Math.min(100, Math.max(0, Math.round(powProgress.value))))

const toast = useToast()

const { loggedIn, fetch: refreshSession } = useUserSession()

if (loggedIn.value) {
  await navigateTo('/manage')
}

async function login() {
  loading.value = true
  powProgress.value = 0
  try {
    await $fetch('/api/session', {
      method: 'POST',
      body: {
        password: passwd.value,
        capToken: await solveCap((progress) => {
          powProgress.value = progress
        }),
      },
    })
    await refreshSession()
    await navigateTo('/manage')
  }
  catch (error) {
    toast.error(errorText(error, '登录失败, 请稍后重试'))
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-full flex items-center justify-center">
    <form class="flex w-72 flex-col gap-3" @submit.prevent="login">
      <AppInput v-model="passwd" type="password" placeholder="PassWord" />
      <AppButton type="submit" :disabled="loading" class="overflow-hidden">
        <span
          v-if="loading"
          class="h-0.5 w-full max-w-32 overflow-hidden rounded-full bg-white/25"
          role="progressbar"
          aria-label="人机验证进度"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="powPercent"
        >
          <span class="block h-full rounded-full bg-white transition-[width] duration-200" :style="{ width: `${powPercent}%` }" />
        </span>
        <template v-else>
          LOGIN
        </template>
      </AppButton>
    </form>
  </div>
</template>
