const Sequelize = require('sequelize')
const env = process.env.NODE_ENV || 'development'
const config = require(__dirname + '/../config/config.js')[env]
const db = {}

let sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  config,
)

const User = require('./User')
const Category = require('./Category')
const Entry = require('./Entry')

User.init(sequelize)
Category.init(sequelize)
Entry.init(sequelize)

db.sequelize = sequelize
db.Sequelize = Sequelize

db.User = User
db.Category = Category
db.Entry = Entry

User.associate(db)
Category.associate(db)
Entry.associate(db)

module.exports = db
