import { type Industry, type Status, statuses } from '@leadflow/shared';
import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  Model} from 'sequelize';
import {
  DataTypes
} from 'sequelize';
import sequelize from '../config/database.js';

import type { UserModel } from './User.js';

export interface LeadModel
  extends Model<
    InferAttributes<LeadModel>,
    InferCreationAttributes<LeadModel>
  > {
  id: CreationOptional<string>;
  name: string;
  email: string;
  industry: Industry;
  phone: string;
  location: string;
  status: CreationOptional<Status>;
  userId: UserModel['id'];
}

const Lead = sequelize.define<LeadModel>(
  'Lead',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    industry: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...statuses),
      defaultValue: 'new',
      allowNull: false,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
  },
  {
    freezeTableName: true,
  }
);

export default Lead;
