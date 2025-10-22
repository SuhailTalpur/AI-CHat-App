const axios = require('axios')

const HF_API_TOKEN = process.env.HF_API_TOKEN // Add your token to .env

async function callHuggingFace(model, inputs) {
  const url = `https://api-inference.huggingface.co/models/${model}`
  try {
    const response = await axios.post(url, inputs, {
      headers: {
        Authorization: `Bearer ${HF_API_TOKEN}`,
        'Content-Type': 'application/json'
      }
    })
    return response.data
  } catch (err) {
    console.error('HuggingFace API error:', err.response?.data || err.message)
    throw err
  }
}

module.exports = { callHuggingFace }