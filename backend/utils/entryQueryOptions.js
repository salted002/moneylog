const { Category, sequelize } = require('../models')

const entryQueryOptions = {
  attributes: {
    include: [[sequelize.col('Category.name'), 'categoryName']],
  },
  include: [{ model: Category, attributes: [] }],
}

module.exports = entryQueryOptions
