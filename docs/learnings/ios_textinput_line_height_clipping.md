# iOS TextInput에서 영문 아래꼬리(g·j·p·y)가 잘린다

> 작성일: 2026-11-04
> 브랜치: `ui/DCK-116-common_components`
> 결론: **한 줄 TextInput에는 행간이 포함된 타이포 클래스(text-body* 등)를 쓰지 말고 크기·폰트만 지정한다**

## 증상 / 문제

SearchField에 영문을 입력하면 j·g·p·y의 아래꼬리가 잘려 보인다. 한글은 아래로 내려오는 획이 없어 정상으로 보인다. iOS에서 확인.

## 원인 / 패턴

`text-body2-m`은 fontSize 14px와 lineHeight 21px을 함께 적용한다 (tailwind.config.js의 타이포 플러그인).
iOS의 한 줄 RN `TextInput`은 lineHeight가 지정되면 글자를 위로 밀어 그리고, 아래로 내려오는 부분이 잘린다.

## 결론 및 참고

- TextInput의 className에는 `text-body2-m` 대신 `font-pretendard-medium text-[14px]`처럼 행간을 뺀 클래스를 쓴다. 입력창 높이는 `min-h`·padding이 정하므로 겉모양은 바뀌지 않는다.
- 적용한 곳: `src/components/search-field/search-field.tsx`, `src/components/text-field/text-field.tsx`
- 일반 `Text`에는 해당하지 않으므로 타이포 토큰을 그대로 쓴다.
