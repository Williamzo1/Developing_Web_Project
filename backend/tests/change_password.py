"""HTTP check of FR-AUTH-06 on a dedicated test account; no email/registration.
Requires VCRAFT_PASSWORD_TEST_USERNAME, VCRAFT_PASSWORD_TEST_CURRENT,
VCRAFT_PASSWORD_TEST_NEW. Optional VCRAFT_PASSWORD_TEST_BASE_URL (localhost:8080).
Changes a password and revokes all sessions; attempts to restore the original
password in finally. Do not use a real account. Never prints credentials/tokens.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import os
import threading
from urllib.error import HTTPError
from urllib.request import Request, urlopen


def call(base, path, method='GET', body=None, token=None):
    headers = {'Accept': 'application/json'}
    if token:
        headers['Authorization'] = 'Bearer ' + token
    data = None
    if body is not None:
        data = json.dumps(body).encode('utf-8')
        headers['Content-Type'] = 'application/json'
    req = Request(base + path, data=data, headers=headers, method=method)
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
        raise AssertionError(f'Expected HTTP {status}, received HTTP {actual}')
    if code is not None and (not isinstance(payload, dict) or payload.get('code') != code):
        raise AssertionError('Unexpected business error code')
    return payload


def run():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--race', action='store_true', help='Also race four logins against a password change')
    args = parser.parse_args()
    keys = ['VCRAFT_PASSWORD_TEST_USERNAME', 'VCRAFT_PASSWORD_TEST_CURRENT', 'VCRAFT_PASSWORD_TEST_NEW']
    user, old, new = [os.environ.get(key, '') for key in keys]
    if not all([user, old, new]):
        parser.error('Set all three VCRAFT_PASSWORD_TEST_* account variables; use a dedicated test account.')
    if len(old) < 8 or len(old.encode('utf-8')) > 72:
        parser.error('Original password must satisfy the new-password rules so restoration is possible.')
    if old == new or not new.strip() or len(new) < 8 or len(new.encode('utf-8')) > 72:
        parser.error('New password must differ, contain >=8 characters, and use <=72 UTF-8 bytes.')
    base = os.environ.get('VCRAFT_PASSWORD_TEST_BASE_URL', 'http://localhost:8080').rstrip('/')
    path = '/api/me/change-password'

    def login(password):
        return call(base, '/api/login', 'POST', {'username': user, 'password': password})

    def change(token, current, following):
        return call(base, path, 'POST', {'currentPassword': current, 'newPassword': following}, token)

    started = False
    try:
        token_a = expect(login(old), 200)['token']
        token_b = expect(login(old), 200)['token']
        identity = expect(call(base, '/api/me', token=token_a), 200)['id']
        started = True
        expect(change(None, old, new), 401)
        wrong = 'wrong-' + ('a' if old != 'wrong-a' else 'b')
        expect(change(token_a, wrong, new), 400, 'CURRENT_PASSWORD_INVALID')
        expect(change(token_a, old, old), 400, 'PASSWORD_UNCHANGED')
        expect(change(token_a, old, 'short'), 400, 'VALIDATION_FAILED')
        expect(change(token_a, old, '\u1eaf' * 25), 400, 'VALIDATION_FAILED')
        expect(call(base, path, 'POST', {'newPassword': new}, token_a), 400, 'VALIDATION_FAILED')
        # Rejected requests must preserve both sessions and the current password.
        expect(call(base, '/api/me', token=token_a), 200)
        expect(call(base, '/api/me', token=token_b), 200)
        expect(change(token_a, old, new), 204)
        for token in [token_a, token_b]:
            expect(call(base, '/api/me', token=token), 401)
            expect(change(token, old, new), 401)
        expect(login(old), 401)
        token_new = expect(login(new), 200)['token']
        assert expect(call(base, '/api/me', token=token_new), 200)['id'] == identity
        print('PASS: validation, wrong/unchanged password, all-session revocation, old/new login, own identity.')
        if args.race:
            # Return to old password before testing old-password login vs change.
            expect(change(token_new, new, old), 204)
            race_token = expect(login(old), 200)['token']
            barrier = threading.Barrier(5)

            def racing_login():
                barrier.wait(timeout=20)
                return login(old)

            def racing_change():
                barrier.wait(timeout=20)
                return change(race_token, old, new)

            with ThreadPoolExecutor(max_workers=5) as pool:
                attempts = [pool.submit(racing_login) for _ in range(4)]
                mutation = pool.submit(racing_change)
                expect(mutation.result(), 204)
                results = [attempt.result() for attempt in attempts]
            for code, payload in results:
                if code not in (200, 401):
                    raise AssertionError(f'Concurrent login returned unexpected HTTP {code}')
                if code == 200:
                    expect(call(base, '/api/me', token=payload['token']), 401)
            expect(call(base, '/api/me', token=race_token), 401)
            expect(login(old), 401)
            expect(login(new), 200)
            print('PASS: sampled concurrent login/change; no successful old-password login leaves an active session.')
    finally:
        if started:
            # A timeout may happen after commit; try new first, then old, without logging either.
            restored = False
            try:
                code, payload = login(new)
                if code == 200:
                    expect(change(payload['token'], new, old), 204)
                    restored = True
                elif code == 401:
                    code, payload = login(old)
                    if code == 200:
                        # Keep original password, revoke sessions created by this test.
                        expect(change(payload['token'], old, new), 204)
                        temporary = expect(login(new), 200)['token']
                        expect(change(temporary, new, old), 204)
                        restored = True
            finally:
                if not restored:
                    raise RuntimeError('Could not confirm password restoration; inspect the dedicated test account locally.')
            print('RESTORED: original password; all sessions revoked. This does not restore previous sessions.')


if __name__ == '__main__':
    run()
