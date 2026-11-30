<script setup lang="ts">
import type { Issue } from '~/shared/db/schema'
import { PAGE_SIZE } from '~/shared/constants'

definePageMeta({ middleware: 'auth' })

const { clear } = useUserSession()

const page = ref(1)
const actionError = ref('')

const { data, error, refresh } = await useFetch('/api/issues', {
  query: { page },
})

const issueList = computed(() => data.value?.items ?? [])
const total = computed(() => data.value?.total ?? 0)
const pageSize = computed(() => data.value?.pageSize ?? PAGE_SIZE)
const errorMessage = computed(() => actionError.value || (error.value ? errorText(error.value, '获取列表失败, 请稍后重试') : ''))

async function mutate(url: string, options?: { method?: 'PATCH' | 'DELETE', body?: Record<string, unknown> }) {
  actionError.value = ''
  try {
    await $fetch(url, options)
    await refresh()
  }
  catch (err) {
    actionError.value = errorText(err, '操作失败, 请稍后重试')
  }
}

function toggleIssue(issue: Issue) {
  return mutate(`/api/issues/${issue.id}`, {
    method: 'PATCH',
    body: { closed: !issue.closed },
  })
}

function deleteIssue(issueId: number) {
  return mutate(`/api/issues/${issueId}`, { method: 'DELETE' })
}

async function logout() {
  await clear()
  await navigateTo('/login')
}
</script>

<template>
  <div class="min-h-full flex flex-col items-center justify-center">
    <div v-if="errorMessage" class="m-4 rounded-md bg-error/15 px-3 py-2 text-sm text-error" role="alert">
      {{ errorMessage }}
    </div>
    <div class="flex justify-center items-center">
      <table class="w-full border-collapse text-base-content [&_td]:p-2 [&_th]:p-2 [&_th]:text-left [&_th]:font-medium [&_th]:text-base-content/70 [&_tr]:border-b [&_tr]:border-base-content/15">
        <thead>
          <tr>
            <th>姓名</th>
            <th class="hidden md:table-cell">
              班级
            </th>
            <th class="hidden xl:table-cell">
              学号
            </th>
            <th class="hidden lg:table-cell">
              电话
            </th>
            <th>日期</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <TableItem
            v-for="issue in issueList"
            :key="issue.id"
            :issue="issue"
            @toggle-issue="toggleIssue(issue)"
            @delete-issue="deleteIssue(issue.id)"
          />
        </tbody>
      </table>
    </div>

    <div class="mt-4 flex flex-wrap items-center justify-center gap-2 px-2">
      <PaginationRoot
        v-model:page="page"
        :total="total"
        :items-per-page="pageSize"
        :sibling-count="1"
        show-edges
      >
        <PaginationList
          v-slot="{ items }"
          class="flex items-center gap-1 [&>*]:inline-flex [&>*]:h-8 [&>*]:min-w-8 [&>*]:cursor-pointer [&>*]:items-center [&>*]:justify-center [&>*]:rounded-md [&>*]:px-2 [&>*]:text-sm [&>*]:hover:bg-base-content/10 [&>*:disabled]:pointer-events-none [&>*:disabled]:opacity-40 [&>[data-type=ellipsis]]:cursor-default [&>[data-type=ellipsis]]:hover:bg-transparent max-[400px]:[&>*]:h-7 max-[400px]:[&>*]:min-w-7 max-[400px]:[&>*]:px-1"
        >
          <PaginationPrev>
            <Icon name="lucide:chevron-left" class="size-4" />
          </PaginationPrev>
          <template v-for="(item, index) in items" :key="index">
            <PaginationListItem
              v-if="item.type === 'page'"
              :value="item.value"
              class="data-[selected=true]:bg-primary/15 data-[selected=true]:text-primary data-[selected=true]:hover:bg-primary/25"
            />
            <PaginationEllipsis v-else />
          </template>
          <PaginationNext>
            <Icon name="lucide:chevron-right" class="size-4" />
          </PaginationNext>
        </PaginationList>
      </PaginationRoot>
      <button
        class="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-base-content transition-colors hover:bg-base-content/10"
        aria-label="退出登录"
        @click="logout"
      >
        <Icon name="lucide:log-out" class="size-4" />
      </button>
    </div>
  </div>
</template>
