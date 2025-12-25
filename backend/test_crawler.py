import urllib.request
import json
import sys

def test_crawl_api():
    url = "http://localhost:8000/api/crawl"
    target_novel_url = "https://hotruyen1.com/chuong/lu-bo-nhan-sinh-may-mo-phong-chuong-1-313533303334332D31302D312D3139303433372D30"
    
    payload = {
        "url": target_novel_url
    }
    
    print(f"Testing Crawl API: {url}")
    print(f"Target URL: {target_novel_url}")
    
    try:
        data = json.dumps(payload).encode('utf-8')
        req = urllib.request.Request(url, data=data, headers={
            'Content-Type': 'application/json',
            'User-Agent': 'Mozilla/5.0'
        })
        
        with urllib.request.urlopen(req) as response:
            status_code = response.getcode()
            response_body = response.read().decode('utf-8')
            
            print(f"Status Code: {status_code}")
            
            if status_code == 200:
                json_response = json.loads(response_body)
                title = json_response.get("title", "No Title")
                content = json_response.get("content", "")
                
                print(f"Title: {title}")
                print(f"Content Length: {len(content)}")
                print(f"Content Preview: {content[:100]}...")
                
                if content:
                    print("\nSUCCESS: Crawler returned content.")
                else:
                    print("\nFAILURE: Crawler returned empty content.")
            else:
                 print(f"\nFAILURE: API returned non-200 status. Body: {response_body}")

    except urllib.error.HTTPError as e:
         print(f"HTTP Error: {e.code} - {e.read().decode('utf-8')}")
    except Exception as e:
        print(f"\nERROR: Unexpected error: {e}")

if __name__ == "__main__":
    test_crawl_api()
