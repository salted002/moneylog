const { Sequelize } = require('sequelize')
const CustomError = require('../utils/CustomError')

const errorHandler = (err, req, res, next) => {
  console.error(err)

  if (err instanceof CustomeError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    })
  } else if (err instanceof Sequelize.uniqueConstraingError) {
    return res.status(409).json({
      success: false,
      message: '이미 사용 중인 값입니다.',
    })
  } else if (err instanceof Sequelize.ValidationError) {
    return res.status(400).json({
      success: false,
      message: '입력값 형식이 올바르지 않습니다.',
    })
  } else if (err instanceof Sequelize.ForeignKeyConstraintError) {
    return res.status(400).json({
      success: false,
      message: '참조하는 데이터가 존재하지 않습니다.',
    })
  } else if (
    err instanceof Sequelize.ConnectionError ||
    err instanceof Sequelize.ConnectionRefusedError
  ) {
    return res.status(500).json({
      success: false,
      message: 'DB 연결 오류가 발생했습니다.',
    })
  } else if (err instanceof Sequelize.TimeoutError) {
    return res
      .status(504)
      .json({ success: false, message: '요청 처리 시간이 초과되었습니다.' })
  } else {
    return res
      .status(500)
      .json({ success: false, message: '서버 내부 오류가 발생했습니다.' })
  }
}

module.exports = errorHandler
