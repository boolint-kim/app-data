# sellwhen — 「언제 팔까」 원격 값

앱(`~/AndroidStudioProjects/SellWhen`, `net/Remote.java`)이 하루 두 번까지 받는다. 앱에 들어 있는 값이 정본이고 여기 값은 덮어쓰기만 한다.
못 받거나 값이 이상하면 앱은 가진 값으로 계속 쓴다.

| 파일 | 내용 |
|---|---|
| `config.json` | `minVersion`(이 versionCode 보다 낮으면 업데이트해야 쓸 수 있다) · `recommendVersion`(낮으면 홈에 업데이트 권유 줄) · `bills`(개정 논의 카드) |
| `regulated.json` | 조정대상지역 표. 정본은 `~/server/calc-kr/wip/regulated.js` 의 `toJSON()` — 여기서 직접 고치지 않는다 |

## config.json

```json
{
  "schemaVersion": 1,
  "minVersion": 100,
  "recommendVersion": 100,
  "bills": [
    { "stage": "국회 심의 중", "title": "제목", "body": "한두 문장", "url": "https://..." }
  ]
}
```

- 식이나 입력이 바뀌는 개정은 앱 업데이트로 받는다. 새 버전이 라이브된 뒤 `recommendVersion` → 옛 계산이 틀리게 되는 시행일에 `minVersion` 을 올린다
- `bills` 는 국회를 통과하기 전의 안을 알리는 카드다. 계산에는 쓰지 않는다. `url` 은 https 만 열린다

## 고치는 순서

1. 표를 바꿀 때: calc-kr 에서 `regulated.js` 를 고치고 `node -e "console.log(JSON.stringify(require('./wip/regulated.js').toJSON()))" > wip/regulated.json` → 이 폴더로 복사
2. `node sellwhen/scripts/validate.mjs` (통과해야 push)
3. push = 운영 배포
