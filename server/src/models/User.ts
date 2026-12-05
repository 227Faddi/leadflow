import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  Model} from "sequelize";
import {
  DataTypes
} from "sequelize";
import sequelize from "../config/database.ts";
import Lead from "./Lead.ts";

export interface UserModel extends Model<
  InferAttributes<UserModel>,
  InferCreationAttributes<UserModel>
> {
  id: CreationOptional<string>;
  username: string;
  email: string;
  password: CreationOptional<string | null>;
  profileImg: string;
  cloudinaryId: CreationOptional<string | null>;
  googleId: CreationOptional<string | null>;
  githubId: CreationOptional<string | null>;
  createdAt: CreationOptional<Date>;
  updatedAt: CreationOptional<Date>;
}

const User = sequelize.define<UserModel>("User", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    unique: true,
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  profileImg: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  cloudinaryId: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
  },
  googleId: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
  },
  githubId: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: false,
  },
});

User.hasMany(Lead, {
  foreignKey: "userId",
  onDelete: "CASCADE",
});

export default User;
