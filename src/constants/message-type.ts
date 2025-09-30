export const Message =  {
    USER: 'user',
    ASSISTANT: 'assistant',
} as const

export type MessageType = typeof Message[keyof typeof Message]