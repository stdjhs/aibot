import { config } from 'dotenv';
import axios from 'axios';

// 加载环境变量
config();

const apiKey = process.env.VITE_SILICONFLOW_API_KEY;
const baseURL = process.env.VITE_SILICONFLOW_API_BASE_URL;
const model = process.env.VITE_SILICONFLOW_MODEL;

console.log('🔍 心流 SiliconFlow API 详细测试');
console.log('='.repeat(50));
console.log(`API Key: ${apiKey ? apiKey.substring(0, 10) + '...' : '未设置'}`);
console.log(`Base URL: ${baseURL}`);
console.log(`Model: ${model}`);
console.log('='.repeat(50));

async function testSiliconFlow() {
  if (!apiKey || !baseURL || !model) {
    console.log('❌ 缺少必要的配置信息');
    return;
  }

  const url = `${baseURL}/chat/completions`;
  console.log(`\n📡 请求URL: ${url}`);

  const headers = {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json'
  };

  const payload = {
    model: model,
    messages: [
      {
        role: "user",
        content: "Hello, this is a test message."
      }
    ],
    max_tokens: 10,
    temperature: 0.1
  };

  console.log(`\n📝 请求体:`, JSON.stringify(payload, null, 2));
  console.log(`\n🔐 请求头:`, JSON.stringify(headers, null, 2));

  try {
    console.log('\n🚀 发送请求...');
    
    const response = await axios.post(url, payload, {
      headers: headers,
      timeout: 15000,
      validateStatus: function (status) {
        return status < 500;
      }
    });

    console.log(`\n📊 响应状态码: ${response.status}`);
    
    if (response.status === 200) {
      console.log(`✅ 成功!`);
      console.log(`响应数据:`, JSON.stringify(response.data, null, 2));
    } else {
      console.log(`⚠️ 非200状态码`);
      console.log(`响应数据:`, JSON.stringify(response.data, null, 2));
    }

  } catch (error) {
    console.log('\n❌ 请求失败');
    
    if (error.response) {
      console.log(`📊 HTTP错误 - 状态码: ${error.response.status}`);
      console.log(`错误信息:`, JSON.stringify(error.response.data, null, 2));
      
      // 分析常见错误
      if (error.response.status === 401) {
        console.log('\n💡 401错误可能的原因:');
        console.log('1. API密钥无效或已过期');
        console.log('2. API密钥格式不正确');
        console.log('3. 账户余额不足或权限不够');
      } else if (error.response.status === 404) {
        console.log('\n💡 404错误可能的原因:');
        console.log('1. API端点地址不正确');
        console.log('2. 模型名称不存在');
      }
    } else if (error.request) {
      console.log('📡 网络错误 - 无法连接到服务器');
      console.log('错误详情:', error.message);
    } else {
      console.log('❓ 未知错误:', error.message);
    }
  }
}

// 先测试网络连通性
async function testConnectivity() {
  console.log('\n🌐 测试网络连通性...');
  
  try {
    const response = await axios.get('https://apis.iflow.cn', {
      timeout: 10000,
      validateStatus: function (status) {
        return status < 500;
      }
    });
    console.log(`✅ 基础连接成功 - 状态码: ${response.status}`);
  } catch (error) {
    console.log('❌ 基础连接失败');
    if (error.code) {
      console.log(`错误代码: ${error.code}`);
    }
    console.log(`错误信息: ${error.message}`);
  }
}

async function runTests() {
  await testConnectivity();
  await testSiliconFlow();
}

runTests().catch(console.error);