const express = require('express')
const logger = require('morgan')

const dotenv = require('dotenv')
dotenv.config()

const app = express()

const { sequelize } = require('./models')
const authenticate = require('./middlewares/authenticate')

const authRouter = require('./routes/auth')
const categoriesRouter = require('./routes/categories')
const entriesRouter = require('./routes/entries')
const errorHandler = require('./middlewares/errorHandler')

app.use(logger('dev'))
app.use(express.json())
app.use(express.urlencoded({ extended: false }))

sequelize
  .sync({
    force: false,
    alter: true,
  })
  .then(() => {
    console.log('DB 연결에 성공하였습니다.')
  })
  .catch((error) => {
    console.error(error)
  })

app.use('/auth', authRouter)
app.use('/categories', authenticate, categoriesRouter)
app.use('/entries', authenticate, entriesRouter)

app.use(errorHandler)

module.exports = app
