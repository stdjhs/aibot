<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

interface Props {
  options: {
    label: string
    value: string
  }[]
  modelValue?: string
}

defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const isOpen = ref(false)
const dropdownRef = ref<HTMLDivElement | null>(null)

const toggleDropdown = (event: Event) => {
  event.preventDefault()
  event.stopPropagation()
  console.log('Toggle dropdown clicked, current state:', isOpen.value)
  isOpen.value = !isOpen.value
  console.log('New state:', isOpen.value)
}

const selectOption = (value: string) => {
  console.log('Selecting option:', value);
  
  emit('update:modelValue', value)
  isOpen.value = false
}

const handleClickOutside = (event: MouseEvent) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <div ref="dropdownRef" class="relative inline-block">
    <button
      @click="toggleDropdown"
      type="button"
      class="w-10 h-10 flex items-center justify-center cursor-pointer rounded-xl glass-morphism border border-purple-500/30 hover:border-purple-400/50 text-purple-300 hover:text-purple-200 transition-all duration-200 shadow-lg hover:shadow-xl pulse-glow"
      :class="{ 'ring-2 ring-purple-500/50 border-purple-400/50': isOpen }"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5">
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
    </button>

    <Transition
      enter-active-class="transition ease-out duration-200"
      enter-from-class="opacity-0 scale-95 translate-y-1"
      enter-to-class="opacity-100 scale-100 translate-y-0"
      leave-active-class="transition ease-in duration-150"
      leave-from-class="opacity-100 scale-100 translate-y-0"
      leave-to-class="opacity-0 scale-95 translate-y-1"
    >
      <div
        v-if="isOpen"
        class="absolute right-0 top-full mt-2 w-56 glass-morphism border border-purple-500/30 rounded-xl shadow-xl backdrop-blur-xl z-50 overflow-hidden"
      >
        <div class="p-2">
          <div class="text-xs font-medium text-purple-300 px-3 py-2 mb-1 neon-glow">
            选择AI模型
          </div>
          <button
            v-for="option in options"
            :key="option.value"
            @click="selectOption(option.value)"
            class="flex items-center justify-between w-full px-3 py-2.5 text-left rounded-lg hover:bg-purple-500/20 transition-all duration-200 group"
            :class="{
              'bg-purple-500/20 text-purple-200 ring-1 ring-purple-400/50': option.value === modelValue,
              'text-purple-300 hover:text-purple-200': option.value !== modelValue
            }"
          >
            <div class="flex items-center space-x-3">
              <div
                class="w-2 h-2 rounded-full transition-all duration-200"
                :class="{
                  'bg-purple-400 pulse-glow': option.value === modelValue,
                  'bg-purple-600 group-hover:bg-purple-400': option.value !== modelValue
                }"
              ></div>
              <span class="font-medium neon-glow">{{ option.label }}</span>
            </div>
            <svg
              v-if="option.value === modelValue"
              xmlns="http://www.w3.org/2000/svg"
              class="w-4 h-4 text-purple-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M20 6L9 17l-5-5"/>
            </svg>
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>