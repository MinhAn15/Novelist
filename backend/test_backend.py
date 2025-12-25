import urllib.request
import json
import sys

def test_translation_api():
    url = "http://localhost:8000/api/translate"
    payload = {
        "text": "The quick brown fox jumps over the lazy dog.",
        "target_language": "Vietnamese"
    }
    
    print(f"Testing API: {url}")
    print(f"Payload: {json.dumps(payload, indent=2)}")
    
    try:
        data = json.dumps(payload).encode('utf-8')
        req = urllib.request.Request(url, data=data, headers={
            'Content-Type': 'application/json',
            'User-Agent': 'Mozilla/5.0' # sometimes needed
        })
        
        with urllib.request.urlopen(req) as response:
            status_code = response.getcode()
            response_body = response.read().decode('utf-8')
            
            print(f"Status Code: {status_code}")
            print(f"Response: {response_body}")
            
            if status_code == 200:
                json_response = json.loads(response_body)
                if "translated_text" in json_response:
                    print("\nSUCCESS: API returned translated text.")
                else:
                    print("\nFAILURE: Response missing 'translated_text' field.")
            else:
                 print("\nFAILURE: API returned non-200 status.")

    except urllib.error.URLError as e:
        print(f"\nERROR: Could not connect to backend. {e}")
        print("Is the backend server running on http://localhost:8000?")
    except Exception as e:
        print(f"\nERROR: Unexpected error: {e}")

if __name__ == "__main__":
    test_translation_api()
