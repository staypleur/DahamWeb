"""Read the previous seven complete UTC days of Cloudflare zone statistics."""
import datetime as dt
import argparse
import getpass
import subprocess
import json
import os
import urllib.error
import urllib.request

QUERY = """
query Daily($zone: string, $start: Date, $end: Date) {
  viewer { zones(filter: {zoneTag: $zone}) {
    httpRequests1dGroups(limit: 7, orderBy: [date_ASC],
      filter: {date_geq: $start, date_leq: $end}) {
      dimensions { date }
      sum { pageViews requests }
      uniq { uniques }
    }
  } }
}
"""


def request(path, token, payload=None):
    req = urllib.request.Request('https://api.cloudflare.com/client/v4/' + path,
        data=json.dumps(payload).encode() if payload else None,
        headers={'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=20) as response:
        result = json.load(response)
    if result.get('errors'):
        raise SystemExit(result['errors'][0]['message'])
    return result


def report(token):
    zones = request('zones?name=dahamcare.kr', token)['result']
    if not zones:
        raise SystemExit('dahamcare.kr 도메인 읽기 권한을 확인하세요.')
    today = dt.datetime.now(dt.timezone.utc).date()
    variables = {'zone': zones[0]['id'], 'start': str(today - dt.timedelta(days=7)),
                 'end': str(today - dt.timedelta(days=1))}
    data = request('graphql', token, {'query': QUERY, 'variables': variables})
    zones = data['data']['viewer']['zones']
    if not zones or not zones[0].get('httpRequests1dGroups'):
        raise SystemExit('조회 가능한 데이터가 없습니다. 통계 읽기 권한과 요금제를 확인하세요.')
    print('날짜(UTC)   고유 IP   페이지뷰   전체 요청')
    for row in zones[0]['httpRequests1dGroups']:
        print(row['dimensions']['date'], format(row['uniq']['uniques'], '8,'),
              format(row['sum']['pageViews'], '10,'), format(row['sum']['requests'], '10,'))


def wrangler_token():
    """Use the existing local OAuth session without printing or persisting its token."""
    try:
        result = subprocess.run(
            ['npx', '--offline', 'wrangler@4.177.0', 'auth', 'token'],
            capture_output=True, text=True, check=True, timeout=30,
            env={**os.environ, 'WRANGLER_HIDE_BANNER': 'true'})
    except (OSError, subprocess.SubprocessError):
        raise SystemExit('Wrangler 로그인 상태와 로컬 설치를 확인하세요.') from None
    lines = result.stdout.strip().splitlines()
    if not lines or len(lines[-1].split()) != 1:
        raise SystemExit('Wrangler 인증 정보를 확인할 수 없습니다.')
    return lines[-1]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='다함 홈페이지 최근 7일 Cloudflare 도메인 통계')
    parser.add_argument('--prompt', action='store_true', help='읽기 전용 API 토큰 직접 입력')
    args = parser.parse_args()
    try:
        if args.prompt:
            token = getpass.getpass('Cloudflare 읽기 전용 토큰: ')
        else:
            token = os.getenv('DAHAM_ANALYTICS_TOKEN') or wrangler_token()
        report(token)
    except urllib.error.URLError as error:
        raise SystemExit('Cloudflare 조회 실패: ' + str(error.reason)) from None
