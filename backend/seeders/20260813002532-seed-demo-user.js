'use strict'

const bcrypt = require('bcrypt')

module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date()

    // 1. 데모 계정 생성 (비밀번호 해싱)
    const hashedPassword = await bcrypt.hash(
      'demo1234',
      Number(process.env.SALT_ROUND) || 10,
    )

    await queryInterface.bulkInsert('user', [
      {
        email: 'demo@moneylog.com',
        nickname: '데모유저',
        password: hashedPassword,
        createdAt: now,
        updatedAt: now,
      },
    ])

    // 방금 생성한 유저의 id 조회 (bulkInsert는 insertId를 안 돌려줌)
    const [users] = await queryInterface.sequelize.query(
      `SELECT id FROM user WHERE email = 'demo@moneylog.com'`,
    )
    const userId = users[0].id

    // 2. 카테고리 id (시더 실행 순서 고정 시 확정된 id, 하드코딩)
    const CATEGORY_ID = {
      // income
      salary: 2, // 급여
      bonus: 3, // 상여금
      partTime: 5, // 아르바이트
      allowance: 6, // 용돈
      usedTrade: 11, // 중고거래
      // expense
      food: 14, // 식비
      living: 15, // 생활
      fashion: 16, // 패션
      beauty: 17, // 미용
      transport: 18, // 교통
      medical: 19, // 의료
      leisure: 21, // 문화/여가
      travel: 22, // 여행/숙박
      subscription: 25, // 구독료
      exercise: 26, // 운동/건강
      telecom: 29, // 통신비
      // transfer
      cardBill: 34, // 카드대금
      invest: 36, // 투자
    }

    // 3. 내역(entry) 30개 — 이번달/지난달에 걸쳐 분산 (페이지네이션 + month 필터 테스트용)
    const daysAgo = (n) => {
      const d = new Date()
      d.setDate(d.getDate() - n)
      return d
    }

    const entries = [
      // ── 지난달 (약 35~60일 전) ──
      {
        categoryId: CATEGORY_ID.salary,
        type: 'income',
        date: daysAgo(55),
        memo: '7월 급여',
        merchant: '주식회사 문래테크',
        amount: 2800000,
      },
      {
        categoryId: CATEGORY_ID.allowance,
        type: 'income',
        date: daysAgo(50),
        memo: '부모님 용돈',
        merchant: '엄마',
        amount: 100000,
      },
      {
        categoryId: CATEGORY_ID.food,
        type: 'expense',
        date: daysAgo(58),
        memo: '점심 식사',
        merchant: '김밥천국',
        amount: 8000,
      },
      {
        categoryId: CATEGORY_ID.food,
        type: 'expense',
        date: daysAgo(52),
        memo: '저녁 회식',
        merchant: '한촌설렁탕',
        amount: 25000,
      },
      {
        categoryId: CATEGORY_ID.transport,
        type: 'expense',
        date: daysAgo(56),
        memo: '지하철 충전',
        merchant: '교통카드 충전소',
        amount: 30000,
      },
      {
        categoryId: CATEGORY_ID.living,
        type: 'expense',
        date: daysAgo(49),
        memo: '생필품 구매',
        merchant: '이마트',
        amount: 42000,
      },
      {
        categoryId: CATEGORY_ID.leisure,
        type: 'expense',
        date: daysAgo(46),
        memo: '영화 관람',
        merchant: 'CGV',
        amount: 15000,
      },
      {
        categoryId: CATEGORY_ID.telecom,
        type: 'expense',
        date: daysAgo(42),
        memo: '휴대폰 요금',
        merchant: 'SKT',
        amount: 55000,
      },
      {
        categoryId: CATEGORY_ID.beauty,
        type: 'expense',
        date: daysAgo(40),
        memo: '미용실',
        merchant: '준오헤어',
        amount: 35000,
      },
      {
        categoryId: CATEGORY_ID.medical,
        type: 'expense',
        date: daysAgo(38),
        memo: '감기 진료',
        merchant: '푸른내과',
        amount: 18000,
      },
      {
        categoryId: CATEGORY_ID.subscription,
        type: 'expense',
        date: daysAgo(35),
        memo: '넷플릭스 구독',
        merchant: 'Netflix',
        amount: 13500,
      },
      {
        categoryId: CATEGORY_ID.invest,
        type: 'transfer',
        date: daysAgo(50),
        memo: '적금 이체',
        merchant: '카카오뱅크',
        amount: 300000,
      },
      {
        categoryId: CATEGORY_ID.cardBill,
        type: 'transfer',
        date: daysAgo(45),
        memo: '카드값 결제',
        merchant: '신한카드',
        amount: 420000,
      },

      // ── 이번달 (약 0~30일 전) ──
      {
        categoryId: CATEGORY_ID.salary,
        type: 'income',
        date: daysAgo(25),
        memo: '8월 급여',
        merchant: '주식회사 문래테크',
        amount: 2800000,
      },
      {
        categoryId: CATEGORY_ID.bonus,
        type: 'income',
        date: daysAgo(23),
        memo: '프로젝트 성과급',
        merchant: '주식회사 문래테크',
        amount: 500000,
      },
      {
        categoryId: CATEGORY_ID.partTime,
        type: 'income',
        date: daysAgo(15),
        memo: '주말 알바비',
        merchant: '스타벅스',
        amount: 180000,
      },
      {
        categoryId: CATEGORY_ID.usedTrade,
        type: 'income',
        date: daysAgo(10),
        memo: '중고 노트북 판매',
        merchant: '당근마켓',
        amount: 350000,
      },
      {
        categoryId: CATEGORY_ID.food,
        type: 'expense',
        date: daysAgo(24),
        memo: '점심 식사',
        merchant: '김밥천국',
        amount: 8000,
      },
      {
        categoryId: CATEGORY_ID.food,
        type: 'expense',
        date: daysAgo(19),
        memo: '카페',
        merchant: '스타벅스',
        amount: 6500,
      },
      {
        categoryId: CATEGORY_ID.food,
        type: 'expense',
        date: daysAgo(11),
        memo: '저녁 회식',
        merchant: '한촌설렁탕',
        amount: 25000,
      },
      {
        categoryId: CATEGORY_ID.transport,
        type: 'expense',
        date: daysAgo(22),
        memo: '지하철 충전',
        merchant: '교통카드 충전소',
        amount: 30000,
      },
      {
        categoryId: CATEGORY_ID.living,
        type: 'expense',
        date: daysAgo(15),
        memo: '생필품 구매',
        merchant: '이마트',
        amount: 42000,
      },
      {
        categoryId: CATEGORY_ID.leisure,
        type: 'expense',
        date: daysAgo(12),
        memo: '영화 관람',
        merchant: 'CGV',
        amount: 15000,
      },
      {
        categoryId: CATEGORY_ID.telecom,
        type: 'expense',
        date: daysAgo(8),
        memo: '휴대폰 요금',
        merchant: 'SKT',
        amount: 55000,
      },
      {
        categoryId: CATEGORY_ID.fashion,
        type: 'expense',
        date: daysAgo(6),
        memo: '가을 옷 구매',
        merchant: '무신사',
        amount: 89000,
      },
      {
        categoryId: CATEGORY_ID.exercise,
        type: 'expense',
        date: daysAgo(5),
        memo: '헬스장 등록',
        merchant: '스포애니',
        amount: 79000,
      },
      {
        categoryId: CATEGORY_ID.travel,
        type: 'expense',
        date: daysAgo(4),
        memo: '주말 숙박',
        merchant: '여기어때',
        amount: 120000,
      },
      {
        categoryId: CATEGORY_ID.subscription,
        type: 'expense',
        date: daysAgo(3),
        memo: '넷플릭스 구독',
        merchant: 'Netflix',
        amount: 13500,
      },
      {
        categoryId: CATEGORY_ID.medical,
        type: 'expense',
        date: daysAgo(1),
        memo: '약국',
        merchant: '온누리약국',
        amount: 12000,
      },
      {
        categoryId: CATEGORY_ID.invest,
        type: 'transfer',
        date: daysAgo(20),
        memo: '적금 이체',
        merchant: '카카오뱅크',
        amount: 300000,
      },
      {
        categoryId: CATEGORY_ID.cardBill,
        type: 'transfer',
        date: daysAgo(14),
        memo: '카드값 결제',
        merchant: '신한카드',
        amount: 380000,
      },
    ]

    await queryInterface.bulkInsert(
      'entry',
      entries.map((e) => ({ ...e, userId, createdAt: now, updatedAt: now })),
    )
  },

  async down(queryInterface, Sequelize) {
    const [users] = await queryInterface.sequelize.query(
      `SELECT id FROM user WHERE email = 'demo@moneylog.com'`,
    )
    if (users.length > 0) {
      const userId = users[0].id
      await queryInterface.bulkDelete('entry', { userId }, {})
    }
    await queryInterface.bulkDelete('user', { email: 'demo@moneylog.com' }, {})
  },
}
