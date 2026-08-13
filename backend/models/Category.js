const { Model, DataTypes } = require('sequelize')

class Category extends Model {
  static init(sequelize) {
    return super.init(
      {
        // id 자동 생성
        name: {
          type: DataTypes.STRING(50),
          allowNull: false,
        },
        type: {
          type: DataTypes.STRING(10),
          allowNull: false,
        },
      },
      {
        sequelize,
        modelName: 'Category',
        tableName: 'category',
        timestamps: true,
        underscored: false,
        // 카테고리는 수정/삭제 불가능하므로 paranoid 설정은 없음
      },
    )
  }
  static associate(db) {
    Category.hasMany(db.Entry, { foreignKey: 'categoryId' })
  }
}

module.exports = Category
