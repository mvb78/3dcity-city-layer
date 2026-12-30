<script setup lang="ts">
const label = useCityLabel()
const copied = ref(false)

/** Share sheet on touch devices, clipboard on a PC, a prompt to copy from where neither works. */
async function share() {
  const url = window.location.href
  if (window.matchMedia('(pointer: coarse)').matches && navigator.share) {
    try {
      await navigator.share({ title: document.title, url })
      return
    } catch (error) {
      if ((error as Error).name === 'AbortError') return
    }
  }
  try {
    await navigator.clipboard.writeText(url)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    window.prompt(label('linkPrompt'), url)
  }
}
</script>

<template>
  <UButton
    :icon="copied ? 'i-lucide-check' : 'i-lucide-share-2'"
    color="neutral"
    variant="outline"
    size="lg"
    class="justify-center rounded-xl font-bold"
    @click="share"
  >
    {{ label(copied ? 'linkCopied' : 'share') }}
  </UButton>
</template>
