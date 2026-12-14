# 베일 캡슐 케이스 (marinara-veil-capsule)

[Marinara Engine](https://github.com/Pasta-Devs/Marinara-Engine)용 개인 확장입니다.
RP 응답 속 호텔 베일의 캡슐 태그를 진행판과 미션 카드로 그려 줍니다.
메시지 원문은 바꾸지 않고 화면에 보이는 모습만 바꿉니다. 확장을 끄면 태그가 그대로 글자로 보입니다.

> 비공식 확장입니다. Marinara Engine·Pasta-Devs와 관련이 없습니다.

![](screenshots/preview.webp)

## 태그

**진행판** — 체크인할 때, 캡슐을 완료하거나 넘길 때마다

```
§CASE | 304 | 완료 1, 3 | 넘김 2§
```

- 객실 번호, 완료한 캡슐 번호, 넘긴 캡슐 번호를 적습니다. 없으면 `완료 -`, `넘김 -`.
- 완료 개수와 보상 달성(2·4·6·8개)은 확장이 직접 셉니다.
- `완료` 대신 `clear`·`done`, `넘김` 대신 `skip`도 됩니다.

**미션 카드** — 캡슐을 열거나 다시 뽑을 때

```
§CAPSULE | 4 | 감각 차단 | 안대를 쓴 채, 파트너가 허락할 때까지 한 마디도 하지 않고 기다린다.§
```

- 번호(1~8), 분류, 미션 순서입니다. 캡슐 색은 번호에 따라 정해집니다.

태그는 한 줄로, 앞뒤에 빈 줄을 두고 쓰는 게 가장 안정적입니다. 칸 안에 `|`나 `§`, 마크다운(굵게·기울임)은 넣지 마세요.

## 설치

마리나라의 깃허브 확장 관리자에 이 저장소 주소를 넣으면 됩니다.

```
https://github.com/tlsiddl/marinara-veil-capsule
```

직접 넣으려면 `personal-extension` 폴더(`manifest.json`, `extension.js`, `extension.css`)를 개인 확장으로 추가합니다.

필요한 글꼴은 마리나라 글꼴 설정에 등록해 주세요: Gowun Batang. 없으면 비슷한 명조체로 대신 나옵니다.

## 바뀐 점

### 1.0.0
- 첫 공개: §CASE 진행판, §CAPSULE 미션 카드
