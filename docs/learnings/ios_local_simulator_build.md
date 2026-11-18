# iOS 로컬 시뮬레이터 빌드가 서명 · pod install · 패키지 해석 단계에서 실패

> 작성일: 2026-11-18
> 브랜치: `chore/DCK-193-native_modules`
> 결론: **로컬 시뮬레이터 빌드는 `prebuild --clean` 후 Xcode ▶ Run(또는 xcodebuild). `npx expo run:ios`는 애플 로그인 권한 때문에 인증서 없이는 막힌다**

## 증상 / 문제

네이티브 모듈(React Native Firebase 등)을 추가하고 로컬 iOS 시뮬레이터 빌드를 하다가 세 가지 에러를 차례로 만났다.

1. `npx expo run:ios`에서 pod install 실패
   `[react-native-firebase] SPM + static linkage is not supported.`
2. `npx expo run:ios` (시뮬레이터 선택)에서 실패
   `Your computer requires some additional setup before you can build onto physical iOS devices.`
   `CommandError: No code signing certificates are available to use.`
   문구에는 physical devices라고 나오지만 시뮬레이터를 골랐을 때도 난다.
3. Xcode/xcodebuild에서 패키지 해석 실패
   `'firebase-ios-sdk' 13.1.1 depends on 'app-check' 12.0.0..<13.0.0 and no versions of 'app-check' match`
   `binary target 'KakaoSDKFriendCore' could not be mapped to an artifact with expected name 'KakaoSDKFriendCore'`

## 원인 / 패턴

1. **오래된 `ios/` 재사용.** `ios/` 폴더가 이미 있으면 `expo run:ios`는 prebuild를 다시 하지 않는다. 그래서 `app.config.ts`에 추가한 `expo-build-properties` `ios.useFrameworks: "dynamic"`이 `ios/Podfile.properties.json`에 반영되지 않았고, RNFB가 static linkage로 판단해 실패했다.
2. **Expo CLI의 서명 사전 검사.** `@expo/cli`의 `simulatorBuildRequiresCodeSigning`은 entitlements에 `com.apple.developer.applesignin`(expo-apple-authentication)이나 `associated-domains`가 있으면 시뮬레이터 빌드에도 개발팀 서명을 요구한다. 맥 키체인에 Apple Development 인증서가 없으면 이 검사에서 막힌다.
   Xcode ▶ Run과 `xcodebuild`는 이 검사가 없어서 "Sign to Run Locally"(인증서 없는 로컬 서명)로 빌드된다.
3. **오래된 SwiftPM 캐시.** `~/Library/Caches/org.swift.swiftpm/repositories/`에 캐시된 `app-check` 저장소가 새 태그(12.x)를 몰랐다. GitHub에는 12.0.0과 12.1.0이 있었다. 카카오 binary target 매핑 실패도 같은 캐시 문제였다. Xcode가 같은 패키지를 동시에 해석 중이었던 것도 원인일 수 있다.

## 배제한 가설

- `useFrameworks: "dynamic"`과 카카오 iOS SDK 충돌: 캐시를 정리한 뒤 Firebase와 카카오가 함께 빌드에 성공해서 아님
- 선택한 기기가 실기기: `xcrun simctl list`로 확인하니 시뮬레이터(iPhone 17)였고 연결된 실기기는 없었음

## 결론 및 참고

**로컬 시뮬레이터 빌드 절차**

1. 네이티브 설정(app.json, app.config.ts, 네이티브 패키지)을 바꿨으면 `npx expo prebuild --platform ios --clean`을 실행한다. 이때 Xcode에 예전 workspace가 열려 있으면 "has disappeared" 창이 뜬다. **Close**를 누르고, Re-save는 누르지 않는다.
2. Xcode로 `ios/BYARRIVAL.xcworkspace`를 열고 시뮬레이터를 고른 뒤 ▶ Run한다.
   터미널로 하려면 다음을 실행한다.
   `xcodebuild -workspace ios/BYARRIVAL.xcworkspace -scheme BYARRIVAL -configuration Debug -destination 'id=<시뮬레이터 UDID>' build`
   이어서 `xcrun simctl install booted <DerivedData>/Build/Products/Debug-iphonesimulator/BYARRIVAL.app`로 설치한다.
3. `npx expo start`로 Metro를 띄운다. expo-dev-client가 설치돼 있어서 기본으로 개발 빌드 모드로 뜬다.

**패키지 해석 에러가 나면** Xcode를 완전히 종료(`⌘ Q`)한 뒤 아래를 지우고 다시 빌드한다.
`~/Library/Caches/org.swift.swiftpm/repositories/{해당 패키지}-*`, `~/Library/Developer/Xcode/DerivedData/BYARRIVAL-*/SourcePackages`

**`npx expo run:ios`를 쓰려면** Xcode → Settings → Accounts에 BYARRIVAL Apple Developer 팀 계정을 추가하고, Manage Certificates에서 Apple Development 인증서를 만든다. 실기기 빌드(푸시 확인)에는 어차피 필요하다.

**참고**
- prebuild는 `package.json`의 `ios`/`android` 스크립트를 `expo run:*`로 바꾼다. 의도한 변경이 아니면 되돌린다.
- iOS 시뮬레이터는 FCM 푸시를 받지 못한다. 푸시 확인은 실기기에서 한다.
