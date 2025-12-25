import google.generativeai as genai
from ..config import config

genai.configure(api_key=config.GEMINI_API_KEY)

# Switch to generic latest lite model for best stability
model = genai.GenerativeModel('gemini-flash-lite-latest')

async def translate_text(text: str, target_language: str = "Vietnamese") -> str:
    system_instruction = """Bạn là biên tập viên tiểu thuyết cao cấp. Nhiệm vụ:
1. Viết lại văn bản convert sang tiếng Việt mượt mà, văn phong phù hợp thể loại (Tiên hiệp/Ngôn tình), bỏ cấu trúc ngữ pháp Trung Quốc.
2. Giữ nguyên tính cách nhân vật.
3. Cuối bài viết, hãy tạo một phần riêng có tiêu đề "--- IMAGE PROMPT ---" và viết 2 prompt tiếng Anh mô tả cảnh đắt giá nhất chương đó để dùng cho Midjourney.

QUAN TRỌNG: CHỈ TRẢ VỀ NỘI DUNG TRUYỆN ĐÃ BIÊN TẬP. KHÔNG ĐƯỢC CÓ LỜI CHÀO HỎI, KHÔNG GIẢI THÍCH, KHÔNG "MỞ BÀI" (Vd: "Tuyệt vời, tôi sẽ...")."""

    prompt = f"{system_instruction}\n\nRaw Text (Convert):\n{text}"
    
    # Enhanced Retry Logic
    import asyncio
    retries = 5
    base_delay = 4 # seconds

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
    
    return "Error: Failed after 5 retries due to Rate Limiting. Try creating a new Cloud Project."
