"""Kiểm HTTP chỉ đọc; không đăng ký, seed tài khoản hoặc gửi email."""
import json,os,urllib.request,urllib.error
base=os.environ.get('VCRAFT_TEST_URL','http://127.0.0.1:5173')
checks=0
def get(path,expected):
    global checks
    try:
        with urllib.request.urlopen(base+path,timeout=8) as response:
            status=response.status
            data=json.load(response)
    except urllib.error.HTTPError as error:
        status=error.code
        data=json.load(error)
    assert status==expected,(path,status,expected)
    checks+=1
    return data
home=get('/api/home',200)
assert all(isinstance(home[k],list) for k in ['featuredWorkshops','featuredProducts','featuredBatches','latestNews'])
for path in ['/api/workshops','/api/products/page','/api/batches','/api/news']:
    data=get(path+'?page=0&size=12',200)
    assert isinstance(data['items'],list) and isinstance(data['totalPages'],int)
for path in ['/api/quote-categories','/api/quote-tags','/api/workshops/map']:
    assert isinstance(get(path,200),list)
for path in ['/api/me','/api/buyer/quote-requests','/api/artisan/products','/api/admin/stats']:
    get(path,401)
for path in ['/api/products/not-present','/api/workshops/not-present','/api/batches/not-present?token=invalid','/api/news/not-present']:
    get(path,404)
get('/api/products/page?size=51',400)
get('/api/batches?page=-1',400)
print(f'PASS {checks} HTTP checks through frontend proxy; no account creation or writes.')
