const express = require('express')
const router = express.Router()

// date 컬럼의 월 시작-끝 범위 지정하기 위한 모듈
const { Op } = require('sequelize')

const { Entry, Category } = require('../models')
const entryQueryOptions = require('../utils/entryQueryOptions')

// 내역 단건 생성
router.post('/', async (req, res, next) => {
  try {
    // req.body.userId는 요청 본문으로 온 값 -> 신뢰하지 않음
    // req.userId로 직접 토큰에서 온 값을 넣어준다.
    const { categoryId, type, date, memo, merchant, amount } = req.body

    // 필수 필드 검증
    // amount = 0일 때는 별도로 검증하기 위해 undefined만 걸러낸다.
    if (!categoryId || !type || !merchant || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: '필수 항목을 모두 입력해야 합니다.',
      })
    }

    // 금액 >= 0 검증
    if (isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: '0보다 큰 금액을 입력해주세요.',
      })
    }

    // 존재하는 카테고리 ID인지 확인
    const category = await Category.findByPk(categoryId)
    if (!category) {
      return res.status(404).json({
        success: false,
        message: '존재하지 않는 카테고리입니다.',
      })
    }

    const newEntry = await Entry.create({
      userId: req.userId,
      categoryId,
      type: category.type, // 사용자가 보낸 req.body.type이 아니라 category에서 확인한 값
      date,
      memo,
      merchant,
      amount: Number(amount),
    })

    res.status(201).json({
      success: true,
      data: newEntry,
      message: '내역이 추가되었습니다.',
    })
  } catch (error) {
    next(error)
  }
})

// 내역 전체 조회(필터링 + 페이지네이션)
router.get('/', async (req, res, next) => {
  try {
    // 페이지네이션
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.pageSize) || 10
    const offset = (page - 1) * limit

    // 쿼리스트링 필터
    // *categoryId는 type을 쿼리스트링으로 추가한 다음에만 추가할 수 있다.
    const { type, categoryId, month } = req.query

    // 검색 조건(where) 조립하기 (userId 동일은 필수 조건)
    const where = { userId: req.userId }

    if (type) where.type = type

    // 카테고리 ID가 있으면 type은 무조건 존재한다.
    if (categoryId) where.categoryId = categoryId

    // 연-월 조건이 있을 때
    if (month) {
      const startDate = new Date(`${month}-01T00:00:00`)
      const endDate = new Date(startDate)
      endDate.setMonth(endDate.getMonth() + 1)
      where.date = { [Op.gte]: startDate, [Op.lt]: endDate }
    }

    const { rows, count } = await Entry.findAndCountAll({
      where,
      ...entryQueryOptions,
      limit,
      offset,
      order: [
        ['date', 'DESC'],
        ['id', 'ASC'],
      ],
    })

    let summary
    if (type) {
      const total = (await Entry.sum('amount', { where })) || 0
      summary = { total }
    } else {
      const totalIncome =
        (await Entry.sum('amount', { where: { ...where, type: 'income' } })) ||
        0
      const totalExpense =
        (await Entry.sum('amount', { where: { ...where, type: 'expense' } })) ||
        0
      summary = { totalIncome, totalExpense }
    }

    res.status(200).json({
      success: true,
      data: {
        entries: rows,
        pagination: {
          page,
          limit,
          totalCount: count,
          totalPages: Math.ceil(count / limit),
        },
        summary,
      },
    })
  } catch (error) {
    next(error)
  }
})

// 내역 단건 조회
router.get('/:id', async (req, res, next) => {
  try {
    const id = req.params.id

    const entry = await Entry.findByPk(id, entryQueryOptions)

    // 내역이 존재하지 않을 때
    if (!entry) {
      return res.status(404).json({
        success: false,
        message: '해당 내역이 존재하지 않습니다.',
      })
    }

    if (entry.userId !== req.userId) {
      return res.status(403).json({
        success: false,
        message: '접근 권한이 없습니다.',
      })
    }

    res.status(200).json({
      success: true,
      data: entry,
      message: '내역 조회에 성공하였습니다.',
    })
  } catch (error) {
    next(error)
  }
})

// 내역 단건 수정
router.put('/:id', async (req, res, next) => {
  try {
    const id = req.params.id
    const userId = req.userId
    const { categoryId, type, date, memo, merchant, amount } = req.body

    // 필수 값 모두 입력되었는지 검증
    if (!categoryId || !type || !date || !merchant || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: '입력하지 않은 항목이 있습니다.',
      })
    }

    // 금액 >= 0인지 검증
    if (isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: '0보다 큰 금액을 입력해주세요.',
      })
    }

    const entry = await Entry.findByPk(id)

    if (!entry) {
      return res.status(404).json({
        success: false,
        message: '내역이 존재하지 않습니다.',
      })
    }

    if (entry.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: '접근 권한이 없습니다.',
      })
    }

    // 존재하는 카테고리 ID인지 확인
    const category = await Category.findByPk(categoryId)
    if (!category) {
      return res.status(404).json({
        success: false,
        message: '존재하지 않는 카테고리입니다.',
      })
    }

    await entry.update({
      categoryId,
      type: category.type,
      date,
      memo,
      merchant,
      amount: Number(amount),
    })

    res.status(200).json({
      success: true,
      data: entry,
      message: '내역이 수정되었습니다.',
    })
  } catch (error) {
    next(error)
  }
})

// 내역 단건 삭제
router.delete('/:id', async (req, res, next) => {
  try {
    const id = req.params.id
    const entry = await Entry.findByPk(id)

    // 내역이 존재하지 않을 때
    if (!entry) {
      return res.status(404).json({
        success: false,
        message: '해당 내역이 존재하지 않습니다.',
      })
    }

    if (entry.userId !== req.userId) {
      return res.status(403).json({
        success: false,
        message: '접근 권한이 없습니다.',
      })
    }

    await entry.destroy()

    res.json({
      success: true,
      data: entry,
      message: '내역이 삭제되었습니다.',
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
