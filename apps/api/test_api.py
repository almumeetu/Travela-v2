import urllib.request
import json

BASE = 'http://localhost:5001/api/v1'

def login(phone, password):
    req = urllib.request.Request(
        f'{BASE}/auth/login',
        data=json.dumps({'phone': phone, 'password': password}).encode('utf-8'),
        headers={'Content-Type': 'application/json'},
        method='POST'
    )
    with urllib.request.urlopen(req) as res:
        return json.loads(res.read().decode())

def get(path, token=None):
    headers = {'Authorization': f'Bearer {token}'} if token else {}
    req = urllib.request.Request(f'{BASE}{path}', headers=headers, method='GET')
    with urllib.request.urlopen(req) as res:
        return json.loads(res.read().decode())

# Test logins
g = login('01700000004', 'demo1234')
o = login('01700000003', 'demo1234')
a = login('01700000002', 'demo1234')

print("Guest login:", g['user']['name'], "Token OK")
print("Owner login:", o['user']['name'], "Token OK")
print("Admin login:", a['user']['name'], "Token OK")

props = get('/properties')
print(f"Properties count: {len(props)}")

bks = get(f"/bookings/mine?guestId={g['user']['id']}", g['token'])
print(f"Guest bookings count: {len(bks)}")

kyc = get(f"/kyc/me?guestId={g['user']['id']}", g['token'])
print(f"Guest KYC status: {kyc.get('status')}")

owner_props = get(f"/properties/mine?ownerId={o['user']['id']}", o['token'])
print(f"Owner properties count: {len(owner_props)}")

users = get('/users', a['token'])
print(f"Admin users count: {len(users)}")

kyc_list = get('/kyc', a['token'])
print(f"Admin KYC review list count: {len(kyc_list)}")

print("✅ All API tests passed successfully!")
