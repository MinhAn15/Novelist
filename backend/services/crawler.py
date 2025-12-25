import httpx
from bs4 import BeautifulSoup

class CrawlerService:
    async def crawl_url(self, url: str):
        headers = {
             "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
        async with httpx.AsyncClient(follow_redirects=True) as client:
            try:
                response = await client.get(url, headers=headers)
                response.raise_for_status()
            except Exception as e:
                return {"error": f"Failed to fetch URL: {str(e)}"}

        soup = BeautifulSoup(response.text, 'html.parser')

        # 1. Get Title
        title = soup.title.string if soup.title else ""
        if " | " in title: # Cleanup standard suffix
             title = title.split(" | ")[0]
        
        # 2. Get Content - Strategy: Try common selectors, then fallback to longest text div
        content = ""
        selectors = [
            '#chapter-c', 
            '.chapter-c', 
            '#content', 
            '.chapter-content', 
            '.content',
            'div[itemprop="articleBody"]'
        ]
        
        for selector in selectors:
            element = soup.select_one(selector)
            if element:
                # Basic cleanup
                text = element.get_text(separator="\n", strip=True)
                if len(text) > 200: # Verification threshold
                    content = text
                    break
        
        # Fallback: Find div with most text if no selector matched
        if not content:
             divs = soup.find_all('div')
             max_len = 0
             for div in divs:
                 # Exclude common headers/footers based on class names logic can be added here
                 text = div.get_text(separator="\n", strip=True)
                 if len(text) > max_len:
                     max_len = len(text)
                     content = text

        if not content:
            return {"error": "Could not extract content from this URL."}

        return {
            "title": title.replace("Thứ nhất chương", "Chương 1").strip(), # Basic heuristic cleanup
            "content": content
        }

crawler = CrawlerService()
