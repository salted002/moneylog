# API 명세서

## 가계부 관리 프로그램 MONEYLOG REST API

| 항목       | 값                         |
| ---------- | -------------------------- |
| 서버       | `backend` (Express 4)      |
| 포트       | 3000                       |
| 베이스 URL | `http://localhost:3000`    |
| DB         | MySQL 8 / 스키마 `monelog` |

## 공통

- 요청/응답 본문은 JSON
- 토큰 payload는 `userId`
- 금액은 정수(원)(INT), 시각은 ISO 8601
- 🔒 표시는 토큰이 필요한 엔드포인트

## 인증 방식

- JWT(JSON Web Token) 기반 인증
- 토큰 만료 시간: 1시간
- 로그인 성공 시 토큰 발급, 이후 요청은 아래 헤더에 포함하여 전송

```
Authorization: Bearer <token>
```

### 공통 응답 형식

- 성공

```json
{
  "success": true,
  "data": { ... },
  "message": "성공 메시지"
}
```

- 실패

```json
{
  "success": false,
  "message": "에러 메시지"
}
```

# 엔드포인트 요약

| Method | Endpoint     | 설명                                          | 인증 |
| ------ | ------------ | --------------------------------------------- | ---- |
| POST   | /auth/signup | 회원가입                                      | ❌   |
| POST   | /auth/signin | 로그인                                        | ❌   |
| GET    | /categories  | 카테고리 목록 조회                            | ✅   |
| POST   | /entries     | 내역 등록                                     | ✅   |
| GET    | /entries     | 내역 목록 조회 (필터링 + 집계 + 페이지네이션) | ✅   |
| GET    | /entries/:id | 내역 단건 조회                                | ✅   |
| PUT    | /entries/:id | 내역 수정                                     | ✅   |
| DELETE | /entries/:id | 내역 삭제                                     | ✅   |

---

# 1. 인증 (/auth)

## 1.1. POST /auth/signup

회원가입.

**요청 (Request Body)**

```json
{ "email": "a@naver.com", "nickname": "홍길동", "password": "1234" }
```

| 필드     | 타입   | 필수 | 제약                          |
| -------- | ------ | ---- | ----------------------------- |
| email    | String | ○    | 100자, 중복 불가              |
| nickname | String | ○    | 50자                          |
| password | String | ○    | 255자, bcrypt로 해싱되어 저장 |

**응답 (Response) 201**

```json
{
  "success": true,
  "data": { "id": 1, "nickname": "홍길동", "email": "a@naver.com" },
  "message": "회원가입이 완료되었습니다."
}
```

| 코드 | 상황                      |
| ---- | ------------------------- |
| 400  | 필수 필드 누락            |
| 409  | 이미 가입된 이메일 (중복) |
| 500  | 서버 오류                 |

## 1.2. POST /auth/signin

로그인.

**요청**

```json
{ "email": "a@naver.com", "password": "1234" }
```

**응답 200**

```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOi..."
  },
  "message": "로그인에 성공했습니다."
}
```

| 코드 | 상황                        |
| ---- | --------------------------- |
| 400  | 입력 필드 누락              |
| 401  | 이메일 또는 비밀번호 불일치 |

# 2. 카테고리 (/categories)

## 2.1. GET /categories 🔒

카테고리 목록 전체 조회

**Query Parameters**

| 파라미터 | 타입   | 필수 | 설명                            | 예시          |
| -------- | ------ | ---- | ------------------------------- | ------------- |
| type     | String | ○    | 수입/지출/이체 중 하나로 필터링 | `type=income` |

**응답 200**

```json
{
  "success": true,
  "data": {
    "categories": [
      { "id": 1, "name": "미분류", "type": "expense" },
      { "id": 2, "name": "식비", "type": "expense" },
      { "id": 3, "name": "급여", "type": "income" }
    ]
  }
}
```

| 코드 | 상황           |
| ---- | -------------- |
| 401  | 토큰 없음/만료 |

# 3. 내역 (/entries)

## 3.1. POST /entries 🔒

거래 내역 등록

