<script setup lang="ts">
import { ref, watch,nextTick } from 'vue'
import { models, createChatModel } from './config/models'
import Dropdown from './components/Dropdown.vue'
import DarkModeToggle from './components/DarkModeToggle.vue'
import { StringOutputParser } from '@langchain/core/output_parsers'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import { Message, type MessageType } from './constants/message-type'
import 'highlight.js/styles/github.css'

interface Messages {
  type: MessageType,
  content: string,
  modelName?: string
}

const md = new MarkdownIt({
  highlight: function (str, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return hljs.highlight(str, { language: lang }).value
      } catch (__) { }
    }
    return '' // 使用默认的转义
  }
})

const messages = ref<Messages[]>([])
const inputMessage = ref('')
const isLoading = ref(false)
const currentModel = ref(models[0].value)
const messageListRef = ref<HTMLUListElement | null>(null)

const chat = ref(createChatModel(models[0].config))
const placeholderValue = ref('')

const scrollToBottom = () => {
  if (messageListRef.value) {
    messageListRef.value.scrollTop = messageListRef.value.scrollHeight
  }
}

watch(() => messages.value.length, () => {
  nextTick(() => {
    scrollToBottom()
  })
})

watch(() => placeholderValue.value, () => {
  nextTick(() => {
    scrollToBottom()
  })
})

const handleModelChange = (value: string) => {
  console.log(value);
  
  const model = models.find(m => m.value === value)
  console.log("model:",model);
  
  if (model) {
    currentModel.value = value
    chat.value = createChatModel(model.config)
  }
}

watch(() => currentModel.value, (newValue) => {
  handleModelChange(newValue)
})

const sendMessage = async () => {
  if (!inputMessage.value.trim() || isLoading.value) return

  const userMessage = inputMessage.value
  messages.value.push({
    type: Message.USER,
    content: userMessage
  })
  inputMessage.value = ''

  isLoading.value = true

  // 获取当前模型信息
  const currentModelInfo = models.find(m => m.value === currentModel.value)

  try {
    const stream = await chat.value
      .pipe(new StringOutputParser())
      .stream(userMessage)

    for await (const chunk of stream) {
      placeholderValue.value += chunk
    }
    messages.value.push({
      type: Message.ASSISTANT,
      content: placeholderValue.value,
      modelName: currentModelInfo?.label
    })

  } catch (error) {
    console.error('Error:', error)
    messages.value.push({
      type: Message.ASSISTANT,
      content:'抱歉，发生了一些错误，请稍后重试。',
      modelName: currentModelInfo?.label
    })
  } finally {
    isLoading.value = false
    placeholderValue.value = ''
  }
}
</script>

