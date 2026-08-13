const { Model, DataTypes } = require('sequelize')

class Entry extends Model {
  static init(sequelize) {
    return super.init(
      {
        // id 자동 생성
        userId: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        categoryId: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        type: {
          type: DataTypes.STRING(10),
          allowNull: false,
        },
        date: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        memo: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        merchant: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        amount: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
      },
      {
        sequelize,
        modelName: 'Entry',
        tableName: 'entry',
        timestamps: true,
        underscored: false,
        paranoid: true,
      },
    )
  }
  static associate(db) {
    Entry.belongsTo(db.User, {
      foreignKey: 'userId',
      //targetKey: 'id' -> PK 컬럼이 아닌 다른 컬럼을 쓰려면 이렇게 컬럼명을 명시해준다. 명시하지 않았을 때는 기본값인 PK 컬럼으로 외래키 사용.
    })
    Entry.belongsTo(db.Category, { foreignKey: 'categoryId' })
  }
}

module.exports = Entry
