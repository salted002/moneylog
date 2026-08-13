# DB 명세서

- DBMS: MySQL 8
- 스키마: `moneylog`
- ORM: Sequelize (`timestamps: true`, `paranoid: true`)
- 문자셋: `utf8mb4` / `utf8mb4_general_ci`

백엔드 `backend`(Express + Sequelize)가 이 스키마를 사용합니다.

## 요구사항 명세

1. 회원 정보는 이메일, 닉네임, 비밀번호 정보를 가지고 대리키(id)로 식별하며, 이메일은 로그인 ID로 사용되고 중복될 수 없다.
2. 회원은 내역 작성을 통해 자신의 수입/지출/이체 내역을 기록할 수 있다.
3. 내역 정보는 구분(수입/지출/이체), 카테고리, 날짜, 메모, 거래처, 금액 정보를 가지고 대리키를 이용해서 식별한다.
4. 한 회원은 여러 내역을 등록할 수 있고, 하나의 내역은 반드시 한 명의 작성자에게 속한다.
5. 카테고리는 사전 정의된 공통 데이터로, 전체 회원이 동일하게 사용한다. (회원별 카테고리 생성/수정/삭제는 지원하지 않는다.)
6. 카테고리 선택이 어려운 내역을 위해 NULL 대신 "미분류" 카테고리로 처리할 수 있도록 한다. (실제 카테고리 행 중 하나)
7. 회원 탈퇴와 내역 삭제는 실제 행을 지우지 않고 삭제 일시를 기록한다. (soft delete)
8. 모든 테이블은 생성 일시와 수정 일시를 가진다.
9. 내역 목록은 최신 등록순으로 정렬하며 페이지 단위로 나누어 조회한다.
10. 내역의 등록·조회·수정·삭제는 로그인한 회원만 가능하며, 본인이 작성한 내역에만 접근할 수 있다.

## 테이블과 속성

1. `user` — 아이디, 이메일, 닉네임, 비밀번호, 생성일시, 수정일시, 삭제일시
2. `category` — 아이디, 이름, 구분, 생성일시, 수정일시
3. `entry` — 아이디, 작성자아이디, 카테고리아이디, 구분, 날짜, 메모, 거래처, 금액, 생성일시, 수정일시, 삭제일시

## ERD

```plain
user (1)    ──<   (N) entry
   id             userId (FK)


category (1) ──<  (N) entry
   id            categoryId (FK)
```

`user.id`, `category.id`를 부모 키로, `entry.userId`, `entry.categoryId`를 자식 키로 연결합니다.
(id 기반 FK)

## user

회원 정보.

| 컬럼      | 타입               | NULL | 키  | 설명                        |
| --------- | ------------------ | ---- | --- | --------------------------- |
| id        | INT AUTO_INCREMENT | N    | PK  | 내부 식별자                 |
| email     | VARCHAR(100)       | N    | UQ  | 로그인 ID                   |
| nickname  | VARCHAR(50)        | N    |     | 표시 이름                   |
| password  | VARCHAR(255)       | N    |     | bcrypt 해시 (saltRounds 10) |
| createdAt | DATETIME           | N    |     | 가입 시각                   |
| updatedAt | DATETIME           | N    |     | 수정 시각                   |
| deletedAt | DATETIME           | Y    |     | 탈퇴 시각 (soft delete)     |

- `email`은 UNIQUE. 중복 가입 시 409를 반환합니다.
- `password`는 평문을 저장하지 않으며 어떤 응답에도 포함되지 않습니다. (bcrypt 해시 길이는 60자이지만 넉넉하게 255로 지정)

## category

수입/지출/이체 구분과 각각의 분류를 위한 공통 카테고리.
사전 정의된 시드 데이터를 사용하고, 회원별 생성/수정/삭제 기능은 제공하지 않음.

| 컬럼      | 타입               | NULL | 키  | 설명                                |
| --------- | ------------------ | ---- | --- | ----------------------------------- |
| id        | INT AUTO_INCREMENT | N    | PK  | 카테고리 번호                       |
| name      | VARCHAR(50)        | N    |     | 카테고리명 (예: 식비, 급여, 미분류) |
| type      | VARCHAR(10)        | N    |     | income / expense / transfer         |
| createdAt | DATETIME           | N    |     | 등록 시각                           |
| updatedAt | DATETIME           | N    |     | 수정 시각                           |

- 각 구분(income/expense/transfer)마다 "미분류" 카테고리를 하나씩 시드 데이터로 준비해두고, entry 등록 시 카테고리를 지정하지 않으면 해당 구분의 미분류 카테고리 id를 기본값으로 사용합니다.
- 삭제 기능이 없으므로 deletedAt 컬럼은 두지 않습니다.

## entry

회원이 작성한 수입/지출/이체 내역.

| 컬럼       | 타입               | NULL | 키  | 설명                          |
| ---------- | ------------------ | ---- | --- | ----------------------------- |
| id         | INT AUTO_INCREMENT | N    | PK  | 내역 번호                     |
| userId     | INT                | N    | FK  | 작성자 → `user.id`            |
| categoryId | INT                | N    | FK  | 카테고리 → `category.id`      |
| type       | VARCHAR(10)        | N    |     | income/expense/transfer       |
| date       | DATETIME           | N    |     | 거래 일시 (기본값: 현재 시각) |
| memo       | VARCHAR(255)       | N    |     | 설명/메모                     |
| merchant   | VARCHAR(100)       | N    |     | 거래처                        |
| amount     | INT                | N    |     | 금액 (>= 0)                   |
| createdAt  | DATETIME           | N    |     | 등록 시각                     |
| updatedAt  | DATETIME           | N    |     | 수정 시각                     |
| deletedAt  | DATETIME           | Y    |     | 탈퇴 시각 (soft delete)       |

- `userId`는 토큰에서 추출한 값을 씁니다. 클라이언트가 요청 본문으로 보낸 값을 신뢰하지 않습니다.
- `entry.type`은 등록 시점의 `category.type` 값을 그대로 복사해 저장합니다. (카테고리 자체는 수정 기능이 없으므로 두 값이 어긋날 일은 없습니다.)

## 조회 규칙

- 목록은 `date DESC` 정렬, `limit`/`offset` 페이지네이션 (기본 `limit=10`).
- `paranoid: true`이므로 삭제된 행(`deletedAt`이 채워진 행)은 기본 조회에서 자동 제외됩니다.
- 필터(`type`, `categoryId`, `month`)와 집계(`summary`)는 모두 `userId = 로그인한 회원`, `deletedAt IS NULL` 조건이 항상 함께 적용됩니다.
