const { Category, sequelize } = require('../models')

const entryQueryOptions = {
  attributes: {
    include: [[sequelize.col('Category.name'), 'categoryName']],
  },
  include: [{ model: Category, attributes: [] }],
}

module.exports = entryQueryOptions
// 정규화. 역정규화 로 하기 
