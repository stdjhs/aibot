import {  ChatOpenAI } from '@langchain/openai'

export interface ModelConfig {
  name: string
  apiKey: string
  baseURL: string
  modelName: string
}

export interface ModelOption {
  label: string
  value: string
  config: ModelConfig
}

// 动态获取当前域名和端口
const getBaseUrl = (path: string) => {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${path}`
  }
  // 开发环境回退
  return `http://localhost:5173${path}`
}

export const models: ModelOption[] = [
  {
    label: 'Qwen2.5-Coder-32B-Instruct',
    value: 'modelscope',
    config: {
      name: 'ModelScope',
      apiKey: import.meta.env.VITE_MODELSCOPE_API_KEY,
      baseURL: getBaseUrl('/api/modelscope'),
      modelName: import.meta.env.VITE_MODELSCOPE_MODEL
    }
  },
  {
    label: 'GLM-4-Flash',
    value: 'zhipu',
    config: {
      name: 'Zhipu GLM',
      apiKey: import.meta.env.VITE_ZHIPU_API_KEY,
      baseURL: getBaseUrl('/api/zhipu'),
      modelName: import.meta.env.VITE_ZHIPU_MODEL
    }
  },
  {
    label: 'Kimi-K2-0905',
    value: 'siliconflow',
    config: {
      name: 'SiliconFlow',
      apiKey: import.meta.env.VITE_SILICONFLOW_API_KEY,
      baseURL: getBaseUrl('/api/siliconflow'),
      modelName: import.meta.env.VITE_SILICONFLOW_MODEL
    }
  },
  {
    label: 'QwQ-32B',
    value: 'qwq',
    config: {
      name: 'QwQ AI',
      apiKey: import.meta.env.VITE_QWQ_API_KEY,
      baseURL: getBaseUrl('/api/qwq'),
      modelName: import.meta.env.VITE_QWQ_MODEL
    }
  }
]

export const createChatModel = (config: ModelConfig): ChatOpenAI => {
  return new ChatOpenAI({
    openAIApiKey: config.apiKey,
    modelName: config.modelName,
    streaming: true,
    configuration: {
      baseURL: config.baseURL
    }
  })
}