# Wild Fields 1648 한글판

[![Wild Fields 1648 한글판](screenshots/title.jpg)](https://sigco3111.github.io/wild-fields-1648-ko/)

**[지금 플레이하기](https://sigco3111.github.io/wild-fields-1648-ko/)** · 데스크톱과 휴대폰 브라우저에서 바로 실행됩니다

1648년 우크라이나 초원을 배경으로 한 실시간 전략(RTS) 게임 [Wild Fields 1648](https://github.com/0xInsiderhq/wild-fields-1648)의 한글판입니다. 코사크 마을을 세우고, 농사를 짓고, 숲을 벌고, 돌과 금을 캐서 파이크병, 머스킷병, 코사크 기병과 야전포를 모아 적의 마을 회관을 먼저 불태우는 게임입니다.

## 특징

- 유닛, 건물, 기술, 자원, 진영 이름과 설명, 전투 상태, 토스트·경고 메시지, 시작 화면, 도움말, 일시정지·결과 화면까지 게임 내 모든 사용자 문구 한글화
- 본문 서체에 Noto Serif KR 추가(원본의 양피지 느낌 세리프 디자인 유지)
- 관사·조사가 필요한 문장("~이/가", "~을/를")은 받침에 맞게 자동 처리
- 원본 코드와 에셋, 게임 로직은 그대로 유지

## 화면

| 시작 화면 | 게임 화면 |
| --- | --- |
| ![시작 화면](screenshots/title.jpg) | ![마을 회관을 선택한 게임 화면](screenshots/townhall.jpg) |

## 조작

- **좌클릭 / 드래그**: 선택, 범위 선택 (Shift로 추가, 더블클릭으로 같은 종류 모두 선택)
- **우클릭**: 이동·공격·채집·건설·수리 (우클릭 드래그로 전열 긋기)
- **A 후 클릭**: 공격 이동 / **Q W E R T …**: 명령 격자(건설·훈련·연구)
- **Ctrl + 1–9**: 부대 지정 / **.** 다음 유휴 농민, **,** 전체 군대, **H** 마을 회관
- **휴대폰**: 탭으로 선택·명령, 드래그로 지도 이동, 핀치 확대·축소, 길게 누른 후 드래그로 범위 선택

자세한 조작법은 게임 시작 화면의 "플레이 방법"을 펼쳐 보세요.

## 실행과 빌드

정적 사이트라 어떤 서버에서든 바로 실행됩니다.

```bash
python3 -m http.server 8000
# http://localhost:8000/ 열기
```

`src/`의 자바스크립트 모듈을 `src/shell.html`에 합쳐 `index.html`과 오프라인 단일 파일(`dist/`)을 만듭니다.

```bash
python3 build.py
```

## 한글화한 범위와 확인한 것

- 번역: 유닛 7종, 건물 11종, 기술 10종, 자원·진영 이름, 명령 격자와 툴팁, 선택 패널과 상태 문구, 토스트·경고, 시작·일시정지·결과 화면, 터치 힌트, 도움말 전체
- GitHub Pages 배포본에서 확인: 시작 화면, 에셋 로딩(스캔 모델 44개), 게임 시작, 상단 자원 바, 마을 회관·농민 선택 패널, 건설 격자 표시
- 확인하지 못한 것: 실제 휴대폰 터치 조작, 승리·패배까지의 전체 플레이, 장시간 플레이

## 원작과 라이선스

- 원본: [0xInsiderhq/wild-fields-1648](https://github.com/0xInsiderhq/wild-fields-1648) (MIT 라이선스, [LICENSE](LICENSE) 그대로 포함)
- 원작 코드: Claude Opus 5.5 (Anthropic), 기획·디렉션: [@0xInsiderf5](https://x.com/0xInsiderf5)
- 3D 모델·텍스처: [Poly Haven](https://polyhaven.com) (CC0, [CREDITS.md](CREDITS.md))
- [three.js](https://threejs.org) r128 (MIT), 폰트: IM Fell English SC, Spectral, Noto Serif KR (SIL OFL)
- 한글화만 이 저장소에서 추가되었으며, 원본 커밋 이력을 그대로 유지합니다.
