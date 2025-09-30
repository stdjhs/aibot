import { config } from 'dotenv';
import axios from 'axios';

// 加载环境变量
config();

// API配置
const apiConfigs = [
  {
    name: 'ModelScope',
    apiKey: process.env.VITE_MODELSCOPE_API_KEY,
    baseURL: process.env.VITE_MODELSCOPE_API_BASE_URL,
    model: process.env.VITE_MODELSCOPE_MODEL,
    testEndpoint: 'chat/completions'
  },
  {
    name: 'DeepSeek',
    apiKey: process.env.VITE_DEEPSEEK_API_KEY,
    baseURL: process.env.VITE_DEEPSEEK_API_BASE_URL,
    model: process.env.VITE_DEEPSEEK_MODEL,
    testEndpoint: 'chat/completions'
  },
  {
    name: '智谱GLM',
    apiKey: process.env.VITE_ZHIPU_API_KEY,
    baseURL: process.env.VITE_ZHIPU_API_BASE_URL,
    model: process.env.VITE_ZHIPU_MODEL,
    testEndpoint: 'chat/completions'
  },
  {
    name: 'SiliconFlow',
    apiKey: process.env.VITE_SILICONFLOW_API_KEY,
    baseURL: process.env.VITE_SILICONFLOW_API_BASE_URL,
    model: process.env.VITE_SILICONFLOW_MODEL,
    testEndpoint: 'chat/completions'
  },
  {
    name: 'QwQ AI',
    apiKey: process.env.VITE_QWQ_API_KEY,
    baseURL: process.env.VITE_QWQ_API_BASE_URL,
    model: process.env.VITE_QWQ_MODEL,
    testEndpoint: 'chat/completions'
  }
];

// 测试单个API
async function testAPI(config) {
  const { name, apiKey, baseURL, model, testEndpoint } = config;
  
  console.log(`\n🔍 测试 ${name} API...`);
  
  // 检查必要的配置
  if (!apiKey || !baseURL || !model) {
    console.log(`❌ ${name}: 缺少必要配置`);
    console.log(`   API Key: ${apiKey ? '✓' : '❌'}`);
    console.log(`   Base URL: ${baseURL ? '✓' : '❌'}`);
    console.log(`   Model: ${model ? '✓' : '❌'}`);
    return false;
  }

  try {
    const url = `${baseURL.replace(/\/$/, '')}/${testEndpoint}`;
    
    // 为ModelScope使用特殊的认证头
    let headers = {
      'Content-Type': 'application/json'
    };
    
    if (name === 'ModelScope') {
      // ModelScope可能使用api-key头
      headers['Authorization'] = `Bearer ${apiKey}`;
      // 也尝试api-key头
      headers['api-key'] = apiKey;
    } else {
      headers['Authorization'] = `Bearer ${apiKey}`;
    }
    
    // 为QwQ AI使用更长的超时时间
    const timeout = name === 'QwQ AI' ? 60000 : 10000;
    
    const response = await axios.post(url, {
      model: model,
      messages: [
        {
          role: "user",
          content: "Hello, this is a test message."
        }
      ],
      max_tokens: 10,
      temperature: 0.1
    }, {
      headers: headers,
      timeout: timeout // QwQ AI需要更长超时时间
    });

    if (response.status === 200) {
      console.log(`✅ ${name}: API连接成功`);
      console.log(`   状态码: ${response.status}`);
      console.log(`   模型: ${model}`);
      return true;
    } else {
      console.log(`⚠️ ${name}: 响应异常 (状态码: ${response.status})`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ${name}: 连接失败`);
    
    if (error.response) {
      console.log(`   状态码: ${error.response.status}`);
      console.log(`   错误信息: ${error.response.data?.error?.message || error.response.statusText}`);
    } else if (error.request) {
      console.log(`   网络错误: 无法连接到服务器`);
    } else {
      console.log(`   错误: ${error.message}`);
    }
    return false;
  }
}

// 主测试函数
async function testAllAPIs() {
  console.log('🚀 开始测试所有API配置...\n');
  
  const results = [];
  
  for (const config of apiConfigs) {
    const result = await testAPI(config);
    results.push({ name: config.name, success: result });
    
    // 为QwQ AI添加更长的延迟，因为免费服务可能需要排队
    const delay = config.name === 'QwQ AI' ? 3000 : 1000;
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  
  // 输出总结
  console.log('\n📊 测试结果总结:');
  console.log('='.repeat(40));
  
  const successCount = results.filter(r => r.success).length;
  const totalCount = results.length;
  
  results.forEach(result => {
    console.log(`${result.success ? '✅' : '❌'} ${result.name}`);
  });
  
  console.log('='.repeat(40));
  console.log(`总计: ${successCount}/${totalCount} 个API可用`);
  
  if (successCount === 0) {
    console.log('\n⚠️ 所有API都无法连接，请检查：');
    console.log('1. 网络连接是否正常');
    console.log('2. API密钥是否有效');
    console.log('3. API服务是否正常运行');
  } else if (successCount < totalCount) {
    console.log('\n⚠️ 部分API无法连接，建议检查失败的API配置');
  } else {
    console.log('\n🎉 所有API都可以正常使用！');
  }
}

// 运行测试
testAllAPIs().catch(console.error);