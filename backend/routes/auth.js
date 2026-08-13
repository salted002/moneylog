const express = require('express')
const router = express.Router()

// 인증 라이브러리 및 키
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const SECRET = process.env.JWT_SECRET

const { User } = require('../models')

// 비밀번호 해싱 함수
const createHash = (password) => {
  return bcrypt.hash(password, Number(process.env.SALT_ROUND))
}

// 회원가입
router.post('/signup', async (req, res, next) => {
  try {
    const { email, nickname, password } = req.body

    // 입력하지 않은 필드가 있을 때
    if (!email || !nickname || !password) {
      return res.status(400).json({
        success: false,
        message: '이메일, 닉네임, 비밀번호 모두 입력하셔야 합니다.',
      })
    }

    // 이메일 중복 확인
    const user = await User.findOne({ where: { email } })
    if (user) {
      return res.status(409).json({
        success: false,
        message: '이미 가입된 이메일입니다.',
      })
    }

    // 새 User 객체 만들기
    const hashed = await createHash(password)
    const newUser = await User.create({
      email,
      nickname,
      password: hashed,
    })

    res.status(201).json({
      success: true,
      data: {
        id: newUser.id,
        email: newUser.email,
        nickname: newUser.nickname,
      },
      message: '회원가입이 완료되었습니다.',
    })
  } catch (error) {
    next(error)
  }
})

// 로그인
router.post('/signin', async (req, res, next) => {
  try {
    const { email, password } = req.body

    // 입력하지 않은 필드가 있을 때
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: '이메일과 비밀번호를 빠짐없이 입력해주세요.',
      })
    }

    // 검색 옵션
    const options = {
      attributes: ['id', 'email', 'password'],
      where: { email: email },
    }
    // 검색
    const user = await User.findOne(options)

    // 인증 실패
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: '이메일과 비밀번호를 정확히 입력해주세요.',
      })
    }

    // 토큰 발급
    const token = jwt.sign(
      { userId: user.id }, // payload
      SECRET,
      // 만료 조건은 개발 다 끝나고 주석 풀기
      // {
      //   expiresIn: '1h',
      // },
    )
    res.status(200).json({
      success: true,
      data: { token },
      message: '가계부에 로그인하였습니다.',
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
