import urllib.request
import json
import urllib.error

url = 'http://localhost:8000/api/v1/chat'
data = json.dumps({'messages': [{'role': 'user', 'content': 'What caused the pump failure?'}]}).encode('utf-8')
req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})

try:
    with urllib.request.urlopen(req) as response:
        print(response.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print(f"HTTPError: {e.code} - {e.reason}")
    print(e.read().decode('utf-8'))
except Exception as e:
    print(f"Error: {e}")
