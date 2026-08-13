const jwt = require('jsonwebtoken')
const SECRET = process.env.JWT_SECRET

const authenticate = (req, res, next) => {
  const auth = req.headers.authorization
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: '헤더에 유효한 인증 정보가 없습니다.',
    })
  }

  const token = auth.split(' ')[1]
  jwt.verify(token, SECRET, (error, decoded) => {
    if (error) {
      return res.status(401).json({
        success: false,
        message: '유효하지 않은 토큰입니다.',
      })
    }
    req.userId = decoded.userId
    next()
  })
}

module.exports = authenticate
