const { Model, DataTypes } = require('sequelize')

class User extends Model {
  static init(sequelize) {
    return super.init(
      {
        // id 컬럼은 자동 생성
        nickname: {
          type: DataTypes.STRING(50),
          allowNull: false,
        },
        email: {
          type: DataTypes.STRING(100),
          allowNull: false,
          unique: true,
        },
        password: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
      },
      {
        sequelize,
        modelName: 'User',
        tableName: 'user',
        timestamps: true,
        underscored: false,
        paranoid: true,
      },
    )
  }

  static associate(db) {
    User.hasMany(db.Entry, { foreignKey: 'userId'
     })
  }
}

module.exports = User
