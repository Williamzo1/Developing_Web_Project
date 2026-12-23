"""FR-ADMIN-04 HTTP smoke/race on dedicated backend/database only.
VCRAFT_REPORT_TEST_ADMIN_USERNAME/PASSWORD, VCRAFT_REPORT_TEST_BUYER_USERNAME/PASSWORD
are required. Optional VCRAFT_REPORT_TEST_BASE_URL (localhost:8080).
Creates public demo news and persistent report history; finally deletes demo news
and logs out this runner's sessions. No SMTP, no account creation, no real data.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import os
import threading
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from uuid import uuid4


def call(base, path, method='GET', body=None, token=None):
    headers = {'Accept': 'application/json'}
    if token:
        headers['Authorization'] = 'Bearer ' + token
    data = None
    if body is not None:
        data = json.dumps(body).encode('utf-8')
        headers['Content-Type'] = 'application/json'
    req = Request(base + '/api' + path, data=data, method=method, headers=headers)
    try:
        response = urlopen(req, timeout=30)
    except HTTPError as error:
        response = error
    with response:
        raw = response.read()
        return response.status if hasattr(response, 'status') else response.code, json.loads(raw) if raw else None


def expect(result, status, code=None):
    actual, payload = result
    if actual != status:
        raise AssertionError(f'Expected HTTP {status}, got {actual}')
    if code is not None and (not isinstance(payload, dict) or payload.get('code') != code):
        raise AssertionError('Unexpected business error code')
    return payload


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--race', action='store_true', help='Race HIDE and DISMISS on a new report')
    parser.add_argument('--quota', action='store_true', help='Create additional demo news to check guest 429; consumes quota')
    args = parser.parse_args()
    names = ['ADMIN_USERNAME','ADMIN_PASSWORD','BUYER_USERNAME','BUYER_PASSWORD']
    au, ap, bu, bp = [os.environ.get('VCRAFT_REPORT_TEST_' + n, '') for n in names]
    if not all([au, ap, bu, bp]):
        parser.error('Set four VCRAFT_REPORT_TEST_* credentials for test Admin and Buyer.')
    base = os.environ.get('VCRAFT_REPORT_TEST_BASE_URL', 'http://localhost:8080').rstrip('/')
    admin = buyer = None
    news_ids = set()
    cleanup_failed = False
    run_id = uuid4().hex

    def news():
        data = expect(call(base, '/admin/news', 'POST', {
            'title': 'Tin thử báo cáo ' + run_id + '-' + uuid4().hex[:8],
            'body': 'Chỉ là dữ liệu kiểm thử FR-ADMIN-04.', 'kind': 'OTHER', 'publish': True,
            'coverMediaId': None, 'eventStart': None, 'eventEnd': None, 'eventPlace': None,
        }, admin), 201)
        news_ids.add(data['id'])
        return data

    def submit(n, token=None, reason='Lý do kiểm thử '):
        return call(base, '/reports', 'POST', {'targetType': 'NEWS', 'targetId': n['id'], 'reason': reason + run_id}, token)

    def resolve(report, action, version=0):
        return call(base, f"/admin/reports/{report['id']}/resolve", 'POST', {
            'action': action, 'version': version, 'note': 'Kết quả kiểm thử ' + run_id,
        }, admin)

    try:
        ad = expect(call(base, '/login', 'POST', {'username': au, 'password': ap}), 200)
        admin = ad['token']
        bd = expect(call(base, '/login', 'POST', {'username': bu, 'password': bp}), 200)
        buyer = bd['token']
        assert ad['role'] == 'ADMIN' and bd['role'] == 'BUYER'
        buyer_id = expect(call(base, '/me', token=buyer), 200)['id']
        n = news()
        expect(call(base, '/news/' + n['slug']), 200)
        report = expect(submit(n, buyer), 201)
        assert set(report) == {'id', 'status', 'createdAt'} and report['status'] == 'PENDING'
        expect(submit(n, buyer), 409, 'REPORT_ALREADY_PENDING')
        guest = expect(submit(n), 201)
        expect(submit(n), 409, 'REPORT_ALREADY_PENDING')
        expect(submit(n, admin), 403)
        expect(submit(n, 'invalid-token'), 401)
        expect(call(base, '/admin/reports'), 401)
        expect(call(base, '/admin/reports/' + str(report['id']), token=buyer), 403)
        expect(call(base, f"/admin/reports/{report['id']}/resolve", 'POST',
                    {'action': 'HIDE', 'version': 0, 'note': 'Thử sai vai trò'}, buyer), 403)
        detail = expect(call(base, '/admin/reports/' + str(report['id']), token=admin), 200)
        assert detail['reporterAccountId'] == buyer_id and detail['targetExists'] is True
        page = expect(call(base, '/admin/reports?status=PENDING&targetType=NEWS&size=50', token=admin), 200)
        assert all(x['status'] == 'PENDING' and x['targetType'] == 'NEWS' for x in page['items'])
        expect(call(base, '/reports', 'POST', {'targetType': 'QUOTE_REQUEST', 'targetId': n['id'], 'reason': 'Thử'}, buyer), 400)
        expect(call(base, '/reports', 'POST', {'targetType': 'NEWS', 'targetId': n['id'], 'reason': '  '}, buyer), 400)
        expect(resolve(report, 'HIDE', 99), 409, 'REPORT_CHANGED')
        expect(call(base, '/news/' + n['slug']), 200)
        hidden = expect(resolve(report, 'HIDE'), 200)
        assert hidden['status'] == 'HIDDEN' and hidden['version'] == 1
        expect(call(base, '/news/' + n['slug']), 404)
        expect(resolve(report, 'DISMISS'), 409, 'REPORT_CHANGED')
        # A deleted target retains the report; it can only be dismissed.
        expect(call(base, '/admin/news/' + str(n['id']), 'DELETE', token=admin), 204)
        news_ids.remove(n['id'])
        deleted = expect(call(base, '/admin/reports/' + str(guest['id']), token=admin), 200)
        assert deleted['targetExists'] is False and deleted['targetTitle'] == n['title']
        expect(resolve(guest, 'HIDE'), 409, 'REPORT_TARGET_REMOVED')
        assert expect(resolve(guest, 'DISMISS'), 200)['status'] == 'DISMISSED'
        print('PASS: receipt privacy, duplicate, roles, filters, validation, version, consistent normal flow, removed-target history.')
        if args.race:
            n2 = news()
            r2 = expect(submit(n2, buyer), 201)
            gate = threading.Barrier(2)

            def decision(action):
                gate.wait(timeout=20)
                return resolve(r2, action)

            with ThreadPoolExecutor(max_workers=2) as pool:
                futures = [pool.submit(decision, action) for action in ['HIDE', 'DISMISS']]
                results = [f.result() for f in futures]
            assert sorted(x[0] for x in results) == [200, 409]
            final = expect(call(base, '/admin/reports/' + str(r2['id']), token=admin), 200)
            assert final['version'] == 1 and final['status'] in ['HIDDEN', 'DISMISSED']
            expect(call(base, '/news/' + n2['slug']), 404 if final['status'] == 'HIDDEN' else 200)
            print('PASS: sampled HIDE/DISMISS race, one decision/version increment and matching public visibility.')
        if args.quota:
            limited = False
            for _ in range(11):
                qn = news()
                result = submit(qn)
                if result[0] == 429:
                    expect(result, 429, 'REPORT_RATE_LIMITED')
                    limited = True
                    break
                expect(result, 201)
            assert limited
            print('PASS: guest quota reached within 11 valid distinct report attempts; prior reports count too.')
    finally:
        if admin:
            for news_id in news_ids:
                try:
                    status, _ = call(base, '/admin/news/' + str(news_id), 'DELETE', token=admin)
                    if status not in [204, 404]:
                        cleanup_failed = True
                except Exception:
                    cleanup_failed = True
        for token in [buyer, admin]:
            if token:
                try:
                    status, _ = call(base, '/logout', 'POST', token=token)
                    if status not in [204, 401]:
                        cleanup_failed = True
                except Exception:
                    cleanup_failed = True
        if cleanup_failed:
            raise RuntimeError('Demo cleanup incomplete; inspect the test database. Report history is intentionally retained.')
        print('CLEANUP: demo news removed where created; report history/quota remain; runner sessions logged out.')


if __name__ == '__main__':
    main()
