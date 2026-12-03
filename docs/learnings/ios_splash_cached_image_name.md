# iOS 시작 화면에 예전 버전의 스플래시 이미지가 계속 보임 (빌드에는 새 이미지가 들어 있음)

> 작성일: 2026-12-03
> 브랜치: `fix/DCK-264-ios_splash_cached_image`
> 결론: **iOS는 시작 화면 이미지를 에셋 이름으로 캐시한다. Expo는 이름을 `SplashScreenLogo`로 고정하므로, 그림을 바꿀 땐 `ios.enableFullScreenImage_legacy`로 이름을 바꿔 캐시를 피했다**

## 증상 / 문제

- 1.0.0은 시작 화면에 손잡이 일러스트(`splash-icon.png`, `imageWidth: 300`)를 썼다. 1.0.1에서 투명 이미지(`splash-transparent.png`) + Lottie 오버레이로 바꿨다.
- 1.0.1 스토어·TestFlight 설치 후 앱을 열면 초록 배경 가운데에 1.0.0의 손잡이가 반투명하게 떠 있다가 Lottie로 넘어갔다.
- 앱 삭제 후 재설치, 기기 재부팅으로도 사라지지 않았다.

## 원인 / 패턴

- **빌드는 정상이었다.** EAS 빌드 #8(`daa8192`) IPA의 `Assets.car`를 `xcrun assetutil --info`로 열어보니 `SplashScreenLogo` @1x·@2x·@3x가 494~587B짜리 투명 이미지였다. 손잡이 그림은 `AppIcon`에만 있었다.
- **에셋 이름이 같았다.** `expo-splash-screen`은 원본 파일명과 상관없이 항상 `Images.xcassets/SplashScreenLogo.imageset`으로 복사한다(`IMAGESET_PATH` 상수). 그래서 1.0.0과 1.0.1의 이름이 모두 `SplashScreenLogo`였다.
- iOS는 시작 화면 이미지를 이름 기준으로 캐시해, 업데이트 후에도 예전 그림을 재사용하는 경우가 있다([사례](https://github.com/kazo0/DailyReflection/pull/19): "iOS caches launch images by name across app updates").
- 화면에 보인 손잡이 크기(약 100pt)가 1.0.0 설정(300pt 이미지 안에서 그림이 약 1/3)과 일치했다.

## 배제한 가설

- **iOS 아이콘 열림 애니메이션**: TestFlight 첫 확인 때는 안 보였고, 손잡이가 초록 화면에 한동안 머물렀다.
- **스토어에 예전 빌드가 올라감**: 1.0.1 iOS 성공 빌드는 #8 하나였고(#7은 실패), TestFlight와 스토어가 같은 바이너리였다.
- **투명 PNG의 RGB에 그림이 숨어 있음**: 모든 픽셀이 `(0,0,0,0)`이었다.
- **Lottie 첫 프레임**: `icon` 레이어는 약 30% 크기로 고정이다.

## 결론 및 참고

**적용한 수정** (`app.json`)

```json
"expo-splash-screen",
{
  "backgroundColor": "#55C88F",
  "image": "./assets/images/splash-transparent.png",
  "ios": { "enableFullScreenImage_legacy": true }
}
```

- 이 옵션을 켜면 에셋 이름이 `SplashScreenLegacy`가 되어 캐시된 이름과 달라진다. 이미지가 투명이라 전체 화면 모드여도 초록 배경만 보인다. Android는 영향이 없다.
- **`image`를 빼면 안 된다.** 플러그인은 이미지가 있을 때만(`applyImageToSplashScreenXML`) storyboard에 배경색 `SplashScreenBackground`를 넣는다. 빼면 `systemBackgroundColor`(흰색)가 남는다.
- **원본 파일명을 바꾸는 건 소용없다.** 에셋 이름은 그대로 `SplashScreenLogo`다.

**주의**

- 이 옵션은 플러그인 주석에 "Legacy transition helper, will be removed."라고 쓰여 있다. SDK를 올릴 때 옵션이 사라지면 이름이 `SplashScreenLogo`로 돌아간다. 그때는 config plugin으로 에셋 이름을 직접 바꾸는 방법을 검토한다.
- 시작 화면 그림을 또 바꿀 때 이름이 `SplashScreenLegacy`로 같으면 같은 문제가 다시 생길 수 있다.
- 시작 화면은 네이티브 영역이라 OTA로 바꿀 수 없고, 새 빌드와 스토어 배포가 필요하다.
- 업데이트 설치 상황에서 해결됐는지는 TestFlight 실기기 확인 대기 중이다(1.0.2). 처음 TestFlight에서 안 보였던 이유는 밝히지 못했다.

**확인 방법**

- 생성 결과: `npx expo prebuild --platform ios --clean` 후 `ios/app/SplashScreen.storyboard`에 `backgroundColor name="SplashScreenBackground"`와 이미지 이름이 들어갔는지 본다.
- 빌드 결과물: IPA를 풀어 `xcrun assetutil --info Payload/*.app/Assets.car`로 Splash 에셋의 이름과 용량을 본다.
- 시뮬레이터는 **Release**로 실행한다(Edit Scheme → Run → Build Configuration). Debug는 expo-dev-client의 흰 로딩 화면이 끼어 있어 시작 화면을 판단할 수 없다.