**요청 (Request Body)**

| 필드       | 타입              | 필수 | 설명                                    |
| ---------- | ----------------- | ---- | --------------------------------------- |
| userId     | number            | ✅   | 유저 ID, authenticate 미들웨어가 넣어줌 |
| categoryId | number            | ✅   | 카테고리 ID                             |
| type       | string            | ✅   | income / expense / transfer             |
| date       | string (ISO 8601) | ✅   | 거래 일시 (기본값: 현재 시각)           |
| memo       | string            | ❌   | 메모                                    |
| merchant   | string            | ✅   | 거래처                                  |
| amount     | number            | ✅   | 금액 (0보다 커야 함)                    |

```json
{
  "userId": 1,
  "categoryId": 2,
  "type": "expense",
  "date": "2025-08-09T14:00:00",
  "memo": "점심 식사",
  "merchant": "김밥천국",
  "amount": 8000
}
```

**응답 (Response) 201**

```json
{
  "success": true,
  "data": {
    "id": 15,
    "userId": 1,
    "categoryId": 2,
    "type": "expense",
    "date": "2025-08-09T14:00:00",
    "memo": "점심 식사",
    "merchant": "김밥천국",
    "amount": 8000,
    "createdAt": "2025-08-09T14:00:05"
  }
}
```

| 코드 | 상황                     |
| ---- | ------------------------ |
| 400  | 필수값 누락, amount <= 0 |
| 401  | 토큰 없음/만료           |
| 404  | 존재하지 않는 categoryId |

## 3.2. GET /entries 🔒

내역 목록 조회

**Query Parameters**

| 파라미터   | 타입             | 필수 | 설명                                                | 예시            |
| ---------- | ---------------- | ---- | --------------------------------------------------- | --------------- |
| type       | String           | ○    | income/expense/transfer 중 하나(중복선택 불가)      | `type=income`   |
| categoryId | Number           | ○    | 카테고리ID (`type`이 있을 때만 유효, 중복선택 불가) | `categoryId=3`  |
| month      | String (YYYY-MM) | ○    | 조회할 월                                           | `month=2025-08` |
| page       | Number           | ○    | 페이지 번호 (기본값: 1)                             | `page=1`        |
| limit      | Number           | ○    | 페이지당 개수 (기본값: 10)                          | `limit=10`      |

**필터 조합 예시**

| 요청                                              | 설명                 | summary 형태                    |
| ------------------------------------------------- | -------------------- | ------------------------------- |
| `/entries`                                        | 전체 조회            | `{ totalIncome, totalExpense }` |
| `/entries?month=2026-08`                          | 이번달 전체          | `{ totalIncome, totalExpense }` |
| `/entries?type=income`                            | 구분별 조회          | `{ total }`                     |
| `/entries?type=income&month=2026-08`              | 구분 + 월            | `{ total }`                     |
| `/entries?type=income&categoryId=3`               | 구분 > 카테고리      | `{ total }`                     |
| `/entries?type=income&categoryId=3&month=2026-08` | 구분 > 카테고리 + 월 | `{ total }`                     |

> **Summary 분기 기준**: `type` 파라미터 유무로 판단. `type`이 없으면 수입/지출의 합계(`totalIncome`, `totalExpense`)를, `type`이 있으면 현재 필터링된 내역의 단순 합계(`total`)를 반환.

> **중요**: `summary`는 페이지네이션 적용 이전, 즉 현재 필터링된 전체 결과 기준으로 계산한다.

**응답 (Response) 200 — 필터 없는 경우(전체 내역 조회)**

```json
{
  "success": true,
  "data": {
    "entries": [
      {
        "id": 15,
        "categoryId": 2,
        "categoryName": "식비",
        "type": "expense",
        "date": "2026-08-09T14:00:00",
        "memo": "점심 식사",
        "merchant": "김밥천국",
        "amount": 8000
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalCount": 42,
      "totalPages": 5
    },
    "summary": {
      "totalIncome": 30000,
      "totalExpense": 120000
    }
  }
}
```

**응답 (Response) 200 — `type` 필터 있는 경우**

