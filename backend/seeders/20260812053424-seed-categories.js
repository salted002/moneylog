'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date()

    const income = [
      '미분류',
      '급여',
      '상여금',
      '사업수입',
      '아르바이트',
      '용돈',
      '금융수입',
      '보험금',
      '장학금',
      '부동산',
      '중고거래',
      '기타수입',
    ]

    const expense = [
      '미분류',
      '식비',
      '생활',
      '패션',
      '미용',
      '교통',
      '의료',
      '금융',
      '문화/여가',
      '여행/숙박',
      '자기계발',
      '경조사비',
      '구독료',
      '운동/건강',
      '복권',
      '친목',
      '통신비',
      '기부',
    ]

    const transfer = [
      '미분류',
      '내계좌이체',
      '이체',
      '카드대금',
      '현금',
      '투자',
      '대출',
      '보험',
    ]

    const rows = [
      ...income.map((name) => ({
        name,
        type: 'income',
        createdAt: now,
        updatedAt: now,
      })),
      ...expense.map((name) => ({
        name,
        type: 'expense',
        createdAt: now,
        updatedAt: now,
      })),
      ...transfer.map((name) => ({
        name,
        type: 'transfer',
        createdAt: now,
        updatedAt: now,
      })),
    ]

    await queryInterface.bulkInsert('category', rows)
  },

  // entry가 등록된 상태에서 down으로 시더를 지우면 FK 위반 에러가 날 수 있다.
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('category', null, {})
  },
}
