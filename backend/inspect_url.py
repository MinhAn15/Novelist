import httpx
from bs4 import BeautifulSoup

async def inspect_url(url: str):
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
    }
    async with httpx.AsyncClient(follow_redirects=True) as client:
        response = await client.get(url, headers=headers)
        soup = BeautifulSoup(response.text, 'html.parser')
        
        print(f"Title: {soup.title.string if soup.title else 'No Title'}")
        
        # Try to find potential content containers by ID or Class
        for tag in soup.find_all(['div', 'article'], id=True):
             if 'content' in tag['id'] or 'chapter' in tag['id']:
                 print(f"Found ID: {tag['id']}")
                 print(f"Sample: {tag.get_text()[:50]}...")

        for tag in soup.find_all(['div', 'article'], class_=True):
             classes = tag.get('class')
             if any('content' in c or 'chapter' in c for c in classes):
                 print(f"Found Class: {classes}")
                 print(f"Sample: {tag.get_text()[:50]}...")

if __name__ == "__main__":
    import asyncio
    asyncio.run(inspect_url("https://hotruyen1.com/chuong/lu-bo-nhan-sinh-may-mo-phong-chuong-1-313533303334332D31302D312D3139303433372D30"))
