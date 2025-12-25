import google.generativeai as genai
from ..config import config

genai.configure(api_key=config.GEMINI_API_KEY)

# Switch to 2.0-flash-lite (Checked availability: Present)
model = genai.GenerativeModel('gemini-2.0-flash-lite')

async def translate_text(text: str, target_language: str = "Vietnamese") -> str:
    system_instruction = """Bạn là biên tập viên tiểu thuyết cao cấp. Nhiệm vụ:
1. Viết lại văn bản convert sang tiếng Việt mượt mà, văn phong phù hợp thể loại (Tiên hiệp/Ngôn tình), bỏ cấu trúc ngữ pháp Trung Quốc.
2. Giữ nguyên tính cách nhân vật.
3. Cuối bài viết, hãy tạo một phần riêng có tiêu đề "--- IMAGE PROMPT ---" và viết 2 prompt tiếng Anh mô tả cảnh đắt giá nhất chương đó để dùng cho Midjourney."""

    prompt = f"{system_instruction}\n\nRaw Text (Convert):\n{text}"
    
    # Simple Retry Logic for 429 (Rate Limit)
    import asyncio
    retries = 3
    base_delay = 2 # seconds

    for attempt in range(retries):
        try:
            response = await model.generate_content_async(prompt)
            return response.text
        except Exception as e:
            error_str = str(e)
            if "429" in error_str or "quota" in error_str.lower():
                print(f"Rate limit hit! Retrying in {base_delay}s... (Attempt {attempt + 1}/{retries})")
                await asyncio.sleep(base_delay)
                base_delay *= 2 # Exponential backoff
            else:
                print(f"Error communicating with Gemini: {e}")
                return f"Error: {str(e)}"
    
    return "Error: Failed after retries due to Rate Limiting (429). Please try again later."
