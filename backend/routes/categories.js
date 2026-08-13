const express = require('express')
const router = express.Router()

const { Category } = require('../models')

router.get('/', async (req, res, next) => {
  try {
    // type 쿼리가 있으면
    const { type } = req.query

    const where = {}
    if (type) where.type = type

    const categories = await Category.findAll({
      where,
      attributes: ['id', 'name', 'type'],
      order: [['id', 'ASC']],
    })

    res.status(200).json({
      success: true,
      data: { categories },
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