<template>
  <div class="min-h-screen flex flex-col bg-white dark:bg-black cyber-grid">
    <!-- Matrix Rain Effect -->
    <div class="matrix-rain"></div>

    <!-- Animated Background Particles -->
    <div class="fixed inset-0 pointer-events-none z-0">
      <div class="absolute top-10 left-10 w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
      <div class="absolute top-20 right-20 w-1 h-1 bg-blue-400 rounded-full animate-ping"></div>
      <div class="absolute bottom-20 left-20 w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
      <div class="absolute bottom-40 right-10 w-1.5 h-1.5 bg-pink-500 rounded-full animate-ping"></div>
      <div class="absolute top-1/2 left-1/4 w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
      <div class="absolute top-1/3 right-1/3 w-1 h-1 bg-purple-400 rounded-full animate-ping"></div>
    </div>

    <!-- Sticky Header -->
    <header class="sticky top-0 z-50 glass-morphism border-b border-purple-500/30 backdrop-blur-xl bg-white/90 dark:bg-black/90">
      <div class="max-w-4xl mx-auto px-4 py-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 neon-border rounded-xl flex items-center justify-center pulse-glow">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <h1 class="text-xl font-bold holographic-text">AI Chat</h1>
          </div>
          <div class="flex items-center space-x-3">
            <Dropdown :options="models" v-model="currentModel" />
            <DarkModeToggle />
          </div>
        </div>
      </div>
    </header>

    <!-- Chat Container -->
    <main class="flex-1 flex flex-col max-w-4xl mx-auto w-full">
      <!-- Messages Area -->
      <div class="flex-1 overflow-hidden">
        <!-- Empty State -->
        <div v-if="messages.length === 0" class="flex flex-col items-center justify-center h-full px-4 py-16 relative">
          <div class="w-20 h-20 neon-border rounded-2xl flex items-center justify-center mb-8 pulse-glow animate-float">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-10 h-10 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <h2 class="text-3xl font-bold mb-4 holographic-text neon-glow">开始对话</h2>
          <p class="text-purple-300 text-center max-w-md text-lg">
            选择一个<span class="neon-glow text-cyan-400">AI模型</span>，然后开始你的对话。我会尽力帮助你解答问题。
          </p>
          <div class="mt-8 flex space-x-4">
            <div class="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
            <div class="w-2 h-2 bg-blue-500 rounded-full animate-pulse" style="animation-delay: 0.2s;"></div>
            <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse" style="animation-delay: 0.4s;"></div>
          </div>
        </div>

        <!-- Messages List -->
        <ul v-else ref="messageListRef" class="flex flex-col space-y-6 p-4 pb-6 overflow-y-auto h-full">
          <li v-for="message in messages" :key="message.content" class="flex flex-col">
            <!-- User Message -->
            <div v-if="message.type === Message.USER" class="flex justify-end">
              <div class="flex flex-col items-end max-w-[85%]">
                <!-- User Name Badge -->
                <div class="text-xs text-purple-300 mb-2 flex items-center">
                  <div class="w-4 h-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mr-2 pulse-glow">
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-2.5 h-2.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                  </div>
                  <span class="neon-glow">AtlasLIU</span>
                </div>
                <!-- Message Content -->
                <div class="cyber-card p-4 relative overflow-hidden group">
                  <div class="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-pink-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div class="prose prose-sm prose-invert dark:prose-invert max-w-none text-gray-900 dark:text-white [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 relative z-10"
                       v-html="md.render(message.content)"></div>
                </div>
              </div>
            </div>
            
            <!-- AI Message -->
            <div v-else class="flex flex-col max-w-[85%]">
              <!-- Model Badge -->
              <div v-if="message.modelName"
                   class="text-xs text-cyan-300 mb-2 flex items-center">
                <div class="w-4 h-4 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-full flex items-center justify-center mr-2 pulse-glow">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-2.5 h-2.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2h-4v1.27c.6.34 1 .99 1 1.73a2 2 0 1 1-4 0c0-.74.4-1.39 1-1.73V15H5a2 2 0 0 1-2-2v-1a1 1 0 0 1 1-1h1V9a2 2 0 0 1 2-2h4V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/>
                  </svg>
                </div>
                <span class="neon-glow">{{ message.modelName }}</span>
              </div>
              <!-- AI Message Content -->
              <div class="cyber-card p-4 relative overflow-hidden group">
                <div class="absolute inset-0 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div class="prose prose-invert dark:prose-invert max-w-none text-gray-900 dark:text-white [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 relative z-10"
                     v-html="md.render(message.content)"></div>
              </div>
            </div>
          </li>
          
          <!-- Loading State -->
          <li v-show="isLoading" class="flex flex-col max-w-[85%]">
            <!-- Current Model Badge -->
            <div class="text-xs text-cyan-300 mb-2 flex items-center">
              <div class="w-4 h-4 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-full flex items-center justify-center mr-2 pulse-glow">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-2.5 h-2.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2h-4v1.27c.6.34 1 .99 1 1.73a2 2 0 1 1-4 0c0-.74.4-1.39 1-1.73V15H5a2 2 0 0 1-2-2v-1a1 1 0 0 1 1-1h1V9a2 2 0 0 1 2-2h4V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/>
                </svg>
              </div>
              <span class="neon-glow">{{ models.find(m => m.value === currentModel)?.label }}</span>
            </div>
            <!-- Loading Content -->
            <div class="cyber-card p-4 relative overflow-hidden">
              <div class="prose prose-invert dark:prose-invert max-w-none text-gray-900 dark:text-white [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                <div v-if="placeholderValue" v-html="md.render(placeholderValue)"></div>
                <div class="flex items-center space-x-2 text-cyan-300">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="animate-spin neon-glow">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  <span class="text-sm neon-glow">AI正在思考...</span>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </div>

      <!-- Sticky Composer -->
      <div class="sticky bottom-0 glass-morphism border-t border-purple-500/30 backdrop-blur-xl bg-white/90 dark:bg-black/90">
        <div class="p-4">
          <div class="flex items-end space-x-3 max-w-4xl mx-auto">
            <div class="flex-1 relative">
              <textarea
                v-model="inputMessage"
                @keydown.enter.exact.prevent="sendMessage"
                @keydown.enter.shift.exact="inputMessage += '\n'"
                rows="1"
                class="cyber-input resize-none w-full px-4 py-3 pr-14"
                placeholder="输入消息... (Shift+Enter 换行)"
                :disabled="isLoading"
                style="min-height: 48px; max-height: 120px;"
                @input="(event) => {
                  const target = event.target as HTMLTextAreaElement;
                  if (target) {
                    target.style.height = 'auto';
                    target.style.height = Math.min(target.scrollHeight, 120) + 'px';
                  }
                }"
              ></textarea>
              <button
                @click="sendMessage"
                :disabled="isLoading || !inputMessage.trim()"
                class="absolute right-2 bottom-2 w-10 h-10 cyber-button disabled:opacity-50 disabled:cursor-not-allowed rounded-xl flex items-center justify-center"
              >
                <svg v-if="!isLoading" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-white animate-spin neon-glow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
