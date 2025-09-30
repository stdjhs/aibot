import { config } from 'dotenv';
import axios from 'axios';

// 加载环境变量
config();

const apiKey = process.env.VITE_QWQ_API_KEY;
const baseURL = process.env.VITE_QWQ_API_BASE_URL;
const model = process.env.VITE_QWQ_MODEL;

console.log('🔍 QwQ AI API 详细测试');
console.log('='.repeat(50));
console.log(`API Key: ${apiKey ? apiKey.substring(0, 10) + '...' : '未设置'}`);
console.log(`Base URL: ${baseURL}`);
console.log(`Model: ${model}`);
console.log('='.repeat(50));

async function testQwQAI() {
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
      timeout: 60000, // 60秒超时，免费服务可能需要排队
      validateStatus: function (status) {
        return status < 500; // 接受所有小于500的状态码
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
    
    if (error.code === 'ECONNREFUSED') {
      console.log('🔌 连接被拒绝 - 服务器可能不可达');
    } else if (error.code === 'ENOTFOUND') {
      console.log('🌐 DNS解析失败 - 域名可能不存在');
    } else if (error.code === 'ETIMEDOUT') {
      console.log('⏰ 连接超时 - 服务器响应太慢');
    } else if (error.response) {
      console.log(`📊 HTTP错误 - 状态码: ${error.response.status}`);
      console.log(`错误信息:`, JSON.stringify(error.response.data, null, 2));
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
    const response = await axios.get('https://api.suanli.cn', {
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
  await testQwQAI();
}

runTests().catch(console.error);