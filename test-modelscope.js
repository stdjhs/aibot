import { config } from 'dotenv';
import axios from 'axios';

// 加载环境变量
config();

const apiKey = process.env.VITE_MODELSCOPE_API_KEY;
const baseURL = process.env.VITE_MODELSCOPE_API_BASE_URL;
const model = process.env.VITE_MODELSCOPE_MODEL;

console.log('🔍 ModelScope API 详细测试');
console.log('='.repeat(50));
console.log(`API Key: ${apiKey ? apiKey.substring(0, 10) + '...' : '未设置'}`);
console.log(`Base URL: ${baseURL}`);
console.log(`Model: ${model}`);
console.log('='.repeat(50));

async function testModelScope() {
  if (!apiKey || !baseURL || !model) {
    console.log('❌ 缺少必要的配置信息');
    return;
  }

  const url = `${baseURL}chat/completions`;
  console.log(`\n📡 请求URL: ${url}`);

  // 测试不同的认证方式
  const authMethods = [
    {
      name: 'Bearer Token',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    },
    {
      name: 'API Key Header',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json'
      }
    },
    {
      name: 'X-API-Key Header',
      headers: {
        'X-API-Key': apiKey,
        'Content-Type': 'application/json'
      }
    },
    {
      name: 'Authorization without Bearer',
      headers: {
        'Authorization': apiKey,
        'Content-Type': 'application/json'
      }
    }
  ];

  const payload = {
    model: model,
    messages: [
      {
        role: "user",
        content: "Hello"
      }
    ],
    max_tokens: 5,
    temperature: 0.1
  };

  console.log(`\n📝 请求体:`, JSON.stringify(payload, null, 2));

  for (const method of authMethods) {
    console.log(`\n🔐 测试认证方式: ${method.name}`);
    console.log(`请求头:`, JSON.stringify(method.headers, null, 2));
    
    try {
      const response = await axios.post(url, payload, {
        headers: method.headers,
        timeout: 15000
      });

      console.log(`✅ 成功! 状态码: ${response.status}`);
      console.log(`响应:`, JSON.stringify(response.data, null, 2));
      return; // 成功后退出
    } catch (error) {
      if (error.response) {
        console.log(`❌ 失败 - 状态码: ${error.response.status}`);
        console.log(`错误信息:`, JSON.stringify(error.response.data, null, 2));
      } else if (error.request) {
        console.log(`❌ 网络错误: 无法连接到服务器`);
      } else {
        console.log(`❌ 错误: ${error.message}`);
      }
    }
  }

  console.log('\n❌ 所有认证方式都失败了');
}

testModelScope().catch(console.error);