```json
{
  "success": true,
  "data": {
    "entries": [ ... ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalCount": 5,
      "totalPages": 1
    },
    "summary": {
      "total": 3000000
    }
  }
}
```

| 코드 | 상황           |
| ---- | -------------- |
| 401  | 토큰 없음/만료 |

## 3.3. GET /entries/:id 🔒

내역 단건 조회

**Path Parameters**

| 파라미터 | 타입   | 설명           |
| -------- | ------ | -------------- |
| id       | number | 조회할 내역 ID |

**응답 (Response) 200**

```json
{
  "success": true,
  "data": {
    "id": 15,
    "categoryId": 2,
    "categoryName": "식비",
    "type": "expense",
    "date": "2026-08-09T14:00:00",
    "memo": "점심 식사",
    "merchant": "김밥천국",
    "amount": 8000,
    "createdAt": "2026-08-09T14:00:05"
  }
}
```

| 코드 | 상황                                       |
| ---- | ------------------------------------------ |
| 401  | 토큰 없음/만료                             |
| 403  | 다른 유저의 내역 접근 시도(토큰 위조)/만료 |
| 404  | 존재하지 않는 내역                         |

## 3.4. PUT /entries/:id 🔒

내역 수정

**Path Parameters**

| 파라미터 | 타입   | 설명           |
| -------- | ------ | -------------- |
| id       | number | 수정할 내역 ID |

**요청 (Request Body): 전체 필드 교체**

| 필드       | 타입              | 필수 | 설명                        |
| ---------- | ----------------- | ---- | --------------------------- |
| categoryId | number            | ✅   | 카테고리 ID                 |
| type       | string            | ✅   | income / expense / transfer |
| date       | string (ISO 8601) | ✅   | 거래 일시                   |
| memo       | string            | ❌   | 설명/메모                   |
| merchant   | string            | ✅   | 거래처                      |
| amount     | number            | ✅   | 금액(0보다 커야 함)         |

```json
{
  "categoryId": 3,
  "type": "expense",
  "date": "2026-08-09T14:00:00",
  "memo": "점심 식사 (수정)",
  "merchant": "김밥천국",
  "amount": 9000
}
```

**응답 (Response) 200**

```json
{
  "success": true,
  "data": {
    "id": 15,
    "categoryId": 3,
    "type": "expense",
    "date": "2026-08-09T14:00:00",
    "memo": "점심 식사 (수정)",
    "merchant": "김밥천국",
    "amount": 9000
  }
}
```

| 코드 | 상황                                       |
| ---- | ------------------------------------------ |
| 400  | 필수값 누락, amount <= 0                   |
| 401  | 토큰 없음/만료                             |
| 403  | 다른 유저의 내역 수정 시도(토큰 위조)/만료 |
| 404  | 존재하지 않는 내역                         |

## 3.5. DELETE /entries/:id 🔒

내역 삭제

**Path Parameters**

| 파라미터 | 타입   | 설명           |
| -------- | ------ | -------------- |
| id       | number | 삭제할 내역 ID |

**응답 (Response) 200**

```json
{
  "success": true,
  "data": {
    "message": "내역이 삭제되었습니다."
  }
}
```

| 코드 | 상황                                       |
| ---- | ------------------------------------------ |
| 401  | 토큰 없음/만료                             |
| 403  | 다른 유저의 내역 삭제 시도(토큰 위조)/만료 |
| 404  | 존재하지 않는 내역                         |

## 에러 코드 참고

| 코드 | 의미                  | 발생 상황                             |
| ---- | --------------------- | ------------------------------------- |
| 400  | Bad Request           | 필수 입력 필드 누락, 입력값 형식 오류 |
| 401  | Unauthorized          | 인증 실패                             |
| 403  | Forbidden             | 권한 없음 (다른 유저 리소스)          |
| 404  | Not Found             | 존재하지 않는 이메일 / 리소스 없음    |
| 409  | Conflict              | 이미 가입된 이메일                    |
| 500  | Internal Server Error | DB 오류 등 서버 내부 오류             |
